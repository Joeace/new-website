import { useRef } from "react";
import { useFrame } from "./frame";

/** Thresholds from top to bottom, with a colour for each lamp. */
export const LADDER_STRIP: [number, string][] = [[-0.3, "#ff4a40"], [-6, "#ffb52e"], [-12, "#ffb52e"], [-18, "#45f08c"], [-30, "#45f08c"], [-60, "#45f08c"]];
export const LADDER_MAIN: [number, string][] = [-0.3, -1, -2, -3, -4, -6, -8, -10, -12, -15, -18, -21, -24, -27, -30, -35, -40, -45, -50, -57].map((d) => [d, d >= -1 ? "#ff4a40" : d >= -10 ? "#ffb52e" : "#45f08c"]);

/**
 * LED ladder on a canvas. `read` returns dBFS. With `invert`, lamps light from the top for any
 * value above their threshold, which is how gain reduction is shown.
 */
export function LedMeter({ read, ladder = LADDER_STRIP, w = 10, h = 48, gap = 2, invert, label }: { read: () => number; ladder?: [number, string][]; w?: number; h?: number; gap?: number; invert?: boolean; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const last = useRef(-1);
  useFrame(() => {
    const db = read();
    let lit = 0;
    for (const [t] of ladder) if (db >= t) lit++;
    if (lit === last.current) return;
    last.current = lit;
    const c = ref.current, g = c?.getContext("2d");
    if (!c || !g) return;
    const n = ladder.length, sh = (h - gap * (n - 1)) / n;
    g.setTransform(3, 0, 0, 3, 0, 0);
    g.clearRect(0, 0, w, h);
    ladder.forEach(([, col], i) => {
      const on = invert ? i < lit : n - i <= lit;
      g.globalAlpha = on ? 1 : 0.17;
      g.fillStyle = col;
      g.fillRect(0, i * (sh + gap), w, sh);
    });
  });
  return <canvas ref={ref} width={w * 3} height={h * 3} style={{ width: w, height: h }} role="img" aria-label={label} />;
}
/** A single lamp driven by a live condition. */
export function Lamp({ test, colour }: { test: () => boolean; colour: string }) {
  const ref = useRef<HTMLElement>(null);
  const last = useRef<boolean | null>(null);
  useFrame(() => {
    const on = test();
    if (on === last.current || !ref.current) return;
    last.current = on;
    ref.current.className = on ? "lamp on" : "lamp";
  });
  return <i ref={ref} className="lamp" style={{ "--lamp": colour } as React.CSSProperties} aria-hidden />;
}
