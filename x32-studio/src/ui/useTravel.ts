import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { fromPos, nudge, toPos, type Spec } from "../model/laws";
import { touch } from "./readout";

interface Opts {
  value: number; spec: Spec; label: string; disabled?: boolean;
  onChange: (v: number) => void;
  /** Screen pixels for full travel, measured at drag start so zoom never changes the feel. */
  range: (el: HTMLElement) => number;
}
/** Drag, wheel, keyboard and double-click behaviour shared by knobs and faders. */
export function useTravel({ value, spec, label, disabled, onChange, range }: Opts) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; x: number; pos: number; px: number } | null>(null);
  const [active, setActive] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pos = toPos(spec, value);

  const flash = () => { setActive(true); clearTimeout(timer.current); timer.current = setTimeout(() => { if (!drag.current) setActive(false); }, 1100); };
  const set = (p: number) => { const v = fromPos(spec, p); touch(label, spec.fmt(v)); if (v !== value) onChange(v); flash(); };

  // Wheel needs a non-passive listener to stop the page scrolling.
  const live = useRef({ pos, set, spec, disabled });
  useEffect(() => { live.current = { pos, set, spec, disabled }; });
  useEffect(() => {
    const el = ref.current!;
    const wheel = (e: WheelEvent) => {
      const l = live.current;
      if (l.disabled || e.ctrlKey) return;
      e.preventDefault();
      const n = nudge(l.spec) * (e.shiftKey && l.spec.law !== "list" ? 0.3 : 1);
      l.set(l.pos - Math.sign(e.deltaY || e.deltaX) * n);
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => { el.removeEventListener("wheel", wheel); clearTimeout(timer.current); };
  }, []);

  const props = disabled ? {} : {
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
      if (e.button) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { y: e.clientY, x: e.clientX, pos, px: range(e.currentTarget) };
      touch(label, spec.fmt(value)); setActive(true);
    },
    onPointerMove: (e: PointerEvent<HTMLDivElement>) => {
      const d = drag.current;
      if (!d) return;
      const fine = e.shiftKey ? 0.2 : 1;
      d.pos = Math.min(1, Math.max(0, d.pos + ((d.y - e.clientY) / d.px) * fine));
      d.y = e.clientY;
      set(d.pos);
    },
    onPointerUp: () => { drag.current = null; flash(); },
    onPointerCancel: () => { drag.current = null; flash(); },
    onDoubleClick: () => set(toPos(spec, spec.def)),
    onKeyDown: (e: KeyboardEvent) => {
      const n = nudge(spec);
      const by: Record<string, number> = { ArrowUp: n, ArrowRight: n, ArrowDown: -n, ArrowLeft: -n, PageUp: 0.1, PageDown: -0.1 };
      const to: Record<string, number> = { Home: 0, End: 1, Delete: toPos(spec, spec.def), Backspace: toPos(spec, spec.def) };
      if (e.key in by) set(pos + by[e.key]); else if (e.key in to) set(to[e.key]); else return;
      e.preventDefault(); e.stopPropagation();
    },
  };
  const aria = {
    role: "slider", tabIndex: disabled ? -1 : 0, "aria-label": label, "aria-disabled": disabled || undefined,
    "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": Math.round(pos * 100), "aria-valuetext": spec.fmt(value),
  } as const;
  return { ref, pos, active, props: { ...props, ...aria }, text: spec.fmt(value) };
}
