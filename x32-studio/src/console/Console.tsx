import { GRP_LAYERS, IN_LAYERS, goPage, patchUi, useStore } from "../model/store";
import type { LcdPage } from "../model/types";
import { Key } from "../ui/Key";
import { LADDER_MAIN, LedMeter } from "../ui/LedMeter";
import { meters } from "../audio/engine";
import { LcdScreen } from "../lcd/LcdScreen";
import { LcdEncoders, LcdNav } from "../lcd/LcdControls";
import { DynSection, EqSection, GateSection, MainBusSection, PreampSection, SendsSection } from "./ChannelSection";
import { AssignSection, MonitorSection, MuteGroups, PlayerRest, ScenesSection, TalkSection, UsbSection } from "./RightSection";
import { DcaView, StripView } from "./StripView";
import { Panel } from "./Panel";

const PAGES: [LcdPage, string][] = [["home", "HOME"], ["meters", "METERS"], ["routing", "ROUTING"], ["setup", "SETUP"], ["library", "LIBRARY"], ["effects", "EFFECTS"], ["groups", "MUTE GRP"], ["utility", "UTILITY"]];

function Display() {
  const page = useStore((s) => s.ui.page);
  return (
    <Panel id="lcd" className="display">
      <div className="screen-wrap"><LcdScreen /></div>
      <div className="display-meters" data-help="mainMeters">
        <div><LedMeter w={9} h={196} gap={2} ladder={LADDER_MAIN} label="Listen bus" read={() => Math.max(meters.listen(0), meters.listen(1))} /><span className="legend">SOLO / MON</span></div>
        <div className="pair"><LedMeter w={9} h={196} gap={2} ladder={LADDER_MAIN} label="Main left" read={() => meters.lr(0)} /><LedMeter w={9} h={196} gap={2} ladder={LADDER_MAIN} label="Main right" read={() => meters.lr(1)} /><span className="legend">L&nbsp;&nbsp;&nbsp;R</span></div>
        <ol aria-hidden>{["CLIP", "-6", "-12", "-18", "-30", "-57"].map((t) => <li key={t}>{t}</li>)}</ol>
      </div>
      <div className="page-keys">
        {PAGES.map(([p, t]) => <Key key={p} name={`${t} page`} value="Shown" face={t} led={p === "groups" ? "red" : p === "home" || p === "utility" ? "green" : "amber"} on={page === p} help={`page-${p}`} onPress={() => goPage(p)} />)}
      </div>
      <LcdEncoders />
      <LcdNav />
    </Panel>
  );
}

function Layers() {
  const l = useStore((s) => s.ui.inLayer);
  return (
    <Panel id="inlayer" className="layers">
      {IN_LAYERS.map((x, k) => <Key key={x.label} name={`Layer ${x.label}`} value="Shown" legend={x.label} led="green" on={l === k} help="layer" onPress={() => patchUi({ inLayer: k })} />)}
    </Panel>
  );
}
function GroupLayers() {
  const l = useStore((s) => s.ui.grpLayer), sof = useStore((s) => s.ui.sof);
  return (
    <Panel id="grplayer" className="layers">
      <Key name="Sends on fader" legend="SENDS ON FADER" led="green" on={sof} blink={sof} help="sof" onPress={() => patchUi({ sof: !sof })} />
      {GRP_LAYERS.map((x, k) => <Key key={x.label} name={`Layer ${x.label}`} value="Shown" legend={x.label} led="green" on={l === k} help="layer" onPress={() => patchUi({ grpLayer: k })} />)}
    </Panel>
  );
}

export const BASE_W = 1800, BASE_H = 892;
export function Console() {
  const inL = useStore((s) => s.ui.inLayer), grp = useStore((s) => s.ui.grpLayer);
  return (
    <div className="console" style={{ width: BASE_W, height: BASE_H }}>
      <div className="cheek left" /><div className="cheek right" />
      <div className="deck">
        <div className="brand"><b>X32</b><span>Virtual Mixer</span></div>
        <div className="top">
          <div className="chan">
            <div className="usb-row"><UsbSection /></div>
            <div className="chan-row">
              <div className="col"><PreampSection /><div className="pair-row"><GateSection /><DynSection /></div></div>
              <EqSection /><SendsSection /><MainBusSection />
            </div>
          </div>
          <Display />
          <MonitorSection /><TalkSection />
        </div>
        <div className="bottom">
          <Layers />
          <Panel id="inputs" className="bank">{IN_LAYERS[inL].strips.map((i) => <StripView key={i} i={i} />)}</Panel>
          <GroupLayers />
          <Panel id="groups" className="bank">{grp === 0 ? Array.from({ length: 8 }, (_, b) => <DcaView key={b} b={b} />) : <>{GRP_LAYERS[grp].strips.map((i) => <StripView key={i} i={i} />)}</>}</Panel>
          <Panel id="lr" className="bank"><StripView i={70} main /></Panel>
          <div className="side">
            <ScenesSection />
            <AssignSection />
            <div className="side-row"><MuteGroups /><PlayerRest /></div>
          </div>
        </div>
      </div>
      <div className="lip" />
    </div>
  );
}
