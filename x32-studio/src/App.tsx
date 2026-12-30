import { useEffect, useRef, useState } from "react";
import { loadFiles, play, record, stop, togglePlay } from "./audio/engine";
import { BASE_H, BASE_W, Console } from "./console/Console";
import { useStore } from "./model/store";
import { Coach } from "./training/Coach";
import { TrainingHome } from "./training/TrainingHome";
import { end, useSession } from "./training/session";
import { HELP } from "./ui/help";
import { KnobDefs } from "./ui/Knob";
import { useReadout } from "./ui/readout";

const ZOOMS = [0.5, 0.65, 0.8, 1, 1.25, 1.5, 2];

function Explainer() {
  const [h, setH] = useState<{ key: string; x: number; y: number } | null>(null);
  useEffect(() => {
    const over = (e: Event) => {
      const el = (e.target as Element).closest?.<HTMLElement>("[data-help]");
      if (!el || !HELP[el.dataset.help!]) { setH(null); return; }
      const r = el.getBoundingClientRect();
      setH({ key: el.dataset.help!, x: r.left + r.width / 2, y: r.bottom > window.innerHeight - 150 ? r.top - 8 : r.bottom + 8 });
    };
    window.addEventListener("pointerover", over); window.addEventListener("focusin", over);
    return () => { window.removeEventListener("pointerover", over); window.removeEventListener("focusin", over); };
  }, []);
  if (!h) return null;
  const [t, d] = HELP[h.key], up = h.y > window.innerHeight - 150;
  return <div className={`explain${up ? " up" : ""}`} role="tooltip" style={{ left: Math.min(window.innerWidth - 150, Math.max(150, h.x)), top: h.y }}><b>{t}</b><p>{d}</p></div>;
}

export function App() {
  const [view, setView] = useState<"console" | "training">("console");
  const [zoom, setZoom] = useState<number | "fit">("fit");
  const [fit, setFit] = useState(0.7);
  const [explain, setExplain] = useState(false);
  const [over, setOver] = useState(false);
  const stage = useRef<HTMLDivElement>(null), file = useRef<HTMLInputElement>(null);
  const t = useStore((s) => s.transport), message = useStore((s) => s.ui.message), read = useReadout();
  const { task } = useSession();

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    // Below this size the desk is unreadable, so small screens scroll instead of shrinking further.
    const o = new ResizeObserver(() => setFit(Math.max(0.5, (el.clientWidth - 24) / BASE_W)));
    o.observe(el);
    return () => o.disconnect();
  }, [view]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.code === "Space" && !(e.target as Element).closest("input,select,textarea,button")) { e.preventDefault(); togglePlay(); } };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  const scale = zoom === "fit" ? fit : zoom;
  const step = (d: number) => setZoom(d > 0 ? ZOOMS.find((z) => z > scale + 0.01) ?? 2 : [...ZOOMS].reverse().find((z) => z < scale - 0.01) ?? 0.5);
  return (
    <div className={`app${explain ? " explaining" : ""}`} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={(e) => { if (!e.relatedTarget) setOver(false); }} onDropCapture={() => setOver(false)} onDrop={(e) => { e.preventDefault(); if (!task) void loadFiles([...e.dataTransfer.files]); }}>
      <KnobDefs />
      <header className="topbar">
        <div className="title"><b>X32</b> Mastery Studio</div>
        <nav className="seg"><button type="button" aria-pressed={view === "console"} onClick={() => setView("console")}>Console</button><button type="button" aria-pressed={view === "training"} onClick={() => setView("training")}>Training</button></nav>
        <div className="transport">
          <button type="button" className="btn icon" aria-label="Stop" title="Stop. Press twice to return to the start" onClick={stop}><svg viewBox="0 0 16 16"><path d="M3 3h10v10H3z" /></svg></button>
          <button type="button" className={`btn icon play${t.playing ? " on" : ""}`} aria-label="Play" aria-pressed={t.playing} title="Play (space bar)" onClick={() => void play()}><svg viewBox="0 0 16 16"><path d="M4 2l10 6-10 6z" /></svg></button>
          <button type="button" className={`btn icon rec${t.recording ? " on" : ""}`} aria-label="Record main mix" aria-pressed={t.recording} title="Record the main mix to a WAV file" onClick={() => void record(!t.recording)}><svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="5.5" /></svg></button>
          <button type="button" className="btn" disabled={!!task} title={task ? "Exit training to load your own files" : ""} onClick={() => file.current?.click()}>Load audio</button>
          <input ref={file} type="file" accept="audio/*,.wav,.mp3,.m4a,.ogg,.flac,.aiff" multiple hidden onChange={(e) => { void loadFiles([...(e.target.files ?? [])]); e.target.value = ""; }} />
        </div>
        <output className="readout">{t.busy || message ? <span>{t.busy || message}</span> : read.label ? <><span>{read.label}</span><b>{read.value}</b></> : <span>{t.playing ? "Drag any knob or fader" : "Press play to hear the demo band"}</span>}</output>
        <button type="button" className="btn" aria-pressed={explain} onClick={() => setExplain(!explain)}>Explain</button>
        <div className="zoom"><button type="button" className="btn icon" aria-label="Zoom out" onClick={() => step(-1)}>−</button><button type="button" className="btn" title="Fit the desk to the window" aria-pressed={zoom === "fit"} onClick={() => setZoom("fit")}>{Math.round(scale * 100)}%</button><button type="button" className="btn icon" aria-label="Zoom in" onClick={() => step(1)}>+</button></div>
      </header>
      {view === "training"
        ? <main className="page">{task && <p className="suggest">“{task.v.title}” is still open on the console. <button type="button" className="link" onClick={() => setView("console")}>Go back to it</button> <button type="button" className="link" onClick={end}>End it</button></p>}<TrainingHome toConsole={() => setView("console")} /></main>
        : <main className="work"><div className="stage" ref={stage}><div className="sizer" style={{ width: BASE_W * scale, height: BASE_H * scale }}><div style={{ transform: `scale(${scale})`, transformOrigin: "0 0", width: BASE_W }}><Console /></div></div></div><Coach /></main>}
      {explain && view === "console" && <Explainer />}
      {over && !task && <div className="dropping">Drop on a strip to replace that input, or anywhere else to start your own session</div>}
    </div>
  );
}
