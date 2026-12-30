import { play, record, seek, stop, talk, meters, sampleRate } from "../audio/engine";
import { btnTarget, encTarget } from "../model/catalog";
import { SPEC } from "../model/laws";
import { goPage, patchMonitor, patchTransport, patchUi, recallScene, setState, toggleMg, undoRecall, useStore } from "../model/store";
import { useFrame } from "../ui/frame";
import { Key } from "../ui/Key";
import { Knob } from "../ui/Knob";
import { View } from "./ChannelSection";
import { Panel } from "./Panel";
import { useRef } from "react";

export function UsbSection() {
  const rec = useStore((s) => s.transport.recording);
  return (
    <Panel id="usb" title="USB Recorder">
      <div className="row keys">
        <Key name="Record main mix" legend="REC" led="red" on={rec} blink={rec} help="rec" onPress={() => void record(!rec)} />
        <View page="usb" what="recorder" />
      </div>
    </Panel>
  );
}
export function MonitorSection() {
  const m = useStore((s) => s.monitor);
  const ph = m.listen === "phones";
  return (
    <Panel id="monitor" title="Monitor">
      <Knob name="Monitor level" legend="MONITOR LEVEL" value={m.level} spec={SPEC.level} help="monLevel" onChange={(level) => patchMonitor({ level })} />
      <Knob name="Phones level" legend="PHONES LEVEL" value={m.phones} spec={SPEC.level} help="phones" onChange={(phones) => patchMonitor({ phones })} />
      <div className="row keys">
        <Key name="Listen on" value={ph ? "Speakers" : "Phones"} legend="PHONES" on={ph} help="listenOn" onPress={() => patchMonitor({ listen: ph ? "speakers" : "phones" })} />
        <Key name="Monitor mono" legend="MONO" on={m.mono} disabled={ph} help="monMono" onPress={() => patchMonitor({ mono: !m.mono })} />
      </div>
      <div className="row keys">
        <Key name="Monitor dim" legend="DIM" on={m.dim} disabled={ph} help="dim" onPress={() => patchMonitor({ dim: !m.dim })} />
        <View page="setup" tab={0} what="monitor" />
      </div>
    </Panel>
  );
}
export function TalkSection() {
  const m = useStore((s) => s.monitor);
  return (
    <Panel id="talk" title="Talkback">
      <div className="xlr" aria-hidden><i /><i /><i /></div>
      <span className="legend">EXT MIC</span>
      <Knob name="Talk level" legend="TALK LEVEL" value={m.talkLevel} spec={SPEC.level} help="talkLevel" onChange={(talkLevel) => patchMonitor({ talkLevel })} />
      <Key name="Talk A to buses 1-12" legend="TALK A" on={m.talkA} help="talkA" onPress={() => void talk("talkA", !m.talkA)} />
      <div className="row keys">
        <Key name="Talk B to main LR" legend="TALK B" on={m.talkB} help="talkB" onPress={() => void talk("talkB", !m.talkB)} />
        <View page="setup" tab={1} what="audio setup" />
      </div>
    </Panel>
  );
}
export function ScenesSection() {
  const cur = useStore((s) => s.sceneCursor), n = useStore((s) => s.scenes.length);
  const undo = useStore((s) => !!s.undoMix);
  const pending = useStore((s) => s.sceneCursor !== s.sceneActive);
  const move = (d: number) => { patchUi({ page: "scenes", tab: 0, layer: 0 }); setState((s) => ({ ...s, sceneCursor: (cur + d + n) % n })); };
  return (
    <Panel id="scenes" title="Scenes">
      <div className="row keys">
        <Key name="Previous scene" value="Previous" legend="PREV" help="sceneNav" onPress={() => move(-1)} />
        <Key name="Next scene" value="Next" legend="NEXT" help="sceneNav" onPress={() => move(1)} />
        <Key name="Undo recall" value="Undone" legend="UNDO" on={undo} help="undo" onPress={undoRecall} />
        <Key name="Recall scene" value="Go" legend="GO" className="go" led="green" on={pending} help="go" onPress={() => recallScene(cur)} />
        <View page="scenes" what="scenes" />
      </div>
    </Panel>
  );
}
function AssignEnc({ id }: { id: string }) {
  const t = encTarget(id, useStore((s) => s));
  const v = useStore((s) => encTarget(id, s)?.value(s) ?? 0);
  if (!t) return <div className="assign-enc"><Knob name="Empty encoder" value={0} spec={SPEC.level} onChange={() => {}} disabled help="assign" size={36} /><div className="mini-lcd">—</div></div>;
  return <div className="assign-enc"><Knob name={t.short} value={v} spec={t.spec} onChange={t.set} help="assign" size={36} /><div className="mini-lcd">{t.short}<b>{t.spec.fmt(v)}</b></div></div>;
}
function AssignBtn({ id, n }: { id: string; n: number }) {
  const t = btnTarget(id);
  const on = useStore((s) => t?.on(s) ?? false);
  return <Key name={t?.short ?? "Empty"} value={t ? "Pressed" : ""} legend={<>{n} {t?.short ?? "—"}</>} on={on} disabled={!t} help="assign" onPress={() => t?.press()} />;
}
export function AssignSection() {
  const set = useStore((s) => s.ui.assignSet);
  const a = useStore((s) => s.assign[set]);
  return (
    <Panel id="assign" title="Assign">
      <div className="assign-encs">{a.enc.map((id, k) => <AssignEnc key={k} id={id} />)}</div>
      <div className="assign-btns">{a.btn.map((id, k) => <AssignBtn key={k} id={id} n={k + 5} />)}</div>
      <div className="row keys sets">
        {["A", "B", "C"].map((l, k) => <Key key={l} name={`Assign set ${l}`} value="Selected" legend={`SET ${l}`} led="red" on={set === k} help="assignSet" onPress={() => patchUi({ assignSet: k })} />)}
        <View page="setup" tab={2} what="assign" />
      </div>
    </Panel>
  );
}
export function MuteGroups() {
  const g = useStore((s) => s.mix.mgs);
  return (
    <Panel id="mutegrp" title="Mute Groups">
      <div className="mg-grid">{g.map((on, k) => <Key key={k} name={`Mute group ${k + 1}`} legend={String(k + 1)} led="red" on={on} help="muteGroup" onPress={() => toggleMg(k)} />)}</div>
    </Panel>
  );
}
export const clock = (samples: number) => { const s = samples / sampleRate(); return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`; };

/** The phone rest on the real desk. Here it holds the track player. */
export function PlayerRest() {
  const t = useStore((s) => s.transport);
  const time = useRef<HTMLElement>(null), bar = useRef<HTMLElement>(null);
  useFrame(() => {
    if (time.current) time.current.textContent = `${clock(meters.position)} / ${clock(meters.length)}`;
    if (bar.current) bar.current.style.width = `${meters.length ? (meters.position / meters.length) * 100 : 0}%`;
  });
  return (
    <Panel id="player" className="rest">
      <div className="phone" data-help="player">
        <span className="phone-title">Stage tracks</span>
        <b ref={time} className="phone-time">0:00 / 0:00</b>
        <button type="button" className="phone-seek" aria-label="Seek" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); seek(((e.clientX - r.left) / r.width) * meters.length); }}><i ref={bar} /></button>
        <div className="phone-keys">
          <button type="button" aria-label="Stop" onClick={stop}><svg viewBox="0 0 16 16"><path d="M3 3h10v10H3z" /></svg></button>
          <button type="button" className={t.playing ? "on" : ""} aria-label="Play" aria-pressed={t.playing} onClick={() => void play()}><svg viewBox="0 0 16 16"><path d="M4 2l10 6-10 6z" /></svg></button>
          <button type="button" className={t.loop ? "on" : ""} aria-label="Loop" aria-pressed={t.loop} onClick={() => patchTransport({ loop: !t.loop })}><svg viewBox="0 0 16 16"><path d="M3 9V5h8M9 2.5 11.5 5 9 7.500M13 7v4H5M7 13.500 4.500 11 7 8.500" fill="none" stroke="currentColor" strokeWidth="1.600" /></svg></button>
        </div>
        <button type="button" className="phone-more" onClick={() => goPage("usb")}>Tracks</button>
      </div>
    </Panel>
  );
}
