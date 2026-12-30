import { BANDS, EQ_LABEL, EQ_TYPES } from "../console/ChannelSection";
import { FX, FX_TYPES, fxDefaults } from "../model/fx";
import { enumSpec, SPEC, type Spec, type StripParam } from "../model/laws";
import { PRESETS } from "../model/library";
import { editBand, editFx, editFxParam, editSend, editStrip, patchMonitor, patchUi, setState, stripTagOf } from "../model/store";
import { BUS, caps, FXR, LR, MONO, MTX, SRC_COUNT, SRC_MIC, SRC_NOISE, SRC_SINE, type LcdPage, type Source, type State, type Tap } from "../model/types";

/** One of the six rotary encoders under the screen. */
export interface Enc { label: string; value: number; spec: Spec; set: (v: number) => void }
type Row = (Enc | null)[];

export const TABS: Record<LcdPage, string[]> = {
  home: ["home", "config", "gate", "dyn", "eq", "sends", "main"],
  meters: ["channel", "bus", "rta"],
  routing: ["inputs", "send taps", "fx in"],
  setup: ["monitor", "audio", "assign"],
  library: ["channel"], effects: ["fx 1", "fx 2", "fx 3", "fx 4"], groups: ["groups"], utility: ["tools"], scenes: ["scenes"], usb: ["recorder"],
};
export const TAPS: Tap[] = ["in", "pre", "post", "grp"];
export const TAP_LABEL: Record<Tap, string> = { in: "Input", pre: "Pre fader", post: "Post fader", grp: "Subgroup" };
export const sourceName = (n: number, src: Source[]) => (n === 0 ? "Off" : n === SRC_MIC ? "Talkback mic" : n === SRC_NOISE ? "Pink noise" : n === SRC_SINE ? "1 kHz tone" : `${n} ${src[n - 1].label}`);
export const LISTEN = [-1, LR, MONO, ...Array.from({ length: 16 }, (_, i) => BUS + i), ...Array.from({ length: 6 }, (_, i) => MTX + i)];
export const listenName = (s: State, i: number) => (i < 0 ? "LR + M/C" : i === LR ? "Main LR" : `${stripTagOf(i)} ${s.mix.strips[i].name}`);

const pad = (r: Row): Row => [...r, null, null, null, null, null, null].slice(0, 6);

/** All encoder layers for the page on screen. LAYER up and down step through them. */
export function encoderLayers(s: State): Row[] {
  const { page, tab, selected: i } = s.ui;
  const x = s.mix.strips[i], c = caps(i);
  const P = (p: StripParam, label: string, ok = true): Enc | null => (ok ? { label, value: x[p], spec: SPEC[p], set: (v) => editStrip(i, { [p]: v }) } : null);
  const pick = (label: string, labels: string[], value: number, set: (v: number) => void): Enc => ({ label, value, spec: enumSpec(labels), set: (v) => set(Math.round(v)) });
  const fader: Enc = { label: "Fader", value: x.fader, spec: SPEC.level, set: (v) => editStrip(i, { fader: v }) };
  const strips = pick("Channel", s.mix.strips.map((q, k) => `${stripTagOf(k)} ${q.name}`), i, (v) => patchUi({ selected: v }));
  const source = c.preamp ? pick("Source", Array.from({ length: SRC_COUNT }, (_, n) => sourceName(n, s.sources)), x.source, (v) => editStrip(i, { source: v })) : null;

  if (page === "home") {
    switch (TABS.home[tab]) {
      case "home": return [
        pad([P("gain", "Gain", c.preamp), P("hpf", "Low cut", c.hpf), P("gateThr", "Gate thr", c.gate), P("compThr", "Comp thr", c.dyn), P("pan", "Pan", c.pan), fader]),
        pad([strips, source]),
      ];
      case "config": return [pad([source, P("gain", "Gain", c.preamp), P("hpf", "Low cut", c.hpf), P("pan", "Pan", c.pan), fader])];
      case "gate": return [pad(c.gate ? [P("gateThr", "Threshold"), P("gateRange", "Range"), P("gateAtt", "Attack"), P("gateHold", "Hold"), P("gateRel", "Release")] : [])];
      case "dyn": return c.dyn ? [
        pad([P("compThr", "Threshold"), P("compRatio", "Ratio"), P("compAtt", "Attack"), P("compRel", "Release"), P("compMakeup", "Make-up"), P("compKnee", "Knee")]),
      ] : [pad([])];
      case "eq": {
        const b = s.ui.band, e = x.eq[b], cut = e.type === "lcut" || e.type === "hcut";
        return [pad([
          pick("Band", BANDS, b, (v) => patchUi({ band: v })),
          pick("Type", EQ_TYPES.map((t) => EQ_LABEL[t]), EQ_TYPES.indexOf(e.type), (v) => editBand(i, b, { type: EQ_TYPES[v] })),
          { label: "Freq", value: e.f, spec: SPEC.eqF, set: (f) => editBand(i, b, { f }) },
          cut ? null : { label: "Gain", value: e.g, spec: SPEC.eqG, set: (g) => editBand(i, b, { g }) },
          e.type !== "peq" ? null : { label: "Q", value: e.q, spec: SPEC.eqQ, set: (q) => editBand(i, b, { q }) },
        ])];
      }
      case "sends": {
        const base = i < BUS ? BUS : MTX, rows: Row[] = [];
        for (let b = 0; b < c.sends; b += 6) rows.push(pad(Array.from({ length: Math.min(6, c.sends - b) }, (_, k): Enc => ({ label: s.mix.strips[base + b + k].name, value: x.sends[b + k], spec: { ...SPEC.level, def: 0 }, set: (v) => editSend(i, b + k, v) }))));
        return rows.length ? rows : [pad([])];
      }
      default: return [pad([P("pan", x === s.mix.strips[LR] ? "Balance" : "Pan", c.pan), fader, c.toMains ? { label: "M/C level", value: x.monoLevel, spec: { ...SPEC.level, def: 0 }, set: (v) => editStrip(i, { monoLevel: v }) } : null])];
    }
  }
  if (page === "effects") {
    const f = s.mix.fx[tab], r = FXR + tab * 2;
    return [
      FX[f.type].params.map((q, j): Enc => ({ label: q.label, value: f.p[j], spec: q, set: (v) => editFxParam(tab, j, v) })),
      pad([
        pick("Type", FX_TYPES.map((t) => FX[t].label), FX_TYPES.indexOf(f.type), (v) => editFx(tab, { type: FX_TYPES[v], p: fxDefaults(FX_TYPES[v]) })),
        pick("Fed by", s.mix.strips.slice(BUS, MTX).map((q, k) => `Bus ${k + 1} ${q.name}`), f.source, (v) => editFx(tab, { source: v })),
        { label: "Return", value: s.mix.strips[r].fader, spec: SPEC.level, set: (v) => editStrip(r, { fader: v }) },
      ]),
    ];
  }
  if (page === "routing") {
    if (tab === 0) return [pad([strips, source])];
    if (tab === 1) {
      const rows: Row[] = [];
      for (let b = 0; b < c.sends; b += 6) rows.push(pad(Array.from({ length: Math.min(6, c.sends - b) }, (_, k) => pick(s.mix.strips[(i < BUS ? BUS : MTX) + b + k].name, TAPS.map((t) => TAP_LABEL[t]), TAPS.indexOf(x.taps[b + k]), (v) => editStrip(i, { taps: x.taps.map((t, n) => (n === b + k ? TAPS[v] : t)) })))));
      return rows.length ? rows : [pad([])];
    }
    return [pad(s.mix.fx.map((f, k) => pick(`FX${k + 1} from`, s.mix.strips.slice(BUS, MTX).map((q, n) => `Bus ${n + 1} ${q.name}`), f.source, (v) => editFx(k, { source: v }))))];
  }
  if (page === "setup") {
    const m = s.monitor;
    if (tab === 0) return [pad([
      pick("Listen to", LISTEN.map((k) => listenName(s, k)), LISTEN.indexOf(m.source), (v) => patchMonitor({ source: LISTEN[v] })),
      pick("Solo mode", ["PFL", "AFL"], m.soloMode === "pfl" ? 0 : 1, (v) => patchMonitor({ soloMode: v ? "afl" : "pfl" })),
      { label: "Monitor", value: m.level, spec: SPEC.level, set: (level) => patchMonitor({ level }) },
      { label: "Phones", value: m.phones, spec: SPEC.level, set: (phones) => patchMonitor({ phones }) },
      { label: "Talk", value: m.talkLevel, spec: SPEC.level, set: (talkLevel) => patchMonitor({ talkLevel }) },
    ])];
    if (tab === 2) return [pad([pick("Set", ["A", "B", "C"], s.ui.assignSet, (v) => patchUi({ assignSet: v }))])];
    return [pad([])];
  }
  if (page === "library") return [pad([pick("Preset", [...PRESETS, ...s.presets].map((p) => p.name), s.ui.libIndex, (v) => patchUi({ libIndex: v })), strips])];
  if (page === "scenes") return [pad([pick("Scene", s.scenes.map((q) => q.name), s.sceneCursor, (v) => setState((q) => ({ ...q, sceneCursor: v })))])];
  if (page === "groups") return [pad([pick("Group", [...s.mix.dcas.map((d, k) => `DCA ${k + 1} ${d.name}`), ...s.mix.mgs.map((_, k) => `Mute group ${k + 1}`)], s.ui.groupTarget, (v) => patchUi({ groupTarget: v }))])];
  if (page === "meters" && tab !== 2) return [pad([strips])];
  return [pad([strips])];
}
