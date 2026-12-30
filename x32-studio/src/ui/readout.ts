import { useSyncExternalStore } from "react";
/** The last control touched, shown in the header so a value is always readable at any zoom. */
let cur = { label: "", value: "" };
const subs = new Set<() => void>();
export function touch(label: string, value: string) { cur = { label, value }; subs.forEach((f) => f()); }
export const useReadout = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => cur);
