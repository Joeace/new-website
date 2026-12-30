/** One immutable state object with a tiny subscription layer. */
import { useSyncExternalStore } from "react";
import { initState } from "./defaults";
import { AUX, BUS, caps, kindOf, LR, MONO, MTX, stripTag, type EqBand, type LcdPage, type Mix, type Monitor, type State, type Strip, type Ui } from "./types";

let state: State = initState();
const subs = new Set<() => void>();

export const getState = () => state;
export function setState(fn: (s: State) => State) {
  const next = fn(state);
  if (next === state) return;
  state = next;
  subs.forEach((f) => f());
}
export function subscribe(f: () => void) { subs.add(f); return () => { subs.delete(f); }; }
/** Select a stable piece of state: return stored references or primitives, never a new object. */
export function useStore<T>(sel: (s: State) => T): T { return useSyncExternalStore(subscribe, () => sel(state)); }

export const patchUi = (p: Partial<Ui>) => setState((s) => ({ ...s, ui: { ...s.ui, ...p } }));
export const patchMonitor = (p: Partial<Monitor>) => setState((s) => ({ ...s, monitor: { ...s.monitor, ...p } }));
export const patchTransport = (p: Partial<State["transport"]>) => setState((s) => ({ ...s, transport: { ...s.transport, ...p } }));
export const patchMix = (fn: (m: Mix) => Mix) => setState((s) => ({ ...s, mix: fn(s.mix) }));

let sayTimer: ReturnType<typeof setTimeout> | undefined;
/** A line of console status text. */
export function say(message: string) {
  patchUi({ message });
  clearTimeout(sayTimer);
  sayTimer = setTimeout(() => patchUi({ message: "" }), 6000);
}

/** Things a linked partner keeps to itself. */
const OWN: (keyof Strip)[] = ["name", "source", "pan", "phase"];
export function editStrip(i: number, p: Partial<Strip>, mirror = true) {
  patchMix((m) => {
    const strips = m.strips.slice();
    strips[i] = { ...strips[i], ...p };
    if (mirror && caps(i).link && (strips[i].link || m.strips[i].link)) {
      const other = { ...p };
      for (const k of OWN) delete other[k];
      if (Object.keys(other).length) strips[i ^ 1] = { ...strips[i ^ 1], ...other };
    }
    return { ...m, strips };
  });
}
/** Linking copies the odd strip's processing to its partner and spreads the pair. */
export function toggleLink(i: number) {
  if (!caps(i).link) return;
  const a = i & ~1, st = getState().mix.strips;
  if (st[a].link) editStrip(a, { link: false });
  else {
    const { name: _n, source: _s, phase: _p, ...rest } = st[a];
    patchMix((m) => ({ ...m, strips: m.strips.map((s, k) => (k === a ? { ...s, link: true, pan: -100 } : k === a + 1 ? { ...s, ...rest, link: true, pan: 100 } : s)) }));
  }
}
export function editBand(i: number, b: number, p: Partial<EqBand>) {
  editStrip(i, { eq: getState().mix.strips[i].eq.map((x, k) => (k === b ? { ...x, ...p } : x)) });
}
export function editSend(i: number, b: number, level: number) {
  const sends = getState().mix.strips[i].sends.slice();
  sends[b] = level;
  // Sends into a linked bus pair move together: it is one stereo mix.
  if (i < BUS && getState().mix.strips[BUS + b].link) sends[b ^ 1] = level;
  editStrip(i, { sends });
}
export const editDca = (b: number, p: Partial<Mix["dcas"][number]>) => patchMix((m) => ({ ...m, dcas: m.dcas.map((d, k) => (k === b ? { ...d, ...p } : d)) }));
export const toggleMg = (b: number) => patchMix((m) => ({ ...m, mgs: m.mgs.map((v, k) => (k === b ? !v : v)) }));
export const editFx = (k: number, p: Partial<Mix["fx"][number]>) => patchMix((m) => ({ ...m, fx: m.fx.map((f, i) => (i === k ? { ...f, ...p } : f)) }));
export const editFxParam = (k: number, j: number, v: number) => editFx(k, { p: getState().mix.fx[k].p.map((x, i) => (i === j ? v : x)) });
export const clearSolo = () => patchMix((m) => ({ ...m, strips: m.strips.map((s) => (s.solo ? { ...s, solo: false } : s)), dcas: m.dcas.map((d) => (d.solo ? { ...d, solo: false } : d)) }));

export const select = (i: number) => patchUi({ selected: i, sendBank: caps(i).sends === 6 && getState().ui.sendBank > 1 ? 0 : getState().ui.sendBank });
/** Selects a strip and brings the fader layer that holds it to the surface. */
export function reveal(i: number) {
  select(i);
  const k = kindOf(i);
  if (k === "ch") patchUi({ inLayer: i < 16 ? 0 : 1 });
  else if (k === "aux" || k === "fxr") patchUi({ inLayer: 2 });
  else if (k === "bus") patchUi({ grpLayer: i < BUS + 8 ? 1 : 2 });
  else if (k === "mtx" || k === "mono") patchUi({ grpLayer: 3 });
}
export const goPage = (page: LcdPage, tab = 0) => patchUi({ page, tab, layer: 0 });

export const cloneMix = (m: Mix): Mix => structuredClone(m);
export function recallMix(mix: Mix, active = -1) {
  setState((s) => ({ ...s, undoMix: s.mix, mix: cloneMix(mix), sceneActive: active }));
}
export function recallScene(i: number) {
  const sc = getState().scenes[i];
  if (!sc) return;
  recallMix(sc.mix, i);
  say(`Recalled ${sc.name}. UNDO brings the previous mix back.`);
}
/** Swaps between the demo band and the user's own tracks. Each keeps its own patch and mix. */
export function setBank(demo: boolean) {
  setState((s) => (s.demo === demo ? s : { ...s, demo, sources: s.other.sources, mix: s.other.mix, other: { sources: s.sources, mix: s.mix }, faults: [], undoMix: null, sceneActive: -1 }));
}
export function undoRecall() {
  const u = getState().undoMix;
  if (!u) { say("Nothing to undo: UNDO reverses the last scene recall."); return; }
  setState((s) => ({ ...s, undoMix: s.mix, mix: u, sceneActive: -1 }));
  say("Previous mix restored.");
}
export function saveScene(name: string, at?: number) {
  setState((s) => {
    const sc = { name, mix: cloneMix(s.mix) };
    const scenes = at !== undefined && !s.scenes[at]?.factory ? s.scenes.map((x, i) => (i === at ? sc : x)) : [...s.scenes, sc];
    const i = at !== undefined && !s.scenes[at]?.factory ? at : scenes.length - 1;
    return { ...s, scenes, sceneCursor: i, sceneActive: i };
  });
  say(`Saved scene ${name}.`);
}

/** Strips on the left bank for each layer, and on the right bank for each group layer. */
export const IN_LAYERS: { label: string; strips: number[] }[] = [
  { label: "CH 1-16", strips: range(0, 16) },
  { label: "CH 17-32", strips: range(16, 32) },
  { label: "AUX IN / FX RETURNS", strips: range(AUX, BUS) },
  { label: "BUS MASTER", strips: range(BUS, MTX) },
];
export const GRP_LAYERS: { label: string; strips: number[] }[] = [
  { label: "GROUP DCA 1-8", strips: [] },
  { label: "BUS 1-8", strips: range(BUS, BUS + 8) },
  { label: "BUS 9-16", strips: range(BUS + 8, MTX) },
  { label: "MATRIX 1-6 / M/C", strips: [...range(MTX, LR), MONO] },
];
function range(a: number, b: number) { return Array.from({ length: b - a }, (_, i) => a + i); }
export const label = (i: number) => `${stripTag(i)} ${state.mix.strips[i].name}`;
export { stripTag as stripTagOf };

// ---- persistence -------------------------------------------------------
const KEY = "x32-studio:v1";
export function loadSaved() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (!d) return;
    setState((s) => ({
      ...s,
      scenes: [...s.scenes, ...d.scenes], presets: d.presets, assign: d.assign,
      mix: d.mix ?? s.mix, sceneActive: d.mix ? -1 : 0,
      monitor: { ...s.monitor, ...d.monitor, talkA: false, talkB: false, source: -1 },
    }));
  } catch { /* A damaged or blocked store just means a fresh console. */ }
}
/** Set while a lesson owns the console, so its setup never overwrites the user's own mix. */
export const saving = { paused: false };
let saveTimer: ReturnType<typeof setTimeout> | undefined;
let savedRefs: unknown[] = [];
export function autosave() {
  subscribe(() => {
    const s = state, refs = [s.mix, s.scenes, s.presets, s.assign, s.monitor];
    if (saving.paused || refs.every((r, i) => r === savedRefs[i])) return;
    savedRefs = refs;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      if (saving.paused) return;
      try {
        // A mix of the user's own files is kept through scenes only: the audio itself is not stored.
        localStorage.setItem(KEY, JSON.stringify({ scenes: s.scenes.filter((x) => !x.factory), presets: s.presets, assign: s.assign, monitor: s.monitor, mix: s.demo ? s.mix : s.other.mix }));
      } catch { /* Storage full or blocked. */ }
    }, 600);
  });
}
