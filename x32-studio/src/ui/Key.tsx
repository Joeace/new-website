import type { ReactNode } from "react";
import { touch } from "./readout";

export type Led = "green" | "amber" | "red" | "blue" | "white";
interface Props {
  name: string; on?: boolean; led?: Led; onPress: () => void;
  legend?: ReactNode; wide?: boolean; disabled?: boolean; help?: string; blink?: boolean;
  /** Text on the key itself, for the LCD page keys. */
  face?: string;
  /** What the readout says after the press; defaults to On/Off. */
  value?: string;
  className?: string;
}
/** An illuminated rubber key. */
export function Key({ name, on = false, led = "amber", onPress, legend, wide, disabled, help, blink, face, value, className = "" }: Props) {
  return (
    <div className={`key ${className}${disabled ? " off" : ""}`} data-help={help}>
      <button
        type="button" className={`cap ${led}${on ? " on" : ""}${wide ? " wide" : ""}${face ? " face" : ""}${blink ? " blink" : ""}`}
        aria-label={name} aria-pressed={on} disabled={disabled}
        onClick={() => { touch(name, value ?? (on ? "Off" : "On")); onPress(); }}
      >{face}</button>
      {legend && <span className="legend">{legend}</span>}
    </div>
  );
}
