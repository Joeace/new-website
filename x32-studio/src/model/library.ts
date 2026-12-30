import type { EqBand, Strip, UserPreset } from "./types";
import { flatEq } from "./defaults";

type P = Partial<Strip>;
const eq = (...o: Partial<EqBand>[]): EqBand[] => flatEq().map((b, i) => ({ ...b, ...o[i] }));
const flat: P = { hpfOn: false, gateOn: false, compOn: false, eqOn: true };
const mk = (name: string, p: P): UserPreset => ({ name, patch: { ...flat, ...p } });

/** Starting points. They assume the preamp is set so peaks sit around -12 to -6 dBFS. */
export const PRESETS: UserPreset[] = [
  mk("Reset to flat", { eq: flatEq(), compMakeup: 0 }),
  mk("Kick, modern", { gateOn: true, gateThr: -30, gateRange: 40, gateAtt: 1, gateHold: 80, gateRel: 180, compOn: true, compThr: -16, compRatio: 4, compAtt: 25, compRel: 120, compMakeup: 3, eq: eq({ f: 60, g: 3 }, { f: 350, g: -6 }, { f: 3500, g: 4 }) }),
  mk("Snare, close mic", { hpfOn: true, hpf: 100, gateOn: true, gateThr: -28, gateRange: 25, gateHold: 60, gateRel: 160, compOn: true, compThr: -15, compRatio: 3, compAtt: 15, compRel: 100, compMakeup: 2, eq: eq({}, { f: 500, g: -4 }, {}, { f: 7000, g: 3 }) }),
  mk("Toms", { hpfOn: true, hpf: 60, gateOn: true, gateThr: -32, gateRange: 40, gateHold: 150, gateRel: 300, eq: eq({ f: 110, g: 3 }, { f: 450, g: -5 }, { f: 4000, g: 3 }) }),
  mk("Overheads", { hpfOn: true, hpf: 260, eq: eq({}, { f: 500, g: -2 }, {}, { f: 11000, g: 2 }) }),
  mk("Bass, DI", { hpfOn: true, hpf: 35, compOn: true, compThr: -20, compRatio: 4, compAtt: 20, compRel: 180, compMakeup: 4, eq: eq({}, { f: 260, g: -3 }, { f: 900, g: 2 }) }),
  mk("Electric guitar", { hpfOn: true, hpf: 110, eq: eq({}, { f: 350, g: -2 }, { f: 2800, g: -2, q: 1 }) }),
  mk("Keys", { hpfOn: true, hpf: 100, eq: eq({}, { f: 300, g: -4 }, {}, { f: 9000, g: 1.5 }) }),
  mk("Lead vocal", { hpfOn: true, hpf: 110, compOn: true, compThr: -18, compRatio: 3, compAtt: 8, compRel: 140, compMakeup: 4, eq: eq({}, { f: 280, g: -3 }, { f: 3200, g: 2.5, q: 1 }, { f: 11000, g: 2 }) }),
  mk("Backing vocal", { hpfOn: true, hpf: 160, compOn: true, compThr: -20, compRatio: 4, compAtt: 5, compRel: 120, compMakeup: 4, eq: eq({}, { f: 350, g: -4 }, { f: 3000, g: -1 }) }),
  mk("Speech, lectern", { hpfOn: true, hpf: 130, gateOn: true, gateThr: -45, gateRange: 10, gateHold: 300, gateRel: 500, compOn: true, compThr: -20, compRatio: 3, compAtt: 5, compRel: 200, compMakeup: 4, eq: eq({}, { f: 250, g: -4 }, { f: 3500, g: 3, q: 1 }) }),
];
/** What a user preset remembers. */
export function capture(s: Strip): P {
  const { hpfOn, hpf, gateOn, gateThr, gateRange, gateAtt, gateHold, gateRel, compOn, compThr, compRatio, compKnee, compAtt, compRel, compMakeup, eqOn, eq } = s;
  return { hpfOn, hpf, gateOn, gateThr, gateRange, gateAtt, gateHold, gateRel, compOn, compThr, compRatio, compKnee, compAtt, compRel, compMakeup, eqOn, eq };
}
