import type { Spec } from "../model/laws";
import { useTravel } from "./useTravel";

const DOTS = Array.from({ length: 15 }, (_, i) => i / 14);
const polar = (p: number, r: number): [number, number] => { const a = ((-135 + p * 270) * Math.PI) / 180; return [32 + r * Math.sin(a), 32 - r * Math.cos(a)]; };

export interface KnobProps {
  value: number; spec: Spec; onChange: (v: number) => void;
  /** Full name for the readout and screen readers. */
  name: string;
  /** Legend printed under the knob. */
  legend?: string;
  size?: number; disabled?: boolean; help?: string;
}
export function Knob({ value, spec, onChange, name, legend, size = 48, disabled, help }: KnobProps) {
  const { ref, pos, active, props, text } = useTravel({ value, spec, onChange, label: name, disabled, range: () => 170 });
  const [x1, y1] = polar(pos, 9), [x2, y2] = polar(pos, 19);
  const from = spec.bipolar ? 0.5 : 0;
  return (
    <div className={`knob${disabled ? " off" : ""}${active ? " active" : ""}`} data-help={help}>
      <div ref={ref} className="knob-dial" style={{ width: size, height: size }} {...props}>
        <svg viewBox="0 0 64 64" aria-hidden>
          {DOTS.map((d) => {
            const [x, y] = polar(d, 29);
            const lit = !disabled && d >= Math.min(from, pos) - 0.02 && d <= Math.max(from, pos) + 0.02;
            return <circle key={d} cx={x} cy={y} r="1.7" className={lit ? "dot lit" : "dot"} />;
          })}
          <circle cx="32" cy="34" r="23" fill="#0007" />
          <circle cx="32" cy="32" r="22.5" fill="url(#knobSkirt)" />
          <circle cx="32" cy="32" r="17" fill="url(#knobCap)" stroke="#000" strokeWidth=".6" />
          <line x1={x1} y1={y1} x2={x2} y2={y2} className="pointer" />
        </svg>
        <span className="bubble">{text}</span>
      </div>
      {legend && <span className="legend">{legend}</span>}
    </div>
  );
}
/** Shared gradients, mounted once. */
export const KnobDefs = () => (
  <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
    <defs>
      <linearGradient id="knobSkirt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a4b4d" /><stop offset=".35" stopColor="#1b1c1d" /><stop offset="1" stopColor="#0a0a0b" /></linearGradient>
      <radialGradient id="knobCap" cx=".38" cy=".28" r=".85"><stop offset="0" stopColor="#5a5c5e" /><stop offset=".5" stopColor="#2a2b2d" /><stop offset="1" stopColor="#141516" /></radialGradient>
    </defs>
  </svg>
);
