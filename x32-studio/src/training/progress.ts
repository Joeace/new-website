import { useSyncExternalStore } from "react";
export interface Progress { lessons: Record<string, { at: number; quiz: number }>; best: Record<string, number>; quiz: Record<string, number>; ear: { right: number; total: number; best: number }; days: string[] }
const KEY = "x32-studio:progress";
const blank: Progress = { lessons: {}, best: {}, quiz: {}, ear: { right: 0, total: 0, best: 0 }, days: [] };
let p: Progress = blank;
try { p = { ...blank, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch { /* start fresh */ }
const subs = new Set<() => void>();
export function saveProgress(fn: (p: Progress) => Partial<Progress>) {
  const day = new Date().toISOString().slice(0, 10);
  p = { ...p, ...fn(p) };
  if (!p.days.includes(day)) p = { ...p, days: [...p.days, day] };
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* storage blocked: progress lasts for this visit */ }
  subs.forEach((f) => f());
}
export const resetProgress = () => { p = blank; saveProgress(() => ({ days: [] })); };
export const useProgress = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => p);
/** Keep the best result, as a whole percentage. */
export const keepBest = (id: string, pct: number) => saveProgress((q) => ({ best: { ...q.best, [id]: Math.max(q.best[id] ?? 0, Math.round(pct)) } }));
