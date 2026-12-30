import { AUX, BUS, FXR, kindOf, LR, MONO, MTX, STRIPS, stripTag, type AssignSet, type Colour, type Dca, type EqBand, type Mix, type Source, type State, type Strip, type Tap } from "./types";
import { dbFader } from "./laws";
import { fxDefaults } from "./fx";

export const flatEq = (): EqBand[] => [
  { type: "lshv", f: 100, g: 0, q: 1 },
  { type: "peq", f: 400, g: 0, q: 1.4 },
  { type: "peq", f: 2500, g: 0, q: 1.4 },
  { type: "hshv", f: 10000, g: 0, q: 1 },
];
const COLOUR = { ch: "blue", aux: "green", fxr: "cyan", bus: "magenta", mtx: "yellow", lr: "white", mono: "white" } as const;

export function makeStrip(i: number): Strip {
  const k = kindOf(i);
  const input = i < BUS;
  return {
    name: k === "fxr" ? stripTag(i) : stripTag(i).replace(/ 0/, " "), colour: COLOUR[k],
    source: i < AUX ? i + 1 : 0,
    gain: 0, phantom: false, phase: false, hpfOn: false, hpf: 80,
    gateOn: false, gateThr: -80, gateRange: 60, gateAtt: 1, gateHold: 50, gateRel: 200,
    compOn: false, compThr: 0, compRatio: 3, compKnee: 1, compAtt: 10, compRel: 150, compMakeup: 0,
    eqOn: true, eq: flatEq(),
    fader: k === "ch" || k === "aux" ? 0 : dbFader(0), mute: false,
    pan: k === "fxr" ? (i % 2 ? 100 : -100) : 0,
    lr: input, mono: false, monoLevel: 0,
    sends: new Array<number>(16).fill(0),
    // Buses 1-8 start as pre-fader monitor sends, 9-16 as post-fader effect and group sends.
    taps: Array.from({ length: 16 }, (_, b): Tap => (input && b < 8 ? "pre" : "post")),
    dca: 0, mg: 0, solo: false, link: k === "fxr",
  };
}
const dca = (name: string, colour: Colour = "green"): Dca => ({ name, colour, fader: dbFader(0), mute: false, solo: false });

export function initMix(): Mix {
  const strips = Array.from({ length: STRIPS }, (_, i) => makeStrip(i));
  ["Hall", "Plate", "Delay", "Chorus"].forEach((n, i) => {
    Object.assign(strips[BUS + 12 + i], { name: n, colour: "cyan" });
    strips[FXR + i * 2].name = n + " L";
    strips[FXR + i * 2 + 1].name = n + " R";
  });
  strips[LR].name = "LR";
  strips[MONO].name = "M/C";
  return {
    strips,
    dcas: Array.from({ length: 8 }, (_, i) => dca(`DCA ${i + 1}`)),
    mgs: new Array<boolean>(6).fill(false),
    fx: [
      { type: "hall", p: fxDefaults("hall"), source: 12 },
      { type: "plate", p: fxDefaults("plate"), source: 13 },
      { type: "delay", p: fxDefaults("delay"), source: 14 },
      { type: "chorus", p: fxDefaults("chorus"), source: 15 },
    ],
  };
}

export const PADS = { dynamic: 40, condenser: 30, line: 0 } as const;

/** The built-in band. Order matches the stems rendered in audio/demo.ts. */
export const DEMO: { name: string; colour: Colour; type: Source["type"]; pad: number; dca: number }[] = [
  { name: "Kick", colour: "red", type: "dynamic", pad: 28, dca: 0 },
  { name: "Snare", colour: "red", type: "dynamic", pad: 32, dca: 0 },
  { name: "Hi-Hat", colour: "red", type: "condenser", pad: 30, dca: 0 },
  { name: "Tom", colour: "red", type: "dynamic", pad: 30, dca: 0 },
  { name: "OH L", colour: "red", type: "condenser", pad: 34, dca: 0 },
  { name: "OH R", colour: "red", type: "condenser", pad: 34, dca: 0 },
  { name: "Bass DI", colour: "magenta", type: "line", pad: 12, dca: 1 },
  { name: "Tambo", colour: "red", type: "dynamic", pad: 36, dca: 0 },
  { name: "Gtr L", colour: "green", type: "dynamic", pad: 30, dca: 2 },
  { name: "Gtr R", colour: "green", type: "dynamic", pad: 30, dca: 2 },
  { name: "Keys", colour: "cyan", type: "line", pad: 10, dca: 3 },
  { name: "Pad", colour: "cyan", type: "line", pad: 10, dca: 3 },
  { name: "Lead Vox", colour: "yellow", type: "condenser", pad: 38, dca: 4 },
  { name: "BV 1", colour: "yellow", type: "dynamic", pad: 42, dca: 4 },
  { name: "BV 2", colour: "yellow", type: "dynamic", pad: 42, dca: 4 },
  { name: "Click", colour: "white", type: "line", pad: 0, dca: 7 },
];
export const V = { kick: 0, snare: 1, hat: 2, tom: 3, ohl: 4, ohr: 5, bass: 6, tamb: 7, gtl: 8, gtr: 9, keys: 10, pad: 11, vox: 12, bv1: 13, bv2: 14, click: 15 } as const;

export const emptySources = (): Source[] => Array.from({ length: 32 }, (_, i) => ({ label: `Input ${i + 1}`, type: "line", pad: 0, loaded: false }));
export const demoSources = (): Source[] => emptySources().map((s, i) => (DEMO[i] ? { label: DEMO[i].name, type: DEMO[i].type, pad: DEMO[i].pad, loaded: true } : s));

/** Demo band patched, named and gain-staged, but unmixed: a finished line check. */
export function lineCheckMix(): Mix {
  const m = initMix();
  DEMO.forEach((d, i) => {
    const s = m.strips[i];
    s.name = d.name; s.colour = d.colour; s.gain = d.pad; s.phantom = d.type === "condenser";
    s.dca = 1 << d.dca;
    s.mg = i < 12 ? 1 : i < 15 ? 2 : 0;
  });
  for (const [l, r] of [[V.ohl, V.ohr], [V.gtl, V.gtr]]) {
    m.strips[l].link = m.strips[r].link = true;
    m.strips[l].pan = -80; m.strips[r].pan = 80;
  }
  m.strips[V.click].lr = false; // The click never goes to the audience.
  ["Drums", "Bass", "Guitars", "Keys", "Vocals", "FX", "DCA 7", "Click"].forEach((n, i) => { m.dcas[i].name = n; });
  for (let i = FXR; i < BUS; i++) { m.strips[i].dca = 1 << 5; m.strips[i].mg = 4; }
  ["Vox Wedge", "Gtr Wedge", "Keys Wedge", "Drum Fill"].forEach((n, i) => { m.strips[BUS + i].name = n; });
  m.strips[MTX].name = "Lobby"; m.strips[MTX + 1].name = "Stream";
  m.strips[LR].sends[0] = m.strips[LR].sends[1] = dbFader(0);
  return m;
}

export function demoMix(): Mix {
  const m = lineCheckMix();
  const s = m.strips;
  const lev = (o: Partial<Record<keyof typeof V, number>>) => Object.entries(o).forEach(([k, db]) => { s[V[k as keyof typeof V]].fader = dbFader(db); });
  lev({ kick: -4, snare: -7, hat: -20, tom: -8, ohl: -16, ohr: -16, bass: -7, tamb: -20, gtl: -13, gtr: -13, keys: -14, pad: -20, vox: -3, bv1: -14, bv2: -14 });
  const eq = (i: number, ...b: [number, Partial<EqBand>][]) => b.forEach(([n, p]) => Object.assign(s[i].eq[n], p));
  Object.assign(s[V.kick], { gateOn: true, gateThr: -30, gateRange: 40, gateHold: 80, gateRel: 180, compOn: true, compThr: -16, compRatio: 4, compAtt: 25, compRel: 120, compMakeup: 3 });
  eq(V.kick, [0, { f: 62, g: 3 }], [1, { f: 340, g: -6 }], [2, { f: 3800, g: 4 }]);
  Object.assign(s[V.snare], { gateOn: true, gateThr: -28, gateRange: 25, gateHold: 60, gateRel: 160, hpfOn: true, hpf: 100, compOn: true, compThr: -15, compRatio: 3, compAtt: 15, compRel: 100, compMakeup: 2, pan: -8 });
  eq(V.snare, [1, { f: 520, g: -4 }], [3, { f: 7000, g: 3 }]);
  Object.assign(s[V.hat], { hpfOn: true, hpf: 390, pan: -45 });
  Object.assign(s[V.tom], { gateOn: true, gateThr: -32, gateRange: 40, gateHold: 150, gateRel: 300, pan: 35 });
  for (const i of [V.ohl, V.ohr]) Object.assign(s[i], { hpfOn: true, hpf: 260 });
  Object.assign(s[V.bass], { compOn: true, compThr: -20, compRatio: 4, compAtt: 20, compRel: 180, compMakeup: 4 });
  eq(V.bass, [1, { f: 260, g: -3 }], [2, { f: 900, g: 2 }]);
  Object.assign(s[V.tamb], { hpfOn: true, hpf: 390, pan: 50 });
  for (const i of [V.gtl, V.gtr]) { Object.assign(s[i], { hpfOn: true, hpf: 110 }); eq(i, [2, { f: 2800, g: -2, q: 1 }]); }
  Object.assign(s[V.keys], { hpfOn: true, hpf: 100, pan: 20 }); eq(V.keys, [1, { f: 300, g: -4 }]);
  Object.assign(s[V.pad], { hpfOn: true, hpf: 180 });
  Object.assign(s[V.vox], { hpfOn: true, hpf: 110, compOn: true, compThr: -18, compRatio: 3, compAtt: 8, compRel: 140, compMakeup: 4 });
  eq(V.vox, [1, { f: 280, g: -3 }], [2, { f: 3200, g: 2.5, q: 1 }], [3, { f: 11000, g: 2 }]);
  for (const i of [V.bv1, V.bv2]) { Object.assign(s[i], { hpfOn: true, hpf: 160, compOn: true, compThr: -18, compRatio: 3, compMakeup: 3, pan: i === V.bv1 ? -40 : 40 }); }
  const send = (i: number, b: number, db: number) => { s[i].sends[b - 1] = dbFader(db); };
  send(V.vox, 13, -14); send(V.bv1, 13, -10); send(V.bv2, 13, -10); send(V.pad, 13, -12);
  send(V.snare, 14, -12); send(V.tom, 14, -14); send(V.vox, 15, -20); send(V.keys, 16, -10);
  // Monitor mixes, pre-fader.
  send(V.vox, 1, -3); send(V.keys, 1, -14); send(V.kick, 1, -18); send(V.click, 4, -10);
  send(V.gtl, 2, -8); send(V.vox, 2, -12); send(V.keys, 3, -6); send(V.vox, 3, -12); send(V.bass, 4, -8); send(V.kick, 4, -6);
  Object.assign(s[LR], { compOn: true, compThr: -10, compRatio: 1.5, compAtt: 30, compRel: 200 });
  m.fx[2].p[0] = 450; // dotted eighth at 100 BPM
  return m;
}

export const defaultAssign = (): AssignSet[] => [
  { enc: ["fx:0:1", "fx:1:1", "fx:2:0", "fx:2:1"], btn: ["tap:2", "fxmute:0", "fxmute:1", "fxmute:2", "play", "rec", "page:effects", "clearsolo"] },
  { enc: ["sel:compRatio", "sel:compAtt", "sel:compRel", "sel:compMakeup"], btn: ["page:home", "page:meters", "page:routing", "page:groups", "sel:phase", "sel:link", "copy", "paste"] },
  { enc: ["sel:gateRange", "sel:gateAtt", "sel:gateHold", "sel:gateRel"], btn: ["listen:-1", "listen:48", "listen:49", "listen:64", "play", "stop", "talkA", "talkB"] },
];

export function initState(): State {
  const mix = demoMix();
  return {
    mix,
    monitor: { level: dbFader(0), phones: dbFader(-10), listen: "speakers", mono: false, dim: false, source: -1, soloMode: "pfl", talkLevel: dbFader(-10), talkA: false, talkB: false },
    sources: demoSources(), faults: [],
    ui: { selected: V.vox, band: 2, sendBank: 3, inLayer: 0, grpLayer: 0, sof: false, page: "home", tab: 0, layer: 0, lcdBig: false, groupTarget: 0, assignSet: 0, libIndex: 0, message: "" },
    scenes: [
      { name: "Demo Mix", mix: demoMix(), factory: true },
      { name: "Line Check", mix: lineCheckMix(), factory: true },
      { name: "Blank Console", mix: initMix(), factory: true },
    ],
    sceneCursor: 0, sceneActive: 0, undoMix: null,
    presets: [], assign: defaultAssign(), clipboard: null,
    transport: { ready: false, busy: "", playing: false, recording: false, loop: true },
    demo: true, other: { sources: emptySources(), mix: initMix() },
  };
}
