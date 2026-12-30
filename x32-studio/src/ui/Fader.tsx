import { dbFader, SPEC, type Spec } from "../model/laws";
import { useTravel } from "./useTravel";

const MARKS: [number, string][] = [[10, "10"], [5, "5"], [0, "0"], [-5, "5"], [-10, "10"], [-20, "20"], [-30, "30"], [-40, "40"], [-50, "50"], [-60, "60"], [-90, "∞"]];
const TICKS = MARKS.map(([db, t]) => ({ p: dbFader(db), t, zero: db === 0 }));
const spec: Spec = { ...SPEC.level };
export const CAP = 38;

export function Fader({ value, onChange, name, sof, disabled, help = "fader" }: { value: number; onChange: (v: number) => void; name: string; sof?: boolean; disabled?: boolean; help?: string }) {
  const { ref, pos, active, props, text } = useTravel({ value, spec, onChange, label: name, disabled, range: (el) => el.getBoundingClientRect().height * (1 - CAP / el.offsetHeight) });
  return (
    <div className={`fader${sof ? " sof" : ""}${active ? " active" : ""}${disabled ? " off" : ""}`} data-help={help}>
      <div className="fader-scale" aria-hidden>
        {TICKS.map((t) => <i key={t.p} className={t.zero ? "zero" : ""} style={{ bottom: `calc(${CAP / 2}px + (100% - ${CAP}px) * ${t.p})` }}><b>{t.t}</b></i>)}
      </div>
      <div ref={ref} className="fader-travel" aria-orientation="vertical" {...props}>
        <div className="slot" />
        <div className="cap-fader" style={{ bottom: `calc((100% - ${CAP}px) * ${pos})` }}><span className="bubble">{text}</span></div>
      </div>
    </div>
  );
}
