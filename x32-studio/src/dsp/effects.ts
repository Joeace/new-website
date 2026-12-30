import type { FxSlot } from "../model/types";
import { Biquad, design } from "./biquad";

class Line {
  private b: Float32Array; private w = 0; private mask: number;
  constructor(max: number) { const n = 1 << Math.ceil(Math.log2(max + 4)); this.b = new Float32Array(n); this.mask = n - 1; }
  push(x: number) { this.b[this.w] = Math.abs(x) < 1e-20 ? 0 : x; this.w = (this.w + 1) & this.mask; }
  /** Sample written `d` pushes ago (d >= 1), with linear interpolation. */
  at(d: number) {
    const i = Math.floor(d), f = d - i, a = this.b[(this.w - i) & this.mask];
    return f ? a + (this.b[(this.w - i - 1) & this.mask] - a) * f : a;
  }
}

/** Eight-line feedback delay network behind a pre-delay and three diffusers. */
class Reverb {
  private pre: Line; private ap: Line[]; private lines: Line[]; private lp = new Float32Array(8); private o = new Float32Array(8);
  private len = new Float32Array(8);
  constructor(private sr: number) {
    this.pre = new Line(sr * 0.25);
    this.ap = [1, 2, 3].map(() => new Line(sr * 0.02));
    this.lines = Array.from({ length: 8 }, () => new Line(sr * 0.13));
  }
  run(type: string, p: number[], x: Float32Array, L: Float32Array, R: Float32Array, n: number) {
    const sr = this.sr, scale = 0.25 + (p[2] / 100) * 1.25;
    const base = type === "plate" ? [23.3, 27.1, 30.7, 34.9, 39.1, 43.3, 48.1, 53.9] : [29.7, 37.1, 41.1, 47.9, 53.3, 61.7, 68.9, 79.3];
    const g = base.map((ms, i) => {
      const target = ms * 0.001 * sr * scale;
      this.len[i] = Math.round(this.len[i] ? this.len[i] + (target - this.len[i]) * 0.2 : target);
      if (Math.abs(this.len[i] - target) < 4) this.len[i] = Math.round(target);
      return Math.pow(10, (-3 * this.len[i]) / (p[1] * sr));
    });
    const damp = (p[3] / 100) * 0.75, pre = Math.max(1, p[0] * 0.001 * sr);
    const diff = type === "room" ? 0.45 : type === "plate" ? 0.72 : 0.62;
    const apLen = [0.0047, 0.0083, 0.0131].map((t) => Math.round(t * sr));
    // Hold the wet level roughly steady as decay changes.
    const norm = 0.75 * Math.sqrt(1 - g[3] * g[3]) + 0.1;
    const { lp, o } = this;
    for (let i = 0; i < n; i++) {
      this.pre.push(x[i]);
      let v = this.pre.at(pre);
      for (let a = 0; a < 3; a++) {
        const d = this.ap[a].at(apLen[a]), y = d - diff * v;
        this.ap[a].push(v + diff * y);
        v = y;
      }
      let sum = 0;
      for (let k = 0; k < 8; k++) {
        const d = this.lines[k].at(this.len[k]);
        lp[k] = d + (lp[k] - d) * damp;
        o[k] = lp[k] * g[k];
        sum += o[k];
      }
      sum *= 0.25; // Householder feedback matrix: lossless mixing.
      for (let k = 0; k < 8; k++) this.lines[k].push(o[k] - sum + v * 0.5);
      L[i] = (o[0] - o[2] + o[4] - o[6]) * norm;
      R[i] = (o[1] - o[3] + o[5] - o[7]) * norm;
    }
  }
}

class Delay {
  private a: Line; private b: Line; private tl = 0; private tr = 0;
  constructor(private sr: number) { this.a = new Line(sr * 3.1); this.b = new Line(sr * 3.1); }
  run(p: number[], x: Float32Array, L: Float32Array, R: Float32Array, n: number) {
    const tl = p[0] * 0.001 * this.sr, tr = (tl * p[2]) / 100, fb = p[1] / 100, pp = p[3] / 100;
    if (!this.tl) { this.tl = tl; this.tr = tr; }
    for (let i = 0; i < n; i++) {
      this.tl += (tl - this.tl) * 0.0004; this.tr += (tr - this.tr) * 0.0004;
      const l = this.a.at(this.tl), r = this.b.at(this.tr);
      this.a.push(x[i] + fb * (l * (1 - pp) + r * pp));
      this.b.push(x[i] * (1 - pp) + (pp ? pp * l * Math.max(fb, 0.5) : 0) + fb * r * (1 - pp));
      L[i] = l; R[i] = r;
    }
  }
}

class Mod {
  private a: Line; private b: Line; private ph = 0; private fl = 0; private fr = 0;
  constructor(private sr: number) { this.a = new Line(sr * 0.08); this.b = new Line(sr * 0.08); }
  run(p: number[], x: Float32Array, L: Float32Array, R: Float32Array, n: number) {
    const base = p[2] * 0.001 * this.sr, dep = base * 0.9 * (p[1] / 100), fb = p[3] / 100, inc = (2 * Math.PI * p[0]) / this.sr;
    for (let i = 0; i < n; i++) {
      this.ph += inc; if (this.ph > 2 * Math.PI) this.ph -= 2 * Math.PI;
      this.a.push(x[i] + this.fl * fb); this.b.push(x[i] + this.fr * fb);
      this.fl = this.a.at(2 + base + dep * Math.sin(this.ph));
      this.fr = this.b.at(2 + base + dep * Math.sin(this.ph + Math.PI / 2));
      // A modulated delay needs some dry signal to interfere with, or no chorus or flange is heard.
      L[i] = 0.7 * (x[i] + this.fl); R[i] = 0.7 * (x[i] + this.fr);
    }
  }
}

/** One stereo effect: bus in, 100 % effect out. */
export class FxUnit {
  readonly L: Float32Array; readonly R: Float32Array;
  private rev?: Reverb; private del?: Delay; private mod?: Mod;
  private type = ""; private key = "";
  private filt = Array.from({ length: 4 }, () => new Biquad());
  private idle = 1e9;
  constructor(private sr: number, n: number) { this.L = new Float32Array(n); this.R = new Float32Array(n); }
  run(slot: FxSlot, x: Float32Array, n: number) {
    if (slot.type !== this.type) {
      this.rev = this.del = this.mod = undefined;
      if (slot.type === "delay") this.del = new Delay(this.sr);
      else if (slot.type === "chorus" || slot.type === "flanger") this.mod = new Mod(this.sr);
      else this.rev = new Reverb(this.sr);
      this.type = slot.type;
    }
    let live = false;
    for (let i = 0; i < n; i++) if (Math.abs(x[i]) > 1e-7) { live = true; break; }
    this.idle = live ? 0 : this.idle + n;
    if (this.idle > this.sr * 40) { this.L.fill(0); this.R.fill(0); return; }
    this.rev?.run(slot.type, slot.p, x, this.L, this.R, n);
    this.del?.run(slot.p, x, this.L, this.R, n);
    this.mod?.run(slot.p, x, this.L, this.R, n);
    const key = slot.p[4] + "/" + slot.p[5];
    if (key !== this.key) {
      this.key = key;
      const lo = design("lcut", slot.p[4], 0, Math.SQRT1_2, this.sr), hi = design("hcut", slot.p[5], 0, Math.SQRT1_2, this.sr);
      this.filt[0].set(lo); this.filt[1].set(hi); this.filt[2].set(lo); this.filt[3].set(hi);
    }
    this.filt[0].run(this.L, n); this.filt[1].run(this.L, n);
    this.filt[2].run(this.R, n); this.filt[3].run(this.R, n);
  }
}
