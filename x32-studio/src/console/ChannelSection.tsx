import { meters } from "../audio/engine";
import { SPEC, type StripParam } from "../model/laws";
import { caps, kindOf, type EqType, type LcdPage } from "../model/types";
import { editBand, editSend, editStrip, getState, goPage, label, patchUi, useStore } from "../model/store";
import { Key } from "../ui/Key";
import { Knob } from "../ui/Knob";
import { LADDER_STRIP, LedMeter } from "../ui/LedMeter";
import { Panel } from "./Panel";

export const View = ({ page, tab = 0, what }: { page: LcdPage; tab?: number; what: string }) => {
  const on = useStore((s) => s.ui.page === page && s.ui.tab === tab);
  return <Key className="view" name={`View ${what}`} value="Shown on LCD" on={on} led="white" legend="VIEW" help="view" onPress={() => goPage(page, tab)} />;
};

function StripKnob({ p, name, legend, disabled, size }: { p: StripParam; name: string; legend: string; disabled?: boolean; size?: number }) {
  const i = useStore((s) => s.ui.selected);
  const v = useStore((s) => s.mix.strips[i][p]);
  return <Knob name={`${label(i)} ${name}`} legend={legend} value={v} spec={SPEC[p]} disabled={disabled} size={size} help={p} onChange={(x) => editStrip(i, { [p]: x })} />;
}
function StripKey({ p, name, legend, led, disabled }: { p: "phantom" | "phase" | "hpfOn" | "gateOn" | "compOn" | "eqOn" | "mono" | "lr"; name: string; legend: string; led?: "amber" | "red" | "green"; disabled?: boolean }) {
  const i = useStore((s) => s.ui.selected);
  const on = useStore((s) => s.mix.strips[i][p]);
  return <Key name={`${label(i)} ${name}`} legend={legend} on={on && !disabled} led={led} disabled={disabled} help={p} onPress={() => editStrip(i, { [p]: !on })} />;
}
const GR_LADDER: [number, string][] = [2, 4, 6, 10, 18, 30].map((d) => [d, "#ffb52e"]);
const Gr = ({ f, text }: { f: "gate" | "comp"; text: string }) => (
  <div className="mini-meter"><LedMeter w={9} h={40} invert ladder={GR_LADDER} label={text} read={() => meters.get(getState().ui.selected, f)} /><span className="legend">GR</span></div>
);

export function PreampSection() {
  const c = caps(useStore((s) => s.ui.selected));
  return (
    <Panel id="preamp" title="Config / Preamp">
      <div className="row">
        <StripKnob p="gain" name="gain" legend="GAIN" disabled={!c.preamp} />
        <div className="mini-meter"><LedMeter w={9} h={40} ladder={LADDER_STRIP} label="Input level" read={() => meters.get(getState().ui.selected, "in")} /><span className="legend">LEVEL</span></div>
        <StripKnob p="hpf" name="low cut" legend="FREQUENCY" disabled={!c.hpf} />
      </div>
      <div className="row keys">
        <StripKey p="phantom" name="phantom power" legend="48 V" led="red" disabled={!c.preamp} />
        <StripKey p="phase" name="phase invert" legend="Ø" disabled={!c.preamp} />
        <StripKey p="hpfOn" name="low cut" legend="LOW CUT" disabled={!c.hpf} />
        <View page="home" tab={1} what="config" />
      </div>
    </Panel>
  );
}
export function GateSection() {
  const c = caps(useStore((s) => s.ui.selected));
  return (
    <Panel id="gate" title="Gate">
      <div className="row"><StripKnob p="gateThr" name="gate threshold" legend="THRESHOLD" disabled={!c.gate} /><Gr f="gate" text="Gate reduction" /></div>
      <div className="row keys"><StripKey p="gateOn" name="gate" legend="GATE" disabled={!c.gate} /><View page="home" tab={2} what="gate" /></div>
    </Panel>
  );
}
export function DynSection() {
  const c = caps(useStore((s) => s.ui.selected));
  return (
    <Panel id="dyn" title="Dynamics">
      <div className="row"><Gr f="comp" text="Compressor reduction" /><StripKnob p="compThr" name="comp threshold" legend="THRESHOLD" disabled={!c.dyn} /></div>
      <div className="row keys"><StripKey p="compOn" name="compressor" legend="COMP" disabled={!c.dyn} /><View page="home" tab={3} what="dynamics" /></div>
    </Panel>
  );
}

export const EQ_TYPES: EqType[] = ["lcut", "lshv", "peq", "hshv", "hcut"];
export const EQ_LABEL: Record<EqType, string> = { lcut: "LOW CUT", lshv: "LOW SHELF", peq: "PEQ", hshv: "HI SHELF", hcut: "HIGH CUT" };
export const BANDS = ["LOW", "LOW MID", "HIGH MID", "HIGH"];
const SHAPES: Record<EqType, string> = { lcut: "M1 9 5 3H15", lshv: "M1 3H5L10 8H15", peq: "M1 8H4C7 8 7 2 8 2S9 8 12 8H15", hshv: "M1 8H6L11 3H15", hcut: "M1 3H11L15 9" };

export function EqSection() {
  const i = useStore((s) => s.ui.selected), b = useStore((s) => s.ui.band);
  const band = useStore((s) => s.mix.strips[i].eq[b]);
  const who = `${label(i)} EQ ${BANDS[b].toLowerCase()}`;
  const cut = band.type === "lcut" || band.type === "hcut";
  const next = EQ_TYPES[(EQ_TYPES.indexOf(band.type) + 1) % EQ_TYPES.length];
  return (
    <Panel id="eq" title="Equalizer">
      <div className="eq-grid">
        <ul className="eq-types" aria-hidden>
          {EQ_TYPES.slice().reverse().map((t) => <li key={t} className={t === band.type ? "on" : ""}><svg viewBox="0 0 16 11"><path d={SHAPES[t]} /></svg>{EQ_LABEL[t]}</li>)}
        </ul>
        <div className="eq-knobs">
          <Knob name={`${who} Q`} legend="Q" value={band.q} spec={SPEC.eqQ} disabled={band.type !== "peq"} help="eqQ" onChange={(q) => editBand(i, b, { q })} />
          <Knob name={`${who} frequency`} legend="FREQ" value={band.f} spec={SPEC.eqF} help="eqF" onChange={(f) => editBand(i, b, { f })} />
          <Knob name={`${who} gain`} legend="GAIN" value={band.g} spec={SPEC.eqG} disabled={cut} help="eqG" onChange={(g) => editBand(i, b, { g })} />
        </div>
        <div className="eq-bands">
          {[3, 2, 1, 0].map((k) => <Key key={k} name={`EQ band ${BANDS[k].toLowerCase()}`} value="Selected" legend={BANDS[k]} on={b === k} help="eqBand" onPress={() => patchUi({ band: k })} />)}
        </div>
      </div>
      <div className="row keys">
        <Key name={`${who} mode`} value={EQ_LABEL[next]} legend="MODE" help="eqMode" onPress={() => editBand(i, b, { type: next })} />
        <StripKey p="eqOn" name="equalizer" legend="EQUALIZER" led="green" />
        <View page="home" tab={4} what="EQ" />
      </div>
    </Panel>
  );
}
export function SendsSection() {
  const i = useStore((s) => s.ui.selected), bank = useStore((s) => s.ui.sendBank);
  const st = useStore((s) => s.mix.strips);
  const n = caps(i).sends, base = i < 48 ? 48 : 64;
  return (
    <Panel id="sends" title={n === 6 ? "Matrix Sends" : "Bus Sends"}>
      <div className="sends-grid">
        <div className="send-knobs">
          {[0, 1, 2, 3].map((k) => {
            const b = bank * 4 + k, ok = b < n;
            return <Knob key={k} size={42} name={ok ? `${label(i)} to ${label(base + b)}` : "Send"} legend={String(b + 1)} value={ok ? st[i].sends[b] : 0} spec={{ ...SPEC.level, def: 0 }} disabled={!ok} help="send" onChange={(v) => editSend(i, b, v)} />;
          })}
        </div>
        <div className="send-banks">
          {["1-4", "5-8", "9-12", "13-16"].map((t, k) => <Key key={t} name={`Sends ${t}`} value="Selected" legend={t} on={bank === k} disabled={k * 4 >= Math.max(n, 1)} help="sendBank" onPress={() => patchUi({ sendBank: k })} />)}
          <View page="home" tab={5} what="sends" />
        </div>
      </div>
    </Panel>
  );
}
export function MainBusSection() {
  const i = useStore((s) => s.ui.selected);
  const c = caps(i);
  const mono = useStore((s) => s.mix.strips[i].monoLevel);
  return (
    <Panel id="main" title="Main Bus">
      <Knob name={`${label(i)} M/C level`} legend="M/C LEVEL" value={mono} spec={{ ...SPEC.level, def: 0 }} disabled={!c.toMains} help="monoLevel" size={44} onChange={(monoLevel) => editStrip(i, { monoLevel })} />
      <StripKey p="mono" name="mono bus" legend="MONO BUS" disabled={!c.toMains} />
      <StripKnob p="pan" name={kindOf(i) === "lr" ? "balance" : "pan"} legend="PAN / BAL" disabled={!c.pan} size={44} />
      <div className="row keys"><StripKey p="lr" name="main LR bus" legend="MAIN LR" disabled={!c.toMains} /><View page="home" tab={6} what="main" /></div>
    </Panel>
  );
}
