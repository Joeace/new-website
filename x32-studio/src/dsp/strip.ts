import type { EqBand, Strip } from "../model/types";
import { Biquad, bandQ, design, HPF_Q } from "./biquad";

export const BLOCK = 128;
const STEP = 4; // Dynamics run their detector every four samples.
const db = (x: number) => 20 * Math.log10(x + 1e-10);
const lin = (d: number) => Math.exp(d * 0.1151292546497);

/** One EQ band whose settings glide, so turning a knob never clicks. */
class Band {
  private f = 0; private g = 0; private q = 1; private type = ""; private live = false;
  private bq: Biquad[];
  constructor(ch: number, private sr: number) { this.bq = Array.from({ length: ch }, () => new Biquad()); }
  run(b: EqBand, on: boolean, bufs: Float32Array[], n: number) {
    const cut = b.type === "lcut" || b.type === "hcut";
    const tg = on ? b.g : 0;
    if (cut ? !on : tg === 0 && Math.abs(this.g) < 0.01) {
      if (this.live) { this.bq.forEach((x) => x.reset()); this.live = false; }
      this.f = 0;
      return;
    }
    const fresh = !this.live || this.type !== b.type;
    const tq = bandQ(b);
    if (fresh) {
      this.f = b.f; this.q = tq; this.type = b.type;
      this.g = this.live ? this.g : 0;
      this.live = true;
    }
    if (fresh || Math.abs(this.f / b.f - 1) > 1e-4 || Math.abs(this.g - tg) > 1e-3 || Math.abs(this.q - tq) > 1e-3) {
      this.f *= Math.pow(b.f / this.f, 0.3);
      this.g += (tg - this.g) * 0.3;
      this.q += (tq - this.q) * 0.3;
      const k = design(b.type, this.f, this.g, this.q, this.sr);
      this.bq.forEach((x) => x.set(k));
    }
    this.bq.forEach((x, c) => x.run(bufs[c], n));
  }
}

/** Everything between the preamp and the fader for one strip. */
export class StripDsp {
  /** Accumulates bus input, then holds the processed pre-fader signal. */
  readonly bufs: Float32Array[];
  /** Signal after low cut, before gate and EQ: the "in" send tap. */
  readonly tapIn = new Float32Array(BLOCK);
  peakIn = 0; peakPre = 0; gateGr = 0; compGr = 0;
  // Smoothed mix gains, owned here so each strip ramps on its own.
  gMute = 0; gFade = 0; gL = 0; gR = 0; gMono = 0; gSolo = 0; gIn = 0;
  readonly gSend = new Float32Array(32);
  private hpf: Biquad[]; private hpfF = 0;
  private bands: Band[];
  private env = 0; private hold = 0; private gateDb = 0; private gateLin = 1;
  private grDb = 0; private compLin = 1;
  private idle = 1e9;

  constructor(ch: number, private sr: number) {
    this.bufs = Array.from({ length: ch }, () => new Float32Array(BLOCK));
    this.hpf = HPF_Q.map(() => new Biquad());
    this.bands = Array.from({ length: 4 }, () => new Band(ch, sr));
  }
  clear() { for (const b of this.bufs) b.fill(0); }

  /** True when the strip carries nothing and every tail has died, so the mixer can skip it. */
  get silent() { return this.idle > this.sr; }

  /** `input` strips have a low cut and gate; `dyn` strips have a compressor. */
  process(p: Strip, input: boolean, dyn: boolean, n: number) {
    let pk = 0;
    for (const b of this.bufs) for (let i = 0; i < n; i++) { const a = Math.abs(b[i]); if (a > pk) pk = a; }
    if (pk > this.peakIn) this.peakIn = pk;
    this.idle = pk > 1e-7 ? 0 : this.idle + n;
    if (this.silent) { this.gateGr = this.compGr = 0; this.tapIn.fill(0); this.clear(); return; }

    const x = this.bufs[0];
    if (input && p.hpfOn) {
      if (Math.abs(this.hpfF / p.hpf - 1) > 1e-4 || !this.hpfF) {
        this.hpfF = this.hpfF ? this.hpfF * Math.pow(p.hpf / this.hpfF, 0.3) : p.hpf;
        this.hpf.forEach((h, i) => h.set(design("lcut", this.hpfF, 0, HPF_Q[i], this.sr)));
      }
      for (const h of this.hpf) h.run(x, n);
    } else if (this.hpfF) { this.hpfF = 0; this.hpf.forEach((h) => h.reset()); }
    this.tapIn.set(x);

    if (input && p.gateOn) this.gate(p, n); else { this.gateDb = 0; this.gateLin = 1; }
    for (let b = 0; b < 4; b++) this.bands[b].run(p.eq[b], p.eqOn, this.bufs, n);
    if (dyn && p.compOn) this.comp(p, n); else { this.grDb = 0; this.compLin = 1; }

    pk = 0;
    for (const b of this.bufs) for (let i = 0; i < n; i++) { const a = Math.abs(b[i]); if (a > pk) pk = a; }
    if (pk > this.peakPre) this.peakPre = pk;
  }

  private peak4(i: number) {
    let a = 0;
    for (const b of this.bufs) for (let j = i; j < i + STEP; j++) { const v = Math.abs(b[j]); if (v > a) a = v; }
    return a;
  }
  private apply4(i: number, from: number, to: number) {
    const d = (to - from) / STEP;
    for (const b of this.bufs) { let g = from; for (let j = i; j < i + STEP; j++) { g += d; b[j] *= g; } }
  }
  private pole(ms: number) { return ms <= 0.02 ? 0 : Math.exp(-STEP / (ms * 0.001 * this.sr)); }

  private gate(p: Strip, n: number) {
    const att = this.pole(p.gateAtt / 3), rel = this.pole(p.gateRel / 3), decay = this.pole(8);
    const thr = lin(p.gateThr), hold = (p.gateHold * this.sr) / 1000;
    for (let i = 0; i < n; i += STEP) {
      this.env = Math.max(this.peak4(i), this.env * decay);
      if (this.env >= thr) this.hold = hold; else if (this.hold > 0) this.hold -= STEP;
      const open = this.hold > 0, target = open ? 0 : -p.gateRange;
      this.gateDb = target + (this.gateDb - target) * (open ? att : rel);
      const g = lin(this.gateDb);
      this.apply4(i, this.gateLin, g);
      this.gateLin = g;
      if (-this.gateDb > this.gateGr) this.gateGr = -this.gateDb;
    }
  }

  private comp(p: Strip, n: number) {
    // The control reads as the time to complete about 90 % of the change.
    const att = this.pole(p.compAtt / 2.3), rel = this.pole(p.compRel / 2.3);
    const knee = p.compKnee * 3, slope = 1 - 1 / p.compRatio;
    for (let i = 0; i < n; i += STEP) {
      const over = db(this.peak4(i)) - p.compThr;
      let gr = 0;
      if (over >= knee / 2) gr = over * slope;
      else if (over > -knee / 2) gr = (slope * (over + knee / 2) ** 2) / (2 * knee);
      this.grDb = gr + (this.grDb - gr) * (gr > this.grDb ? att : rel);
      const g = lin(p.compMakeup - this.grDb);
      this.apply4(i, this.compLin, g);
      this.compLin = g;
      if (this.grDb > this.compGr) this.compGr = this.grDb;
    }
  }
}
