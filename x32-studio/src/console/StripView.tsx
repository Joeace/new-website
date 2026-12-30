import { memo } from "react";
import { loadFiles, meters } from "../audio/engine";
import { muteReason } from "../model/logic";
import { BUS, FXR, LR, stripTag } from "../model/types";
import { clearSolo, editDca, editSend, editStrip, getState, goPage, label, patchUi, select, useStore } from "../model/store";
import { Fader } from "../ui/Fader";
import { Key } from "../ui/Key";
import { LADDER_MAIN, Lamp, LedMeter } from "../ui/LedMeter";

function Scribble({ tag, name, colour, note, onClick }: { tag: string; name: string; colour: string; note: string; onClick: () => void }) {
  return <button type="button" className={`scribble ${colour}`} data-help="scribble" onClick={onClick} title={name}><span>{tag}</span><b>{name}</b><em>{note}</em></button>;
}

/** The main strip has no solo of its own: that key clears every solo on the desk. */
function ClearSolo() {
  const solo = useStore((s) => s.mix.strips.some((x) => x.solo) || s.mix.dcas.some((x) => x.solo));
  return <Key name="Clear solo" value="All solos off" led="amber" on={solo} blink={solo} legend="CLR SOLO" help="clearSolo" onPress={clearSolo} />;
}

/** Sends on fader: which send, if any, this strip's fader is currently controlling. */
function sofTarget(i: number, sel: number, sof: boolean): { from: number; bus: number } | null {
  if (!sof) return null;
  const isBus = (k: number) => k >= BUS && k < BUS + 16;
  if (isBus(sel) && i < BUS) return { from: i, bus: sel - BUS };
  if (sel < BUS && isBus(i)) return { from: sel, bus: i - BUS };
  return null;
}

export const StripView = memo(function StripView({ i, main }: { i: number; main?: boolean }) {
  const s = useStore((st) => st.mix.strips[i]);
  const selected = useStore((st) => st.ui.selected === i);
  const silent = useStore((st) => muteReason(st.mix, st.mix.strips[i]));
  const target = useStore((st) => { const t = sofTarget(i, st.ui.selected, st.ui.sof); return t ? t.from * 16 + t.bus : -1; });
  const sendLevel = useStore((st) => (target < 0 ? 0 : st.mix.strips[target >> 4].sends[target & 15]));
  const n = label(i);
  const drop = i < 32 ? {
    onDragOver: (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); },
    onDrop: (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); void loadFiles([...e.dataTransfer.files], i); },
  } : {};
  const stereo = i === LR;
  const note = target >= 0 ? "SEND" : silent && !s.mute ? silent.replace("Muted by ", "") : s.link ? "LINK" : "";
  return (
    <div className={`strip${selected ? " sel" : ""}${main ? " main" : ""}`} {...drop}>
      <Key name={`Select ${n}`} value="Selected" led="green" on={selected} legend="SELECT" help="select" onPress={() => select(i)} />
      <div className="strip-meter">
        {i >= FXR && i < BUS ? null : <Lamp colour="#ffb52e" test={() => meters.get(i, "comp") > 0.5} />}
        <div className="ladders">
          {stereo
            ? <><LedMeter w={6} h={46} gap={1} ladder={LADDER_MAIN.filter((_, k) => k % 2 === 0)} label="LR left" read={() => meters.lr(0)} /><LedMeter w={6} h={46} gap={1} ladder={LADDER_MAIN.filter((_, k) => k % 2 === 0)} label="LR right" read={() => meters.lr(1)} /></>
            : <LedMeter label={`${n} level`} read={() => meters.get(i, i < FXR ? "in" : "post")} h={46} />}
        </div>
        {i < 32 ? <Lamp colour="#45f08c" test={() => getState().mix.strips[i].gateOn && meters.get(i, "gate") < 3 && meters.get(i, "in") > -60} /> : null}
      </div>
      {main ? <ClearSolo /> : <Key name={`Solo ${n}`} led="amber" on={s.solo} legend="SOLO" help="solo" onPress={() => editStrip(i, { solo: !s.solo })} />}
      <Scribble tag={stripTag(i).replace("Main ", "")} name={s.name} colour={s.colour} note={note} onClick={() => { select(i); goPage("home", 1); }} />
      <Key name={`Mute ${n}`} led="red" on={!!silent} blink={!!silent && !s.mute} legend="MUTE" help="mute" onPress={() => editStrip(i, { mute: !s.mute })} />
      {target >= 0
        ? <Fader sof help="sof" name={`${label(target >> 4)} to ${label(BUS + (target & 15))}`} value={sendLevel} onChange={(v) => editSend(target >> 4, target & 15, v)} />
        : <Fader name={`${n} fader`} value={s.fader} onChange={(fader) => editStrip(i, { fader })} />}
    </div>
  );
});

export const DcaView = memo(function DcaView({ b }: { b: number }) {
  const d = useStore((s) => s.mix.dcas[b]);
  const on = useStore((s) => s.ui.page === "groups" && s.ui.groupTarget === b);
  const n = `DCA ${b + 1} ${d.name}`;
  return (
    <div className={`strip${on ? " sel" : ""}`}>
      <Key name={`Select ${n}`} value="Assign on LCD" led="green" on={on} legend="SELECT" help="dcaSelect" onPress={() => { patchUi({ groupTarget: b }); goPage("groups"); }} />
      <div className="strip-meter dca"><div className="ladders"><LedMeter label={`${n} members`} h={46} read={() => { let m = -Infinity; getState().mix.strips.forEach((s, i) => { if (s.dca & (1 << b)) m = Math.max(m, meters.get(i, "post")); }); return m; }} /></div></div>
      <Key name={`Solo ${n}`} led="amber" on={d.solo} legend="SOLO" help="solo" onPress={() => editDca(b, { solo: !d.solo })} />
      <Scribble tag={`DCA ${b + 1}`} name={d.name} colour={d.colour} note="" onClick={() => { patchUi({ groupTarget: b }); goPage("groups"); }} />
      <Key name={`Mute ${n}`} led="red" on={d.mute} legend="MUTE" help="dcaMute" onPress={() => editDca(b, { mute: !d.mute })} />
      <Fader help="dca" name={`${n} fader`} value={d.fader} onChange={(fader) => editDca(b, { fader })} />
    </div>
  );
});
