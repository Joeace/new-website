import { useRef, useState } from "react";
import { clearTrack, latencyMs, loadFiles, meters, play, record, sampleRate, stop } from "../audio/engine";
import { btnOptions, copyStrip, encOptions, pasteStrip } from "../model/catalog";
import { defaultAssign, initMix, makeStrip, PADS } from "../model/defaults";
import { FX, FX_TYPES, fxDefaults } from "../model/fx";
import { faderDb, fmtDb, fmtHz, fmtMs, fmtPan } from "../model/laws";
import { capture, PRESETS } from "../model/library";
import { muteReason, preampDb } from "../model/logic";
import { editDca, editFx, editStrip, patchMix, patchUi, recallScene, reveal, saveScene, say, select, setBank, setState, toggleLink, useStore } from "../model/store";
import { AUX, BUS, caps, FXR, LR, MTX, SRC_COUNT, STRIPS, stripTag, type Colour, type Mix, type SourceType, type State } from "../model/types";
import { download } from "../audio/wav";
import { BANDS, EQ_LABEL } from "../console/ChannelSection";
import { Bar, DynGraph, EqGraph, Spectrum } from "./graphs";
import { LISTEN, listenName, sourceName, TAP_LABEL, TAPS } from "./encoders";

const COLOURS: Colour[] = ["red", "green", "yellow", "blue", "magenta", "cyan", "white"];
const Btn = ({ on, onClick, children, disabled, title }: { on?: boolean; onClick: () => void; children: React.ReactNode; disabled?: boolean; title?: string }) => <button type="button" className={`lb${on ? " on" : ""}`} aria-pressed={on} onClick={onClick} disabled={disabled} title={title}>{children}</button>;
const Pick = ({ value, options, onChange, label }: { value: string | number; options: [string | number, string][]; onChange: (v: string) => void; label: string }) => <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>;
const useSel = () => { const i = useStore((s) => s.ui.selected); return { i, s: useStore((x) => x.mix.strips[i]), c: caps(i) }; };
const Na = ({ what }: { what: string }) => <p className="na">{what}</p>;

export function Home() {
  const { i, s, c } = useSel();
  const reason = useStore((x) => muteReason(x.mix, x.mix.strips[i]));
  const src = useStore((x) => x.sources);
  const Tile = ({ tab, title, on, children }: { tab: number; title: string; on?: boolean; children: React.ReactNode }) => <button type="button" className={`tile${on ? " on" : ""}`} onClick={() => patchUi({ tab, layer: 0 })}><b>{title}</b>{children}</button>;
  return (
    <div className="home">
      <Tile tab={1} title="Input">{c.preamp ? <><span>{sourceName(s.source, src)}</span><span>{fmtDb(s.gain)}</span></> : <span>Mix bus</span>}<Bar read={() => meters.get(i, "in")} /></Tile>
      <Tile tab={2} title="Gate" on={s.gateOn && c.gate}>{c.gate ? <DynGraph s={s} i={i} kind="gate" size={58} /> : <span>None</span>}</Tile>
      <Tile tab={4} title="EQ" on={s.eqOn}><EqGraph s={s} i={i} w={128} h={62} /></Tile>
      <Tile tab={3} title="Dynamics" on={s.compOn && c.dyn}>{c.dyn ? <DynGraph s={s} i={i} kind="comp" size={58} /> : <span>None</span>}</Tile>
      <Tile tab={6} title="Main" on={!reason}><span>{fmtDb(faderDb(s.fader))}</span><span>{c.pan ? fmtPan(s.pan) : "Mono"}</span><span className={reason ? "warn" : ""}>{reason ?? (c.toMains && !s.lr ? "Not in LR" : "On")}</span></Tile>
      <button type="button" className="tile sends-tile" onClick={() => patchUi({ tab: 5, layer: 0 })}><b>{i < BUS ? "Bus sends" : "Matrix sends"}</b><div className="send-bars">{s.sends.slice(0, c.sends).map((v, b) => <i key={b}><em style={{ height: `${v * 100}%` }} />{b + 1}</i>)}</div></button>
    </div>
  );
}
export function Config() {
  const { i, s, c } = useSel();
  const sources = useStore((x) => x.sources);
  const src = s.source >= 1 && s.source <= 32 ? sources[s.source - 1] : null;
  const dead = c.preamp && src?.type === "condenser" && !s.phantom;
  return (
    <div className="form">
      <label>Name <input value={s.name} maxLength={14} onChange={(e) => editStrip(i, { name: e.target.value })} /></label>
      <div className="swatches">{COLOURS.map((k) => <button type="button" key={k} aria-label={k} aria-pressed={s.colour === k} className={`sw ${k}${s.colour === k ? " on" : ""}`} onClick={() => editStrip(i, { colour: k }, false)} />)}</div>
      {c.preamp && <label>Source <Pick label="Source" value={s.source} options={Array.from({ length: SRC_COUNT }, (_, n): [number, string] => [n, sourceName(n, sources)])} onChange={(v) => editStrip(i, { source: +v })} /></label>}
      <div className="btns">
        {c.preamp && <Btn on={s.phantom} onClick={() => editStrip(i, { phantom: !s.phantom })}>48 V</Btn>}
        {c.preamp && <Btn on={s.phase} onClick={() => editStrip(i, { phase: !s.phase })}>Phase Ø</Btn>}
        {c.hpf && <Btn on={s.hpfOn} onClick={() => editStrip(i, { hpfOn: !s.hpfOn })}>Low cut</Btn>}
        {c.link && <Btn on={s.link} onClick={() => toggleLink(i)}>Link {stripTag(i & ~1).split(" ")[1]}+{stripTag(i | 1).split(" ")[1]}</Btn>}
      </div>
      {c.preamp && <p className={dead ? "warn" : ""}>{!src ? "Internal signal." : dead ? "This condenser microphone is silent: it needs 48 V." : src.loaded ? `${src.type[0].toUpperCase() + src.type.slice(1)} source. After the preamp it sits at ${fmtDb(preampDb(s, sources), 0)} relative to the recording.` : "Nothing plugged in. Drop an audio file on this strip."}</p>}
      {c.preamp && <div className="big-bar"><Bar read={() => meters.get(i, "in")} /><ol><li>-60</li><li>-40</li><li>-20</li><li>0</li></ol></div>}
    </div>
  );
}
export function GatePage() {
  const { i, s, c } = useSel();
  if (!c.gate) return <Na what="Only the 32 input channels have a gate. Select one." />;
  return <div className="dyn-page"><DynGraph s={s} i={i} kind="gate" size={150} /><div className="dyn-side"><Btn on={s.gateOn} onClick={() => editStrip(i, { gateOn: !s.gateOn })}>Gate {s.gateOn ? "on" : "off"}</Btn>
    <dl><dt>Input</dt><dd><Bar read={() => meters.get(i, "in")} /></dd><dt>Closed by</dt><dd><Bar className="gr" read={() => meters.get(i, "gate")} min={0} max={60} reverse /></dd></dl>
    <p>Below {fmtDb(s.gateThr)} the channel drops by {s.gateRange} dB. It stays open {fmtMs(s.gateHold)} after the last hit, then closes over {fmtMs(s.gateRel)}.</p></div></div>;
}
export function DynPage() {
  const { i, s, c } = useSel();
  if (!c.dyn) return <Na what="Aux inputs and effect returns have no compressor. Select a channel, bus, matrix or main." />;
  return <div className="dyn-page"><DynGraph s={s} i={i} kind="comp" size={150} /><div className="dyn-side"><Btn on={s.compOn} onClick={() => editStrip(i, { compOn: !s.compOn })}>Comp {s.compOn ? "on" : "off"}</Btn>
    <dl><dt>Input</dt><dd><Bar read={() => meters.get(i, "in")} /></dd><dt>Reduction</dt><dd><Bar className="gr" read={() => meters.get(i, "comp")} min={0} max={24} reverse /></dd><dt>Output</dt><dd><Bar read={() => meters.get(i, "pre")} /></dd></dl>
    <p>Every {s.compRatio} dB over {fmtDb(s.compThr)} comes out as 1 dB. Make-up adds {fmtDb(s.compMakeup)}.</p></div></div>;
}
export function EqPage() {
  const { i, s } = useSel();
  const b = useStore((x) => x.ui.band), e = s.eq[b];
  return <div className="eq-page"><EqGraph s={s} i={i} w={464} h={132} edit band={b} rta /><div className="btns"><Btn on={s.eqOn} onClick={() => editStrip(i, { eqOn: !s.eqOn })}>EQ {s.eqOn ? "on" : "off"}</Btn><span>{BANDS[b]} {EQ_LABEL[e.type]} {fmtHz(e.f)} {e.type.includes("cut") ? "" : fmtDb(e.g)}</span><Btn onClick={() => editStrip(i, { eq: s.eq.map((x) => ({ ...x, g: 0, type: x.type === "lcut" ? "lshv" : x.type === "hcut" ? "hshv" : x.type })) })}>Flat</Btn></div></div>;
}
export function SendsPage() {
  const { i, s, c } = useSel();
  const st = useStore((x) => x.mix.strips), layer = useStore((x) => x.ui.layer);
  if (!c.sends) return <Na what="Matrices are the end of the line: they have no sends." />;
  const base = i < BUS ? BUS : MTX;
  return <div className="sends-page">{s.sends.slice(0, c.sends).map((v, b) => (
    <div key={b} className={Math.floor(b / 6) === layer ? "cur" : ""}>
      <button type="button" className="send-name" title={`Select ${st[base + b].name}`} onClick={() => reveal(base + b)}>{b + 1} {st[base + b].name}</button>
      <span className="send-bar"><i style={{ width: `${v * 100}%` }} /></span><b>{fmtDb(faderDb(v), 0).replace(" dB", "")}</b>
      <button type="button" className={`tap ${s.taps[b]}`} title={TAP_LABEL[s.taps[b]]} onClick={() => editStrip(i, { taps: s.taps.map((t, n) => (n === b ? TAPS[(TAPS.indexOf(t) + 1) % 4] : t)) })}>{s.taps[b].toUpperCase()}</button>
    </div>))}</div>;
}
export function MainPage() {
  const { i, s, c } = useSel();
  const mix = useStore((x) => x.mix);
  const why = muteReason(mix, s);
  return <div className="form">
    <div className="btns">
      {c.toMains && <Btn on={s.lr} onClick={() => editStrip(i, { lr: !s.lr })}>Main LR</Btn>}
      {c.toMains && <Btn on={s.mono} onClick={() => editStrip(i, { mono: !s.mono })}>Mono M/C</Btn>}
      <Btn on={s.mute} onClick={() => editStrip(i, { mute: !s.mute })}>Mute</Btn>
      {i !== LR && <Btn on={s.solo} onClick={() => editStrip(i, { solo: !s.solo })}>Solo</Btn>}
    </div>
    {c.groups && <div className="btns wrap"><span>DCA</span>{mix.dcas.map((d, b) => <Btn key={b} title={d.name} on={(s.dca >> b & 1) === 1} onClick={() => editStrip(i, { dca: s.dca ^ (1 << b) })}>{b + 1}</Btn>)}</div>}
    {c.groups && <div className="btns wrap"><span>Mute grp</span>{mix.mgs.map((_, b) => <Btn key={b} on={(s.mg >> b & 1) === 1} onClick={() => editStrip(i, { mg: s.mg ^ (1 << b) })}>{b + 1}</Btn>)}</div>}
    <p className={why ? "warn" : ""}>{why ? `${why}.` : i === LR ? "The main stereo mix." : c.toMains ? (s.lr ? `In the main mix at ${fmtDb(faderDb(s.fader))}, ${fmtPan(s.pan)}.` : "Not assigned to the main mix.") : `Output at ${fmtDb(faderDb(s.fader))}.`}</p>
    <div className="big-bar"><Bar read={() => meters.get(i, "post")} /></div>
  </div>;
}

export function MeterPage() {
  const tab = useStore((s) => s.ui.tab), sel = useStore((s) => s.ui.selected);
  const st = useStore((s) => s.mix.strips);
  if (tab === 2) return <div className="rta"><Spectrum w={464} h={150} /><ol><li>20</li><li>63</li><li>200</li><li>630</li><li>2k</li><li>6.3k</li><li>20k</li></ol><p>Spectrum of {stripTag(sel)} {st[sel].name}, after EQ and dynamics.</p></div>;
  const list = tab === 0 ? Array.from({ length: BUS }, (_, i) => i) : Array.from({ length: STRIPS - BUS }, (_, i) => BUS + i);
  return <div className="meter-page">{list.map((i) => <button type="button" key={i} title={`${stripTag(i)} ${st[i].name}`} className={i === sel ? "on" : ""} onClick={() => reveal(i)}><Bar className="up" read={() => meters.get(i, i < AUX ? "in" : "post")} /><span>{i < AUX ? i + 1 : i < FXR ? "A" + (i - AUX + 1) : i < BUS ? "F" + (i - FXR + 1) : i < MTX ? i - BUS + 1 : i < LR ? "M" + (i - MTX + 1) : i === LR ? "LR" : "C"}</span></button>)}</div>;
}

export function RoutingPage() {
  const tab = useStore((s) => s.ui.tab), sel = useStore((s) => s.ui.selected);
  const mix = useStore((s) => s.mix), sources = useStore((s) => s.sources);
  if (tab === 0) return <div className="scroll"><table><thead><tr><th>Strip</th><th>Fed from</th><th>Plugged in</th><th>Power</th></tr></thead><tbody>
    {mix.strips.slice(0, FXR).map((s, i) => { const src = s.source >= 1 && s.source <= 32 ? sources[s.source - 1] : null; return <tr key={i} className={i === sel ? "on" : ""} onClick={() => select(i)}><td>{stripTag(i)} {s.name}</td><td><Pick label={`Source for ${s.name}`} value={s.source} options={Array.from({ length: SRC_COUNT }, (_, n): [number, string] => [n, sourceName(n, sources)])} onChange={(v) => editStrip(i, { source: +v })} /></td><td>{src ? src.type : "internal"}</td><td>{src?.type === "condenser" ? (s.phantom ? "48 V" : <span className="warn">needs 48 V</span>) : "—"}</td></tr>; })}
  </tbody></table></div>;
  if (tab === 1) return <SendsPage />;
  return <div className="form">{mix.fx.map((f, k) => <label key={k}>FX {k + 1} {FX[f.type].label}<Pick label={`FX ${k + 1} source`} value={f.source} options={mix.strips.slice(BUS, MTX).map((s, b): [number, string] => [b, `Bus ${b + 1} ${s.name}`])} onChange={(v) => editFx(k, { source: +v })} /></label>)}<p>Each effect listens to one bus. Its output comes back on the FX return strips.</p></div>;
}

export function SetupPage() {
  const s = useStore((x) => x), { tab, assignSet } = s.ui, m = s.monitor;
  if (tab === 0) return <div className="form">
    <label>Listen to <Pick label="Listen to" value={m.source} options={LISTEN.map((k): [number, string] => [k, listenName(s, k)])} onChange={(v) => setState((x) => ({ ...x, monitor: { ...x.monitor, source: +v } }))} /></label>
    <div className="btns"><span>Solo</span><Btn on={m.soloMode === "pfl"} onClick={() => setState((x) => ({ ...x, monitor: { ...x.monitor, soloMode: "pfl" } }))}>PFL, before fader</Btn><Btn on={m.soloMode === "afl"} onClick={() => setState((x) => ({ ...x, monitor: { ...x.monitor, soloMode: "afl" } }))}>AFL, after fader and pan</Btn></div>
    <p>Pick a bus here to hear what the performer in front of that wedge hears. Any active solo takes over until you clear it. None of this changes the main mix or the recording.</p>
  </div>;
  if (tab === 1) return <div className="form"><dl className="facts"><dt>Sample rate</dt><dd>{s.transport.ready ? `${sampleRate() / 1000} kHz` : "Starts with playback"}</dd><dt>Output latency</dt><dd>{s.transport.ready ? `${latencyMs().toFixed(0)} ms` : "—"}</dd><dt>Talk A</dt><dd>Your microphone to buses 1-12</dd><dt>Talk B</dt><dd>Your microphone to main LR</dd></dl><p>Use headphones with talkback, or your speakers will feed your microphone.</p></div>;
  const a = s.assign[assignSet];
  const put = (k: "enc" | "btn", n: number, v: string) => setState((x) => ({ ...x, assign: x.assign.map((t, q) => (q === assignSet ? { ...t, [k]: t[k].map((o, z) => (z === n ? v : o)) } : t)) }));
  return <div className="scroll assign-page"><div className="btns">{["A", "B", "C"].map((l, k) => <Btn key={l} on={k === assignSet} onClick={() => patchUi({ assignSet: k })}>Set {l}</Btn>)}<Btn onClick={() => setState((x) => ({ ...x, assign: defaultAssign() }))}>Defaults</Btn></div>
    {a.enc.map((id, n) => <label key={"e" + n}>Encoder {n + 1}<Pick label={`Encoder ${n + 1}`} value={id} options={encOptions(s)} onChange={(v) => put("enc", n, v)} /></label>)}
    {a.btn.map((id, n) => <label key={"b" + n}>Button {n + 5}<Pick label={`Button ${n + 5}`} value={id} options={btnOptions()} onChange={(v) => put("btn", n, v)} /></label>)}</div>;
}

export function LibraryPage() {
  const user = useStore((s) => s.presets), at = useStore((s) => s.ui.libIndex);
  const { i, s } = useSel();
  const all = [...PRESETS, ...user], cur = all[at] ?? all[0];
  const { gateOn, compOn, compThr, ...rest } = cur.patch;
  const apply = () => {
    const c = caps(i);
    editStrip(i, structuredClone({ ...rest, ...(c.gate ? { gateOn, hpfOn: rest.hpfOn } : { hpfOn: false }), ...(c.dyn ? { compOn, compThr: compThr ?? s.compThr } : {}) }));
    say(`${cur.name} loaded on ${s.name}.`);
  };
  return <div className="split"><ul className="list">{all.map((p, k) => <li key={k}><button type="button" className={k === at ? "on" : ""} onClick={() => patchUi({ libIndex: k })}>{p.name}{k >= PRESETS.length && <em>yours</em>}</button></li>)}</ul>
    <div className="form"><p>To {stripTag(i)} <b>{s.name}</b></p><Btn onClick={apply}>Load preset</Btn><Btn onClick={() => { setState((x) => ({ ...x, presets: [...x.presets, { name: `${s.name} preset`, patch: structuredClone(capture(s)) }], ui: { ...x.ui, libIndex: all.length } })); say("Saved this channel's processing as a preset."); }}>Save this channel</Btn>{at >= PRESETS.length && <Btn onClick={() => setState((x) => ({ ...x, presets: x.presets.filter((_, k) => k !== at - PRESETS.length), ui: { ...x.ui, libIndex: 0 } }))}>Delete preset</Btn>}<p className="dim">Processing only. Gain, fader and sends stay as they are.</p></div></div>;
}

export function EffectsPage() {
  const k = useStore((s) => s.ui.tab), f = useStore((s) => s.mix.fx[k]), strips = useStore((s) => s.mix.strips);
  const r = FXR + k * 2;
  return <div className="fx-page"><div className="fx-rack">{strips.slice(FXR, BUS).map((_, n) => n % 2 ? null : <Btn key={n} on={n / 2 === k} onClick={() => patchUi({ tab: n / 2, layer: 0 })}>FX {n / 2 + 1}</Btn>)}</div>
    <div className="fx-unit"><label><Pick label="Effect type" value={f.type} options={FX_TYPES.map((t): [string, string] => [t, FX[t].label])} onChange={(v) => editFx(k, { type: v as State["mix"]["fx"][0]["type"], p: fxDefaults(v as State["mix"]["fx"][0]["type"]) })} /></label><p>{FX[f.type].about}</p>
      <div className="fx-io"><span>In: bus {f.source + 1} {strips[BUS + f.source].name}</span><Bar read={() => meters.get(BUS + f.source, "post")} /><span>Return {fmtDb(faderDb(strips[r].fader))}{strips[r].mute ? ", muted" : ""}</span><Bar read={() => Math.max(meters.get(r, "post"), meters.get(r + 1, "post"))} /></div>
      <div className="btns"><Btn onClick={() => reveal(BUS + f.source)}>Go to send bus</Btn><Btn onClick={() => reveal(r)}>Go to return</Btn></div></div></div>;
}

export function GroupsPage() {
  const t = useStore((s) => s.ui.groupTarget), mix = useStore((s) => s.mix);
  const isDca = t < 8, bit = 1 << (isDca ? t : t - 8), key = isDca ? "dca" : "mg";
  return <div className="groups-page">
    <div className="btns wrap"><span>DCA</span>{mix.dcas.map((d, k) => <Btn key={k} title={d.name} on={t === k} onClick={() => patchUi({ groupTarget: k })}>{k + 1}</Btn>)}<span>Mute</span>{mix.mgs.map((_, k) => <Btn key={k} on={t === k + 8} onClick={() => patchUi({ groupTarget: k + 8 })}>{k + 1}</Btn>)}</div>
    <div className="btns">{isDca ? <label>Name <input value={mix.dcas[t].name} maxLength={12} onChange={(e) => editDca(t, { name: e.target.value })} /></label> : <span>Mute group {t - 7} {mix.mgs[t - 8] ? "is active" : "is off"}</span>}<span className="dim">Tap the members</span></div>
    <div className="member-grid">{mix.strips.slice(0, MTX).map((s, i) => <button type="button" key={i} title={`${stripTag(i)} ${s.name}`} aria-pressed={(s[key] & bit) !== 0} className={(s[key] & bit) !== 0 ? "on" : ""} onClick={() => editStrip(i, { [key]: s[key] ^ bit })}>{i < AUX ? i + 1 : i < FXR ? "A" + (i - AUX + 1) : i < BUS ? "F" + (i - FXR + 1) : "B" + (i - BUS + 1)}</button>)}</div></div>;
}

export function ScenesPage() {
  const scenes = useStore((s) => s.scenes), cur = useStore((s) => s.sceneCursor), act = useStore((s) => s.sceneActive);
  const [name, setName] = useState("");
  const sc = scenes[cur];
  const file = useRef<HTMLInputElement>(null);
  const load = async (f?: File) => {
    if (!f) return;
    try {
      const d = JSON.parse(await f.text()) as { name: string; mix: Mix };
      const tmpl = initMix();
      if (d.mix?.strips?.length !== STRIPS || d.mix.dcas?.length !== 8 || d.mix.mgs?.length !== 6 || d.mix.fx?.length !== 4) throw new Error("shape");
      // Fill anything missing from defaults and drop unknown keys, so an edited file cannot break the desk.
      const strips = tmpl.strips.map((t, i) => Object.fromEntries(Object.entries(t).map(([k, v]) => { const x = (d.mix.strips[i] as unknown as Record<string, unknown>)[k]; return [k, typeof x === typeof v && (typeof x !== "number" || Number.isFinite(x)) && (!Array.isArray(v) || (Array.isArray(x) && x.length === v.length)) ? x : v]; })) as unknown as Mix["strips"][0]);
      const fx = d.mix.fx.map((x, i) => (FX[x.type] && x.p?.length === 6 && x.p.every(Number.isFinite) && x.source >= 0 && x.source < 16 ? x : tmpl.fx[i]));
      setState((s) => ({ ...s, scenes: [...s.scenes, { name: String(d.name || f.name).slice(0, 24), mix: { ...tmpl, strips, dcas: tmpl.dcas.map((t, i) => ({ ...t, ...d.mix.dcas[i] })), mgs: d.mix.mgs.map(Boolean), fx } }], sceneCursor: s.scenes.length }));
      say("Scene imported. Press GO to recall it.");
    } catch { say("That file is not a scene from this mixer."); }
  };
  return <div className="split"><ul className="list">{scenes.map((s, k) => <li key={k}><button type="button" className={k === cur ? "on" : ""} onClick={() => setState((x) => ({ ...x, sceneCursor: k }))} onDoubleClick={() => recallScene(k)}>{String(k + 1).padStart(2, "0")} {s.name}{k === act && <em>current</em>}</button></li>)}</ul>
    <div className="form"><Btn onClick={() => recallScene(cur)}>Go: {sc.name}</Btn>
      <form onSubmit={(e) => { e.preventDefault(); saveScene(name.trim() || `Scene ${scenes.length + 1}`); setName(""); }}><input aria-label="New scene name" placeholder={`Scene ${scenes.length + 1}`} value={name} maxLength={24} onChange={(e) => setName(e.target.value)} /><button className="lb">Save new</button></form>
      <div className="btns wrap">{!sc.factory && <Btn onClick={() => saveScene(sc.name, cur)}>Overwrite</Btn>}{!sc.factory && <Btn onClick={() => setState((s) => ({ ...s, scenes: s.scenes.filter((_, k) => k !== cur), sceneCursor: 0, sceneActive: s.sceneActive === cur ? -1 : s.sceneActive > cur ? s.sceneActive - 1 : s.sceneActive }))}>Delete</Btn>}<Btn onClick={() => download(new Blob([JSON.stringify({ name: sc.name, mix: sc.mix })], { type: "application/json" }), `${sc.name}.x32scene.json`)}>Export</Btn><Btn onClick={() => file.current?.click()}>Import</Btn></div>
      <input ref={file} type="file" accept=".json" hidden onChange={(e) => { void load(e.target.files?.[0]); e.target.value = ""; }} />
    </div></div>;
}

const TYPES: SourceType[] = ["dynamic", "condenser", "line"];
export function UsbPage() {
  const s = useStore((x) => x.sources), t = useStore((x) => x.transport), demo = useStore((x) => x.demo), mine = useStore((x) => x.other.sources.some((q) => q.loaded));
  const file = useRef<HTMLInputElement>(null), slot = useRef<number | undefined>(undefined);
  const open = (i?: number) => { slot.current = i; file.current?.click(); };
  const setType = (i: number) => setState((x) => ({ ...x, sources: x.sources.map((q, k) => { if (k !== i) return q; const type = TYPES[(TYPES.indexOf(q.type) + 1) % 3]; return { ...q, type, pad: PADS[type] }; }) }));
  return <div className="usb-page"><div className="btns wrap"><Btn on={t.playing} onClick={() => void play()}>Play</Btn><Btn onClick={stop}>Stop</Btn><Btn on={t.recording} onClick={() => void record(!t.recording)}>{t.recording ? "Stop and save" : "Record LR"}</Btn><Btn onClick={() => open()}>Load files</Btn>{!demo && <Btn onClick={() => setBank(true)}>Demo band</Btn>}{demo && mine && <Btn onClick={() => setBank(false)}>My tracks</Btn>}</div>
    <div className="scroll"><table><tbody>{s.map((q, i) => <tr key={i}><td>{i + 1}</td><td>{q.label}</td><td>{q.loaded ? <button type="button" className="tap" title="Change what kind of source this simulates" onClick={() => setType(i)}>{q.type}</button> : ""}</td><td><button type="button" className="tap" onClick={() => open(i)}>{q.loaded ? "Replace" : "Load"}</button>{q.loaded && !demo && <button type="button" className="tap" onClick={() => clearTrack(i)}>Remove</button>}</td></tr>)}</tbody></table></div>
    <input ref={file} type="file" accept="audio/*,.wav,.mp3,.m4a,.ogg,.flac,.aiff" multiple hidden onChange={(e) => { void loadFiles([...(e.target.files ?? [])], slot.current); e.target.value = ""; }} /></div>;
}

export function UtilityPage() {
  const { i, s } = useSel(), clip = useStore((x) => x.clipboard);
  return <div className="form"><p>Selected: {stripTag(i)} <b>{s.name}</b></p>
    <div className="btns wrap"><Btn onClick={copyStrip}>Copy processing</Btn><Btn disabled={!clip} onClick={pasteStrip}>{clip ? `Paste from ${clip.name}` : "Paste"}</Btn><Btn onClick={() => { const d = makeStrip(i); editStrip(i, { ...d, name: s.name, colour: s.colour, source: s.source, link: s.link, pan: s.link ? s.pan : d.pan }); say(`${s.name} reset.`); }}>Reset strip</Btn></div>
    <div className="btns wrap"><Btn onClick={() => patchMix((m) => ({ ...m, strips: m.strips.map((x, k) => (k < BUS ? { ...x, fader: 0 } : x)) }))}>All input faders down</Btn><Btn onClick={() => patchMix((m) => ({ ...m, strips: m.strips.map((x) => (x.mute ? { ...x, mute: false } : x)), dcas: m.dcas.map((d) => ({ ...d, mute: false })), mgs: m.mgs.map(() => false) }))}>Unmute everything</Btn></div>
    <p className="dim">Paste keeps the target's name, gain, fader and sends.</p></div>;
}
