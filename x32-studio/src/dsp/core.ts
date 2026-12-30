/**
 * The mixer. Runs inside an AudioWorklet in the app and directly in Node in the tests.
 *
 * Signal order:  source > preamp > low cut > gate > EQ > compressor > fader > pan > LR
 * Buses, matrices and mains share the same strip processing without the preamp and gate.
 */
import { BUS, caps, CH, FXR, LR, M_EXTRA, M_SIZE, M_STRIDE, MONO, MTX, SRC_MIC, SRC_NOISE, SRC_OFF, SRC_SINE, STRIPS, type Dca, type Fault, type FxSlot, type Mix, type Monitor, type Source, type Strip } from "../model/types";
import { faderGain, dbToGain } from "../model/laws";
import { anySolo, muteReason, soloed, stripGain } from "../model/logic";
import { Biquad, design } from "./biquad";
import { BLOCK, StripDsp } from "./strip";
import { FxUnit } from "./effects";

/** Two sets of 32 tracks: the demo band and the user's own files. */
export type Bank = "demo" | "user";
export type CoreMsg =
  | { t: "strips"; items: [number, Strip][] }
  | { t: "dcas"; v: Dca[] } | { t: "mgs"; v: boolean[] } | { t: "fx"; v: FxSlot[] }
  | { t: "monitor"; v: Monitor } | { t: "sources"; v: Source[] } | { t: "faults"; v: Fault[] }
  | { t: "track"; bank: Bank; i: number; v: Float32Array | null } | { t: "bank"; v: Bank }
  | { t: "play"; v: boolean } | { t: "seek"; v: number } | { t: "loop"; v: boolean } | { t: "rec"; v: boolean }
  | { t: "tap"; v: number };

const CAPS = Array.from({ length: STRIPS }, (_, i) => caps(i));

/** out += in * ramp(g0 > g1) */
function mix(out: Float32Array, x: Float32Array, g0: number, g1: number, n: number) {
  if (g0 === 0 && g1 === 0) return;
  const d = (g1 - g0) / n;
  for (let i = 0; i < n; i++) { g0 += d; out[i] += x[i] * g0; }
}
/** Glide towards a target over a few blocks; land exactly. */
const ease = (g: number, t: number) => { const v = g + (t - g) * 0.35; return Math.abs(v - t) < 1e-5 ? t : v; };

class FaultDsp {
  private bq = new Biquad(); private ph = 0; private ring = new Float32Array(8192); private w = 0; private delay = 0;
  constructor(readonly f: Fault, private sr: number) {
    this.bq.set(f.kind === "resonance" ? design("peq", f.f, f.g, f.q, sr) : design("bp", f.f, 0, f.q, sr));
    // A whole number of cycles round the loop, including the one block the core itself takes.
    if (f.kind === "feedback") this.delay = Math.round((Math.ceil((BLOCK * 2 * f.f) / sr) * sr) / f.f) - BLOCK;
  }
  /** Loudspeaker signal, captured after the output strips have run. */
  hear(x: Float32Array, n: number) { for (let i = 0; i < n; i++) { this.ring[(this.w + i) & 8191] = x[i]; } this.w += n; }
  run(x: Float32Array, tmp: Float32Array, pad: number, n: number) {
    const { f } = this;
    if (f.kind === "resonance") this.bq.run(x, n);
    else if (f.kind === "hum") {
      const a = dbToGain(f.g) * pad, w = (2 * Math.PI * f.f) / this.sr;
      for (let i = 0; i < n; i++) { this.ph += w; x[i] += a * (Math.sin(this.ph) + 0.6 * Math.sin(2 * this.ph) + 0.4 * Math.sin(3 * this.ph) + 0.25 * Math.sin(5 * this.ph)); }
    } else {
      const k = dbToGain(f.g);
      for (let i = 0; i < n; i++) tmp[i] = this.ring[(this.w - this.delay - n + i) & 8191];
      this.bq.run(tmp, n);
      for (let i = 0; i < n; i++) x[i] += 0.4 * Math.tanh((tmp[i] * k) / 0.4) * pad;
    }
  }
}

export class MixerCore {
  private strips: StripDsp[];
  private p: Mix = { strips: [], dcas: [], mgs: [], fx: [] };
  private mon!: Monitor;
  private sources: Source[] = [];
  private faults: FaultDsp[] = [];
  private banks: Record<Bank, (Float32Array | null)[]> = { demo: new Array(32).fill(null), user: new Array(32).fill(null) };
  private bank: Bank = "demo";
  private get tracks() { return this.banks[this.bank]; }
  private length = 0; private pos = 0; private playing = false; private loop = true;
  private fx: FxUnit[];
  private tap = 0;
  private dirty = true;
  private tGain = new Float32Array(STRIPS); private tMute = new Float32Array(STRIPS); private tSolo = new Float32Array(STRIPS);
  private solo = false; private gSoloBus = 0; private gTalkA = 0; private gTalkB = 0; private gOut = 0;
  private post = new Float32Array(BLOCK); private tmp = new Float32Array(BLOCK);
  private postL = new Float32Array(BLOCK); private postR = new Float32Array(BLOCK);
  private busPost = Array.from({ length: STRIPS - BUS }, () => new Float32Array(BLOCK));
  private soloL = new Float32Array(BLOCK); private soloR = new Float32Array(BLOCK);
  private pinkB = new Float64Array(7); private sinePh = 0;
  private noise = new Float32Array(BLOCK); private sine = new Float32Array(BLOCK);
  private m = new Float32Array(M_SIZE);
  recording = false;
  ended = false;

  constructor(private sr: number) {
    this.strips = Array.from({ length: STRIPS }, (_, i) => new StripDsp(i === LR ? 2 : 1, sr));
    this.fx = Array.from({ length: 4 }, () => new FxUnit(sr, BLOCK));
  }

  handle(m: CoreMsg) {
    switch (m.t) {
      case "strips": for (const [i, s] of m.items) this.p.strips[i] = s; this.dirty = true; break;
      case "dcas": this.p.dcas = m.v; this.dirty = true; break;
      case "mgs": this.p.mgs = m.v; this.dirty = true; break;
      case "fx": this.p.fx = m.v; break;
      case "monitor": this.mon = m.v; break;
      case "sources": this.sources = m.v; break;
      case "faults": this.faults = m.v.map((f) => new FaultDsp(f, this.sr)); break;
      case "track":
        this.banks[m.bank][m.i] = m.v;
        this.measure();
        break;
      case "bank": this.bank = m.v; this.measure(); break;
      case "play": this.playing = m.v; break;
      case "seek": this.pos = Math.max(0, Math.min(Math.round(m.v), Math.max(0, this.length - 1))); break;
      case "loop": this.loop = m.v; break;
      case "rec": this.recording = m.v; break;
      case "tap": this.tap = m.v; break;
    }
  }

  private measure() {
    this.length = this.tracks.reduce((a, t) => Math.max(a, t?.length ?? 0), 0);
    if (this.pos >= this.length) this.pos = 0;
  }

  private resolve() {
    const mix = this.p;
    if (mix.strips.length < STRIPS || mix.dcas.length < 8 || mix.mgs.length < 6 || mix.fx.length < 4 || !this.mon || !this.sources.length) return false;
    if (this.dirty) {
      this.dirty = false;
      this.solo = anySolo(mix);
      for (let i = 0; i < STRIPS; i++) {
        const s = mix.strips[i];
        this.tGain[i] = stripGain(mix, s);
        this.tMute[i] = muteReason(mix, s) ? 0 : 1;
        this.tSolo[i] = soloed(mix, i) ? 1 : 0;
      }
    }
    return true;
  }

  private generators(n: number) {
    const b = this.pinkB, w = (2 * Math.PI * 1000) / this.sr;
    for (let i = 0; i < n; i++) {
      const x = Math.random() * 2 - 1;
      b[0] = 0.99886 * b[0] + x * 0.0555179; b[1] = 0.99332 * b[1] + x * 0.0750759; b[2] = 0.969 * b[2] + x * 0.153852;
      b[3] = 0.8665 * b[3] + x * 0.3104856; b[4] = 0.55 * b[4] + x * 0.5329522; b[5] = -0.7616 * b[5] - x * 0.016898;
      this.noise[i] = (b[0] + b[1] + b[2] + b[3] + b[4] + b[5] + b[6] + x * 0.5362) * 0.07;
      b[6] = x * 0.115926;
      this.sinePh += w; if (this.sinePh > Math.PI * 2) this.sinePh -= Math.PI * 2;
      this.sine[i] = Math.sin(this.sinePh) * 0.1259;
    }
  }

  /** Source and preamp for one input strip, written into its buffer. */
  private preamp(i: number, mic: Float32Array | undefined, n: number) {
    const s = this.p.strips[i], d = this.strips[i], x = d.bufs[0];
    d.clear();
    let pad = 1, powered = true;
    if (s.source >= 1 && s.source < SRC_MIC) {
      const src = this.sources[s.source - 1], t = this.tracks[s.source - 1];
      pad = dbToGain(-src.pad);
      powered = src.type !== "condenser" || s.phantom;
      if (this.playing && t) {
        for (let k = 0, at = this.pos; k < n; k++, at++) {
          if (at >= this.length) { if (!this.loop) break; at = 0; }
          if (at < t.length) x[k] = t[at] * pad;
        }
      }
    } else if (s.source === SRC_MIC) { if (mic) x.set(mic); }
    else if (s.source === SRC_NOISE) x.set(this.noise);
    else if (s.source === SRC_SINE) x.set(this.sine);
    for (const f of this.faults) if (f.f.strip === i) f.run(x, this.tmp, pad, n);
    const g1 = powered && s.source !== SRC_OFF ? dbToGain(s.gain) * (s.phase ? -1 : 1) : 0;
    const g0 = d.gIn; d.gIn = ease(g0, g1);
    const dg = (d.gIn - g0) / n;
    for (let k = 0, g = g0; k < n; k++) { g += dg; const v = x[k] * g; x[k] = v > 1 ? 1 : v < -1 ? -1 : v; }
  }

  /** Everything after the processing: mute, sends, fader, pan, solo. */
  private distribute(i: number, n: number) {
    const s = this.p.strips[i], d = this.strips[i], c = CAPS[i], S = this.strips;
    const m0 = d.gMute, m1 = (d.gMute = ease(m0, this.tMute[i]));
    const f0 = d.gFade, f1 = (d.gFade = ease(f0, this.tGain[i]));
    const stereo = d.bufs.length === 2;
    const x = d.bufs[0];

    const angle = ((s.pan + 100) / 200) * (Math.PI / 2);
    // Balance on the stereo main, constant-power pan everywhere else.
    const pl = stereo ? Math.min(1, 1 - s.pan / 100) : c.pan ? Math.cos(angle) : Math.SQRT1_2;
    const pr = stereo ? Math.min(1, 1 + s.pan / 100) : c.pan ? Math.sin(angle) : Math.SQRT1_2;
    const l0 = d.gL, r0 = d.gR;
    d.gL = ease(l0, pl); d.gR = ease(r0, pr);

    this.post.fill(0); mix(this.post, x, f0, f1, n);
    if (stereo) {
      this.postL.fill(0); mix(this.postL, this.post, l0, d.gL, n);
      this.tmp.fill(0); mix(this.tmp, d.bufs[1], f0, f1, n);
      this.postR.fill(0); mix(this.postR, this.tmp, r0, d.gR, n);
      for (let k = 0; k < n; k++) this.post[k] = 0.5 * (this.postL[k] + this.postR[k]);
    } else if (c.toMains) {
      const to = s.lr ? 1 : 0, was = d.gSend[31]; d.gSend[31] = ease(was, to);
      mix(S[LR].bufs[0], this.post, l0 * was, d.gL * d.gSend[31], n);
      mix(S[LR].bufs[1], this.post, r0 * was, d.gR * d.gSend[31], n);
      const mo0 = d.gMono; d.gMono = ease(mo0, s.mono ? faderGain(s.monoLevel) : 0);
      mix(S[MONO].bufs[0], this.post, mo0, d.gMono, n);
    }
    if (i >= BUS) this.busPost[i - BUS].set(this.post);

    const base = i < BUS ? BUS : MTX;
    for (let b = 0; b < c.sends; b++) {
      const tap = s.taps[b], out = S[base + b].bufs[0];
      let g = tap === "grp" ? 1 : faderGain(s.sends[b]);
      // A linked pair of buses is one stereo mix, so sends into it follow the channel pan.
      if (base === BUS && this.p.strips[BUS + b].link) g *= Math.SQRT2 * (b % 2 ? pr : pl);
      const g0 = d.gSend[b], g1 = (d.gSend[b] = ease(g0, g));
      if (g0 === 0 && g1 === 0) continue;
      if (tap === "post" || tap === "grp") mix(out, this.post, g0, g1, n);
      else if (stereo) { mix(out, d.bufs[0], g0 * m0 * 0.5, g1 * m1 * 0.5, n); mix(out, d.bufs[1], g0 * m0 * 0.5, g1 * m1 * 0.5, n); }
      else mix(out, tap === "in" ? d.tapIn : x, g0 * m0, g1 * m1, n);
    }

    const s0 = d.gSolo, s1 = (d.gSolo = ease(s0, this.tSolo[i]));
    if (s0 || s1) {
      const afl = this.mon.soloMode === "afl";
      if (stereo) { mix(this.soloL, afl ? this.postL : d.bufs[0], s0, s1, n); mix(this.soloR, afl ? this.postR : d.bufs[1], s0, s1, n); }
      else if (afl) { mix(this.soloL, this.post, s0 * pl, s1 * pl, n); mix(this.soloR, this.post, s0 * pr, s1 * pr, n); }
      else { mix(this.soloL, x, s0, s1, n); mix(this.soloR, x, s0, s1, n); }
    }
    let pk = 0;
    for (let k = 0; k < n; k++) { const a = Math.abs(this.post[k]); if (a > pk) pk = a; }
    const o = i * M_STRIDE + 2;
    if (pk > this.m[o]) this.m[o] = pk;
  }

  /** Runs one 128-sample block. `main` is what the recorder hears; `out` is what the engineer hears. */
  process(mic: Float32Array | undefined, outL: Float32Array, outR: Float32Array, mainL: Float32Array, mainR: Float32Array, rta: Float32Array) {
    const n = BLOCK;
    if (!this.resolve()) return;
    const P = this.p.strips, S = this.strips;
    this.generators(n);
    this.soloL.fill(0); this.soloR.fill(0);
    for (let i = BUS; i < STRIPS; i++) S[i].clear();

    const talk = this.mon.talkLevel;
    const a0 = this.gTalkA, b0 = this.gTalkB;
    this.gTalkA = ease(a0, this.mon.talkA ? faderGain(talk) : 0);
    this.gTalkB = ease(b0, this.mon.talkB ? faderGain(talk) : 0);
    if (mic) {
      for (let b = 0; b < 12; b++) mix(S[BUS + b].bufs[0], mic, a0, this.gTalkA, n);
      mix(S[LR].bufs[0], mic, b0, this.gTalkB, n); mix(S[LR].bufs[1], mic, b0, this.gTalkB, n);
    }

    for (let i = CH; i < FXR; i++) {
      this.preamp(i, mic, n);
      S[i].process(P[i], CAPS[i].gate, CAPS[i].dyn, n);
      this.distribute(i, n);
    }
    for (let i = FXR; i < BUS; i++) {
      const u = this.fx[(i - FXR) >> 1];
      S[i].bufs[0].set((i - FXR) % 2 ? u.R : u.L);
      S[i].process(P[i], false, false, n);
      this.distribute(i, n);
    }
    for (let i = BUS; i < MTX; i++) { S[i].process(P[i], false, true, n); this.distribute(i, n); }
    this.fx.forEach((u, k) => u.run(this.p.fx[k], this.busPost[this.p.fx[k].source], n));

    S[LR].process(P[LR], false, true, n);
    this.distribute(LR, n);
    mainL.set(this.postL); mainR.set(this.postR);
    S[MONO].process(P[MONO], false, true, n); this.distribute(MONO, n);
    for (let i = MTX; i < LR; i++) { S[i].process(P[i], false, true, n); this.distribute(i, n); }
    for (const f of this.faults) if (f.f.kind === "feedback") f.hear(this.busPost[(f.f.from ?? LR) - BUS], n);
    rta.set(S[this.tap].bufs[0]);

    this.listen(outL, outR, mainL, mainR, n);
    // An empty bank keeps its play state, so the first file loaded into it starts at once.
    if (this.playing && this.length) {
      this.pos += n;
      if (this.pos >= this.length) {
        if (this.loop) this.pos %= this.length;
        else { this.pos = 0; this.playing = false; this.ended = true; }
      }
    }
    const M = this.m;
    for (let i = 0; i < STRIPS; i++) {
      const d = S[i], o = i * M_STRIDE;
      M[o] = Math.max(M[o], d.peakIn); M[o + 1] = Math.max(M[o + 1], d.peakPre);
      M[o + 3] = Math.max(M[o + 3], d.gateGr); M[o + 4] = Math.max(M[o + 4], d.compGr);
      d.peakIn = d.peakPre = d.gateGr = d.compGr = 0;
    }
    for (let k = 0; k < n; k++) {
      M[M_EXTRA] = Math.max(M[M_EXTRA], Math.abs(mainL[k])); M[M_EXTRA + 1] = Math.max(M[M_EXTRA + 1], Math.abs(mainR[k]));
      M[M_EXTRA + 2] = Math.max(M[M_EXTRA + 2], Math.abs(outL[k])); M[M_EXTRA + 3] = Math.max(M[M_EXTRA + 3], Math.abs(outR[k]));
    }
  }

  /** Monitor section: source select, solo override, mono, dim, level. */
  private listen(outL: Float32Array, outR: Float32Array, mainL: Float32Array, mainR: Float32Array, n: number) {
    const mon = this.mon;
    const s0 = this.gSoloBus, s1 = (this.gSoloBus = ease(s0, this.solo ? 1 : 0));
    outL.fill(0); outR.fill(0);
    if (mon.source < BUS || mon.source === LR) {
      mix(outL, mainL, 1 - s0, 1 - s1, n); mix(outR, mainR, 1 - s0, 1 - s1, n);
      if (mon.source !== LR) for (const o of [outL, outR]) mix(o, this.busPost[MONO - BUS], (1 - s0) * Math.SQRT1_2, (1 - s1) * Math.SQRT1_2, n);
    } else {
      // Listening to one half of a linked pair plays the pair in stereo.
      const i = mon.source, linked = i < LR && this.p.strips[i].link;
      mix(outL, this.busPost[(linked ? i & ~1 : i) - BUS], 1 - s0, 1 - s1, n);
      mix(outR, this.busPost[(linked ? i | 1 : i) - BUS], 1 - s0, 1 - s1, n);
    }
    mix(outL, this.soloL, s0, s1, n); mix(outR, this.soloR, s0, s1, n);
    const phones = mon.listen === "phones";
    const g0 = this.gOut, g1 = (this.gOut = ease(g0, faderGain(phones ? mon.phones : mon.level) * (!phones && mon.dim ? 0.1 : 1)));
    const d = (g1 - g0) / n;
    for (let k = 0, g = g0; k < n; k++) {
      g += d;
      let l = outL[k] * g, r = outR[k] * g;
      if (!phones && mon.mono) l = r = 0.5 * (l + r);
      outL[k] = l > 1 ? 1 : l < -1 ? -1 : l; outR[k] = r > 1 ? 1 : r < -1 ? -1 : r;
    }
  }

  /** Peaks since the last call. */
  readMeters(): Float32Array {
    const out = this.m;
    out[M_EXTRA + 4] = this.pos; out[M_EXTRA + 5] = this.length; out[M_EXTRA + 6] = this.solo ? 1 : 0;
    this.m = new Float32Array(M_SIZE);
    return out;
  }
}
