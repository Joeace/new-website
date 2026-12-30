/** Parameters and actions that the ASSIGN section can hold, addressed by short text ids. */
import { FX } from "./fx";
import { fmtMs, SPEC, type Spec, type StripParam } from "./laws";
import { BUS, FXR, MTX, type LcdPage, type State } from "./types";
import { clearSolo, editDca, editFxParam, editSend, editStrip, getState, goPage, patchMonitor, say, setState, toggleLink, toggleMg } from "./store";
import { play, record, stop, talk } from "../audio/engine";

export interface EncTarget { short: string; value: (s: State) => number; spec: Spec; set: (v: number) => void }
const SEL: Partial<Record<StripParam, string>> = {
  gain: "Gain", hpf: "Low cut", pan: "Pan", gateRange: "Gate range", gateAtt: "Gate att", gateHold: "Gate hold", gateRel: "Gate rel",
  compRatio: "Ratio", compKnee: "Knee", compAtt: "Comp att", compRel: "Comp rel", compMakeup: "Make-up",
};
/** Resolves an encoder id, or null if it is empty. */
export function encTarget(id: string, s: State): EncTarget | null {
  const [k, a, b] = id.split(":");
  if (k === "sel") {
    const p = a as StripParam, i = s.ui.selected;
    return { short: SEL[p] ?? p, value: (x) => x.mix.strips[i][p], spec: SPEC[p], set: (v) => editStrip(i, { [p]: v }) };
  }
  if (k === "fx") {
    const f = +a, j = +b, q = FX[s.mix.fx[f].type].params[j];
    return { short: `FX${f + 1} ${q.label}`, value: (x) => x.mix.fx[f].p[j], spec: q, set: (v) => editFxParam(f, j, v) };
  }
  if (k === "fxret") { const i = FXR + +a * 2; return { short: `FX${+a + 1} return`, value: (x) => x.mix.strips[i].fader, spec: SPEC.level, set: (v) => editStrip(i, { fader: v }) }; }
  if (k === "send") { const i = s.ui.selected, bus = +a; if (i >= BUS) return null; return { short: `Send ${bus + 1}`, value: (x) => x.mix.strips[i].sends[bus], spec: { ...SPEC.level, def: 0 }, set: (v) => editSend(i, bus, v) }; }
  if (k === "dca") return { short: `DCA ${+a + 1}`, value: (x) => x.mix.dcas[+a].fader, spec: SPEC.level, set: (v) => editDca(+a, { fader: v }) };
  return null;
}
export function encOptions(s: State): [string, string][] {
  return [
    ["", "Empty"],
    ...Object.entries(SEL).map(([p, l]): [string, string] => [`sel:${p}`, `Selected: ${l}`]),
    ...s.mix.fx.flatMap((f, k) => FX[f.type].params.map((q, j): [string, string] => [`fx:${k}:${j}`, `FX${k + 1} ${q.label}`])),
    ...[0, 1, 2, 3].map((k): [string, string] => [`fxret:${k}`, `FX${k + 1} return level`]),
    ...Array.from({ length: 16 }, (_, k): [string, string] => [`send:${k}`, `Selected: send to bus ${k + 1}`]),
    ...Array.from({ length: 8 }, (_, k): [string, string] => [`dca:${k}`, `DCA ${k + 1} level`]),
  ];
}

export interface BtnTarget { short: string; on: (s: State) => boolean; press: () => void }
let taps: number[] = [];
function tapTempo(f: number) {
  const now = performance.now();
  taps = taps.length && now - taps[taps.length - 1] < 2000 ? [...taps.slice(-4), now] : [now];
  if (taps.length < 2) { say("Keep tapping in time."); return; }
  const ms = (taps[taps.length - 1] - taps[0]) / (taps.length - 1);
  if (getState().mix.fx[f].type !== "delay") { say(`FX${f + 1} is not a delay.`); return; }
  editFxParam(f, 0, Math.min(1500, ms));
  say(`FX${f + 1} time ${fmtMs(ms)}`);
}
const PAGE_NAMES: [LcdPage, string][] = [["home", "Home"], ["meters", "Meters"], ["routing", "Routing"], ["library", "Library"], ["effects", "Effects"], ["groups", "Groups"], ["scenes", "Scenes"], ["usb", "Recorder"]];
export function btnTarget(id: string): BtnTarget | null {
  const [k, a] = id.split(":"), n = +a;
  switch (k) {
    case "tap": return { short: `Tap FX${n + 1}`, on: () => false, press: () => tapTempo(n) };
    case "fxmute": { const i = FXR + n * 2; return { short: `Mute FX${n + 1}`, on: (s) => s.mix.strips[i].mute, press: () => { const m = !getState().mix.strips[i].mute; editStrip(i, { mute: m }); editStrip(i + 1, { mute: m }); } }; }
    case "mg": return { short: `Mute G${n + 1}`, on: (s) => s.mix.mgs[n], press: () => toggleMg(n) };
    case "page": { const p = PAGE_NAMES.find(([x]) => x === a); return { short: p?.[1] ?? a, on: (s) => s.ui.page === a, press: () => goPage(a as LcdPage) }; }
    case "listen": return { short: n < 0 ? "Hear LR" : n >= MTX ? `Hear M${n - MTX + 1}` : `Hear B${n - BUS + 1}`, on: (s) => s.monitor.source === n, press: () => patchMonitor({ source: n }) };
    case "play": return { short: "Play", on: (s) => s.transport.playing, press: () => void play() };
    case "stop": return { short: "Stop", on: (s) => !s.transport.playing, press: stop };
    case "rec": return { short: "Record", on: (s) => s.transport.recording, press: () => void record(!getState().transport.recording) };
    case "talkA": case "talkB": return { short: k === "talkA" ? "Talk A" : "Talk B", on: (s) => s.monitor[k], press: () => void talk(k, !getState().monitor[k]) };
    case "clearsolo": return { short: "Clr solo", on: () => false, press: clearSolo };
    case "copy": return { short: "Copy ch", on: (s) => !!s.clipboard, press: copyStrip };
    case "paste": return { short: "Paste ch", on: () => false, press: pasteStrip };
    case "sel": return a === "link"
      ? { short: "Link", on: (s) => s.mix.strips[s.ui.selected].link, press: () => toggleLink(getState().ui.selected) }
      : { short: "Phase", on: (s) => s.mix.strips[s.ui.selected].phase, press: () => { const i = getState().ui.selected; if (i < FXR) editStrip(i, { phase: !getState().mix.strips[i].phase }); } };
    default: return null;
  }
}
export function btnOptions(): [string, string][] {
  const four = [0, 1, 2, 3];
  return [
    ["", "Empty"],
    ...four.map((k): [string, string] => [`tap:${k}`, `Tap tempo FX${k + 1}`]), ...four.map((k): [string, string] => [`fxmute:${k}`, `Mute FX${k + 1}`]),
    ...Array.from({ length: 6 }, (_, k): [string, string] => [`mg:${k}`, `Mute group ${k + 1}`]),
    ...PAGE_NAMES.map(([p, l]): [string, string] => [`page:${p}`, `Page: ${l}`]),
    ["listen:-1", "Listen to LR"], ...[0, 1, 2, 3].map((k): [string, string] => [`listen:${BUS + k}`, `Listen to bus ${k + 1}`]), [`listen:${MTX}`, "Listen to matrix 1"], [`listen:${MTX + 1}`, "Listen to matrix 2"],
    ["play", "Play"], ["stop", "Stop"], ["rec", "Record"], ["talkA", "Talk A"], ["talkB", "Talk B"], ["clearsolo", "Clear solo"],
    ["copy", "Copy channel"], ["paste", "Paste channel"], ["sel:phase", "Selected: phase"], ["sel:link", "Selected: link"],
  ];
}
export function copyStrip() {
  setState((s) => ({ ...s, clipboard: s.mix.strips[s.ui.selected] }));
  say(`Copied ${getState().clipboard!.name}.`);
}
/** Pastes processing and sends, but keeps the target's name, input, gain, fader and links. */
export function pasteStrip() {
  const c = getState().clipboard, i = getState().ui.selected;
  if (!c) { say("Copy a channel first."); return; }
  const { hpfOn, hpf, gateOn, gateThr, gateRange, gateAtt, gateHold, gateRel, compOn, compThr, compRatio, compKnee, compAtt, compRel, compMakeup, eqOn, eq } = c;
  editStrip(i, { hpfOn, hpf, gateOn, gateThr, gateRange, gateAtt, gateHold, gateRel, compOn, compThr, compRatio, compKnee, compAtt, compRel, compMakeup, eqOn, eq });
  say(`Pasted processing from ${c.name}.`);
}
