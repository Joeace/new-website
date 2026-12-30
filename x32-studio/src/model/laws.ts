/** Control laws: how knob and fader travel maps to engineering units. */

export const dbToGain = (db: number) => (db === -Infinity ? 0 : Math.pow(10, db / 20));
export const gainToDb = (g: number) => (g <= 1e-9 ? -Infinity : 20 * Math.log10(g));

/** The X32's published four-segment fader law. */
export function faderDb(p: number): number {
  if (p <= 0) return -Infinity;
  if (p >= 0.5) return p * 40 - 30;
  if (p >= 0.25) return p * 80 - 50;
  if (p >= 0.0625) return p * 160 - 70;
  return p * 480 - 90;
}
export function dbFader(db: number): number {
  if (db <= -90) return 0;
  if (db >= 10) return 1;
  if (db >= -10) return (db + 30) / 40;
  if (db >= -30) return (db + 50) / 80;
  if (db >= -60) return (db + 70) / 160;
  return (db + 90) / 480;
}
export const faderGain = (p: number) => dbToGain(faderDb(p));

export const fmtDb = (db: number, d = 1) => (db === -Infinity ? "-∞ dB" : `${db > 0 ? "+" : ""}${db.toFixed(d)} dB`);
export const fmtHz = (f: number) => (f >= 1000 ? `${(f / 1000).toFixed(f >= 10000 ? 1 : 2)} kHz` : `${f < 100 ? f.toFixed(1) : f.toFixed(0)} Hz`);
export const fmtMs = (t: number) => (t >= 1000 ? `${(t / 1000).toFixed(2)} s` : `${t < 10 ? t.toFixed(1) : t.toFixed(0)} ms`);
export const fmtPan = (p: number) => (Math.abs(p) < 0.5 ? "Centre" : p < 0 ? `L ${Math.round(-p)}` : `R ${Math.round(p)}`);

export interface Spec {
  min: number; max: number; def: number;
  law?: "lin" | "log" | "list"; list?: number[];
  step?: number; fmt: (v: number) => string;
  /** Knob pointer grows from the centre. */
  bipolar?: boolean;
}
const lin = (min: number, max: number, def: number, step: number, fmt: Spec["fmt"], bipolar = false): Spec => ({ min, max, def, step, fmt, bipolar });
const log = (min: number, max: number, def: number, fmt: Spec["fmt"]): Spec => ({ min, max, def, law: "log", fmt });
export const listSpec = (list: number[], def: number, fmt: Spec["fmt"]): Spec => ({ min: list[0], max: list[list.length - 1], def, law: "list", list, fmt });
/** A stepped spec over the integers 0..n-1 with text values, for selectors. */
export const enumSpec = (labels: string[], def = 0): Spec => listSpec(labels.map((_, i) => i), def, (v) => labels[Math.round(v)] ?? "");

export const SPEC = {
  gain: lin(-12, 60, 0, 0.5, fmtDb),
  hpf: log(20, 400, 80, fmtHz),
  gateThr: lin(-80, 0, -80, 0.5, fmtDb),
  gateRange: lin(3, 60, 60, 1, fmtDb),
  gateAtt: lin(0, 120, 1, 1, fmtMs),
  gateHold: log(0.1, 2000, 50, fmtMs),
  gateRel: log(5, 4000, 200, fmtMs),
  compThr: lin(-60, 0, 0, 0.5, fmtDb),
  compRatio: listSpec([1.1, 1.3, 1.5, 2, 2.5, 3, 4, 5, 7, 10, 20, 100], 3, (v) => `${v}:1`),
  compKnee: lin(0, 5, 1, 1, (v) => v.toFixed(0)),
  compAtt: lin(0, 120, 10, 1, fmtMs),
  compRel: log(5, 4000, 150, fmtMs),
  compMakeup: lin(0, 24, 0, 0.5, fmtDb),
  eqF: log(20, 20000, 1000, fmtHz),
  eqG: lin(-15, 15, 0, 0.25, fmtDb, true),
  eqQ: log(0.3, 10, 1.4, (v) => v.toFixed(2)),
  pan: lin(-100, 100, 0, 1, fmtPan, true),
  level: lin(0, 1, 0.75, 0, (v) => fmtDb(faderDb(v))),
} satisfies Record<string, Spec>;
export type StripParam = Exclude<keyof typeof SPEC, "eqF" | "eqG" | "eqQ" | "level">;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export function toPos(s: Spec, v: number): number {
  if (s.law === "list") {
    const l = s.list!;
    let best = 0;
    l.forEach((x, i) => { if (Math.abs(x - v) < Math.abs(l[best] - v)) best = i; });
    return l.length < 2 ? 0 : best / (l.length - 1);
  }
  if (s.law === "log") return clamp(Math.log(v / s.min) / Math.log(s.max / s.min), 0, 1);
  return clamp((v - s.min) / (s.max - s.min), 0, 1);
}
export function fromPos(s: Spec, p: number): number {
  p = clamp(p, 0, 1);
  if (s.law === "list") return s.list![Math.round(p * (s.list!.length - 1))];
  if (s.law === "log") return s.min * Math.pow(s.max / s.min, p);
  const v = s.min + p * (s.max - s.min);
  return s.step ? clamp(Math.round(v / s.step) * s.step, s.min, s.max) : v;
}
/** Smallest sensible wheel or arrow-key move, in travel. */
export function nudge(s: Spec): number {
  if (s.law === "list") return 1 / Math.max(1, s.list!.length - 1);
  if (s.step) return Math.max(s.step / (s.max - s.min), 0.01);
  return 0.01;
}
