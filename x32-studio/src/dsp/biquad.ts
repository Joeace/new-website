import type { EqBand, EqType } from "../model/types";

/** Audio-cookbook biquads. The console, its EQ graph and the training scorer all use this one definition. */
export type Coef = [b0: number, b1: number, b2: number, a1: number, a2: number];
export type Shape = EqType | "bp";

export function design(type: Shape, f: number, gainDb: number, q: number, sr: number): Coef {
  const w = 2 * Math.PI * Math.min(f, sr * 0.49) / sr;
  const c = Math.cos(w), s = Math.sin(w);
  const A = Math.pow(10, gainDb / 40);
  let b0 = 1, b1 = 0, b2 = 0, a0 = 1, a1 = 0, a2 = 0;
  if (type === "peq") {
    const al = s / (2 * q);
    b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A;
    a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A;
  } else if (type === "lcut" || type === "hcut") {
    const al = s / (2 * q);
    const k = type === "lcut" ? 1 + c : 1 - c;
    b0 = b2 = k / 2; b1 = type === "lcut" ? -k : k;
    a0 = 1 + al; a1 = -2 * c; a2 = 1 - al;
  } else if (type === "bp") {
    const al = s / (2 * q);
    b0 = al; b2 = -al; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al;
  } else {
    const al = (s / 2) * Math.SQRT2, r = 2 * Math.sqrt(A) * al, d = type === "lshv" ? 1 : -1;
    b0 = A * (A + 1 - d * (A - 1) * c + r);
    b1 = d * 2 * A * (A - 1 - d * (A + 1) * c);
    b2 = A * (A + 1 - d * (A - 1) * c - r);
    a0 = A + 1 + d * (A - 1) * c + r;
    a1 = -d * 2 * (A - 1 + d * (A + 1) * c);
    a2 = A + 1 + d * (A - 1) * c - r;
  }
  return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
}

const SR = 48000;
export function responseDb(k: Coef, f: number, sr = SR): number {
  const w = (2 * Math.PI * f) / sr;
  const c1 = Math.cos(w), s1 = Math.sin(w), c2 = Math.cos(2 * w), s2 = Math.sin(2 * w);
  const nr = k[0] + k[1] * c1 + k[2] * c2, ni = k[1] * s1 + k[2] * s2;
  const dr = 1 + k[3] * c1 + k[4] * c2, di = k[3] * s1 + k[4] * s2;
  return 10 * Math.log10(Math.max(1e-12, (nr * nr + ni * ni) / (dr * dr + di * di)));
}
export const isFlat = (b: EqBand) => b.g === 0 && b.type !== "lcut" && b.type !== "hcut";
/** Cuts are fixed 12 dB/oct Butterworth; shelves ignore Q. */
export const bandQ = (b: EqBand) => (b.type === "peq" ? b.q : Math.SQRT1_2);
export const bandDb = (b: EqBand, f: number) => (isFlat(b) ? 0 : responseDb(design(b.type, b.f, b.g, bandQ(b), SR), f));
export const eqDb = (eq: EqBand[], f: number) => eq.reduce((sum, b) => sum + bandDb(b, f), 0);

/** Channel low cut: 24 dB/oct Butterworth from two sections. */
export const HPF_Q = [0.5412, 1.3066];
export const hpfDb = (fc: number, f: number) => HPF_Q.reduce((sum, q) => sum + responseDb(design("lcut", fc, 0, q, SR), f), 0);

export class Biquad {
  private k: Coef = [1, 0, 0, 0, 0];
  private z1 = 0;
  private z2 = 0;
  set(k: Coef) { this.k = k; }
  reset() { this.z1 = this.z2 = 0; }
  run(x: Float32Array, n: number) {
    const [b0, b1, b2, a1, a2] = this.k;
    let { z1, z2 } = this;
    for (let i = 0; i < n; i++) {
      const v = x[i], y = b0 * v + z1;
      z1 = b1 * v - a1 * y + z2;
      z2 = b2 * v - a2 * y;
      x[i] = y;
    }
    // Flush denormals, which are very slow on some processors.
    this.z1 = Math.abs(z1) < 1e-15 ? 0 : z1;
    this.z2 = Math.abs(z2) < 1e-15 ? 0 : z2;
  }
}
