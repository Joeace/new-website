import { patchUi, select, useStore } from "../model/store";
import { STRIPS } from "../model/types";
import { SPEC } from "../model/laws";
import { Key } from "../ui/Key";
import { Knob } from "../ui/Knob";
import { encoderLayers, TABS } from "./encoders";

export function LcdEncoders() {
  const s = useStore((x) => x);
  const layers = encoderLayers(s), row = layers[Math.min(s.ui.layer, layers.length - 1)];
  return (
    <div className="lcd-encs">
      {row.map((e, k) => e
        ? <Knob key={k} name={e.label} value={e.value} spec={e.spec} onChange={e.set} size={42} help="encoder" />
        : <Knob key={k} name="Unused encoder" value={0} spec={SPEC.level} onChange={() => {}} disabled size={42} help="encoder" />)}
    </div>
  );
}
/** LAYER flips encoder layers where a page has more than one, and otherwise steps the selected channel. */
export function LcdNav() {
  const s = useStore((x) => x);
  const n = encoderLayers(s).length, tabs = TABS[s.ui.page].length;
  const layer = (d: number) => (n > 1 ? patchUi({ layer: (s.ui.layer + d + n) % n }) : select((s.ui.selected - d + STRIPS) % STRIPS));
  const tab = (d: number) => patchUi({ tab: (s.ui.tab + d + tabs) % tabs, layer: 0 });
  return (
    <div className="lcd-nav">
      <span className="legend">LAYER</span>
      <div className="nav-pair"><Key name="Layer up" value="Up" face="▲" help="navLayer" onPress={() => layer(1)} /><Key name="Layer down" value="Down" face="▼" help="navLayer" onPress={() => layer(-1)} /></div>
      <span className="legend">PAGE SELECT</span>
      <div className="nav-pair"><Key name="Previous tab" value="Previous" face="◀" disabled={tabs < 2} help="navPage" onPress={() => tab(-1)} /><Key name="Next tab" value="Next" face="▶" disabled={tabs < 2} help="navPage" onPress={() => tab(1)} /></div>
    </div>
  );
}
