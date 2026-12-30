import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { SectionId } from "../console/Panel";
import type { Mix, Monitor, State } from "../model/types";
import { getState, patchUi, saving, setBank, setState } from "../model/store";
import { meters, play } from "../audio/engine";
import type { Ctx, Exercise, Lesson, Setup, Sim } from "./types";

interface Ear { id: string; title: string; setup: () => Setup }

export type Task = { kind: "lesson"; v: Lesson } | { kind: "exercise"; v: Exercise } | { kind: "sim"; v: Sim } | { kind: "ear"; v: Ear };
interface Session { task: Task | null; highlight: SectionId | null; start: State | null }
let cur: Session = { task: null, highlight: null, start: null };
const subs = new Set<() => void>();
const set = (n: Partial<Session>) => { cur = { ...cur, ...n }; subs.forEach((f) => f()); };
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useSession = () => useSyncExternalStore(sub, () => cur);
export const useHighlight = () => useSyncExternalStore(sub, () => cur.highlight);
export const highlight = (h: SectionId | null) => { if (h !== cur.highlight) set({ highlight: h }); };

let stash: { mix: Mix; monitor: Monitor; user: boolean } | null = null;

/** Puts the console into a known state. The user's own mix waits until the task ends. */
export function applySetup(u: Setup) {
  setState((s) => ({
    ...s, mix: u.mix, faults: u.faults ?? [], undoMix: null, sceneActive: -1,
    monitor: { ...s.monitor, dim: false, mono: false, source: -1, soloMode: "pfl", talkA: false, talkB: false, ...u.monitor },
    ui: { ...s.ui, selected: u.select ?? 0, inLayer: u.inLayer ?? 0, grpLayer: u.grpLayer ?? 0, sof: false, page: "home", tab: 0, layer: 0 },
  }));
  meters.forget();
  set({ start: getState() });
  if (u.play !== false) void play();
}
export function begin(task: Task) {
  if (!stash) {
    saving.paused = true;
    const user = !getState().demo;
    if (user) setBank(true);
    stash = { mix: getState().mix, monitor: getState().monitor, user };
  }
  set({ task, highlight: null });
  applySetup(task.v.setup());
}
export function end() {
  const back = stash;
  stash = null;
  if (back) {
    setState((s) => ({ ...s, mix: back.mix, monitor: { ...back.monitor, talkA: false, talkB: false }, faults: [], undoMix: null }));
    if (back.user) setBank(false);
  }
  patchUi({ sof: false });
  set({ task: null, highlight: null, start: null });
  saving.paused = false;
}
export const context = (): Ctx => ({ s: getState(), start: cur.start ?? getState(), m: meters });

/** Re-evaluates a check a few times a second and latches once it passes. `key` restarts it. */
export function useCheck(key: string, check: ((c: Ctx) => boolean) | undefined): boolean {
  const [done, setDone] = useState("");
  const ref = useRef(check);
  useEffect(() => { ref.current = check; });
  useEffect(() => {
    let hits = 0;
    const t = setInterval(() => {
      // Two passes in a row, so sweeping through the right value does not count.
      hits = ref.current?.(context()) ? hits + 1 : 0;
      if (hits >= 2) { setDone(key); clearInterval(t); }
    }, 220);
    return () => clearInterval(t);
  }, [key]);
  return done === key;
}
