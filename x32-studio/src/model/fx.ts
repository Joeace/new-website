import type { FxType } from "./types";
import { fmtHz, fmtMs, type Spec } from "./laws";

const pct = (v: number) => `${v.toFixed(0)} %`;
const S = (label: string, min: number, max: number, def: number, fmt: Spec["fmt"], law: Spec["law"] = "lin", step = law === "lin" ? 1 : undefined): FxParam =>
  ({ label, min, max, def, fmt, law, step });
export interface FxParam extends Spec { label: string }

const reverb = (pre: number, decay: number, size: number, damp: number, lo: number, hi: number): FxParam[] => [
  S("Pre delay", 0, 200, pre, fmtMs),
  S("Decay", 0.2, 8, decay, (v) => `${v.toFixed(2)} s`, "log"),
  S("Size", 5, 100, size, pct),
  S("Damping", 0, 100, damp, pct),
  S("Lo cut", 20, 1000, lo, fmtHz, "log"),
  S("Hi cut", 1000, 20000, hi, fmtHz, "log"),
];
const modulation = (rate: number, depth: number, delay: number, fb: number): FxParam[] => [
  S("Speed", 0.05, 8, rate, (v) => `${v.toFixed(2)} Hz`, "log"),
  S("Depth", 0, 100, depth, pct),
  S("Delay", 0.5, 30, delay, fmtMs, "log"),
  S("Feedback", 0, 90, fb, pct),
  S("Lo cut", 20, 1000, 60, fmtHz, "log"),
  S("Hi cut", 1000, 20000, 14000, fmtHz, "log"),
];
export const FX: Record<FxType, { label: string; about: string; params: FxParam[] }> = {
  hall: { label: "Hall Reverb", about: "Long and smooth. Sits behind vocals and ballads.", params: reverb(25, 2.2, 80, 45, 120, 7500) },
  plate: { label: "Plate Reverb", about: "Dense and bright, fast to build. Snare and lead vocal.", params: reverb(8, 1.4, 45, 20, 180, 11000) },
  room: { label: "Room Reverb", about: "Short. Glues close-miked drums together.", params: reverb(2, 0.5, 20, 50, 100, 8000) },
  delay: {
    label: "Stereo Delay", about: "Echoes. Tap tempo is on ASSIGN button 5.",
    params: [
      S("Time", 20, 1500, 300, fmtMs, "log"),
      S("Feedback", 0, 95, 30, pct),
      S("R offset", 50, 200, 100, pct),
      S("Ping pong", 0, 100, 60, pct),
      S("Lo cut", 20, 1000, 200, fmtHz, "log"),
      S("Hi cut", 1000, 20000, 5000, fmtHz, "log"),
    ],
  },
  chorus: { label: "Stereo Chorus", about: "Doubles and widens. Clean guitars, keys, backing vocals.", params: modulation(0.7, 45, 14, 0) },
  flanger: { label: "Stereo Flanger", about: "A short swept delay with feedback, for the jet sweep.", params: modulation(0.25, 70, 2, 60) },
};
export const FX_TYPES = Object.keys(FX) as FxType[];
export const fxDefaults = (t: FxType) => FX[t].params.map((p) => p.def);
