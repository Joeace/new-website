import { useEffect, useRef, useState } from "react";
import { setState } from "../model/store";
import { dbFader } from "../model/laws";
import { initMix } from "../model/defaults";
import { SRC_NOISE } from "../model/types";
import { LESSONS } from "./lessons";
import { EXERCISES, SIMS } from "./exercises";
import { keepBest, saveProgress, useProgress } from "./progress";
import { applySetup, begin, context, end, highlight, useCheck, useSession, type Task } from "./session";
import { Quiz } from "./Quiz";
import type { Exercise, Lesson, Setup, Sim } from "./types";

const Tick = () => <svg className="tick" viewBox="0 0 16 16" aria-hidden><path d="M3 8.500l3.500 3.500L13 4.500" fill="none" stroke="currentColor" strokeWidth="2.200" /></svg>;

function LessonCoach({ v }: { v: Lesson }) {
  const saved = useProgress().lessons[v.id];
  const [at, setAt] = useState(saved && saved.at < v.steps.length ? saved.at : 0);
  const step = v.steps[at];
  const done = useCheck(`${v.id}:${at}`, step?.check);
  useEffect(() => { highlight(step?.see ?? null); return () => highlight(null); }, [step]);
  const go = (n: number) => { setAt(n); saveProgress((p) => ({ lessons: { ...p.lessons, [v.id]: { at: Math.max(n, p.lessons[v.id]?.at ?? 0), quiz: p.lessons[v.id]?.quiz ?? 0 } } })); };
  const next = LESSONS[LESSONS.indexOf(v) + 1];
  if (!step) return (
    <Quiz questions={v.quiz} onDone={(pct) => saveProgress((p) => ({ lessons: { ...p.lessons, [v.id]: { at: v.steps.length + 1, quiz: Math.max(pct, p.lessons[v.id]?.quiz ?? 0) } } }))}
      done={(pct, retry) => <div className="result"><h3>{pct === 100 ? "Lesson complete" : "Lesson complete, with a gap"}</h3><p>{pct === 100 ? v.goal : "You missed a question. Its explanation is worth a second look."}</p>
        {pct < 100 && <button type="button" className="btn" onClick={retry}>Try the questions again</button>}
        {next && <button type="button" className="btn primary" onClick={() => begin({ kind: "lesson", v: next })}>Next: {next.title}</button>}<button type="button" className="btn" onClick={end}>Finish</button></div>} />
  );
  return (
    <div className="step">
      <ol className="dots" aria-label={`Step ${at + 1} of ${v.steps.length}`}>{v.steps.map((_, k) => <li key={k} className={k < at ? "past" : k === at ? "now" : ""} />)}</ol>
      <h3>{step.title}</h3>
      <p>{step.text}</p>
      {step.doing && <p className={`doing${done ? " done" : ""}`} aria-live="polite">{done ? <Tick /> : <i />}<span>{step.doing}</span></p>}
      <div className="coach-btns">
        {at > 0 && <button type="button" className="btn" onClick={() => setAt(at - 1)}>Back</button>}
        <button type="button" className={`btn${!step.check || done ? " primary" : ""}`} onClick={() => go(at + 1)}>{!step.check || done ? (at + 1 === v.steps.length ? "Quick questions" : "Next") : "Skip this step"}</button>
      </div>
    </div>
  );
}

function ExerciseCoach({ v }: { v: Exercise }) {
  const best = useProgress().best[v.id];
  const [hints, setHints] = useState(0), [answer, setAnswer] = useState(false);
  const [res, setRes] = useState<{ total: number; goals: number[] } | null>(null);
  useEffect(() => { highlight(v.see ?? null); const t = setTimeout(() => highlight(null), 4000); return () => { clearTimeout(t); highlight(null); }; }, [v]);
  const check = () => {
    const c = context(), goals = v.goals.map((g) => Math.max(0, Math.min(1, g.score(c))));
    const raw = (goals.reduce((a, b) => a + b, 0) / goals.length) * 100;
    // Seeing the answer caps the saved score; each hint costs a little.
    const total = Math.round(Math.min(raw * (1 - hints * 0.05), answer ? 60 : 100));
    setRes({ total, goals }); keepBest(v.id, total);
  };
  return (
    <div className="step">
      <p>{v.brief}</p>
      {res && <div className="score" aria-live="polite"><div className="score-head"><b>{res.total}</b><span>out of 100{res.total >= 85 ? ". Show-ready." : res.total >= 60 ? ". Close. See below." : ". Keep going."}</span></div>
        <ul>{v.goals.map((g, k) => <li key={k} className={res.goals[k] > 0.9 ? "ok" : res.goals[k] > 0.45 ? "part" : "no"}><span>{g.label}</span><b>{Math.round(res.goals[k] * 100)}%</b>{res.goals[k] <= 0.9 && <em>{g.tip}</em>}</li>)}</ul></div>}
      <div className="coach-btns"><button type="button" className="btn primary" onClick={check}>{res ? "Check again" : "Check my work"}</button><button type="button" className="btn" onClick={() => { applySetup(v.setup()); setRes(null); setHints(0); setAnswer(false); }}>Start over</button></div>
      <div className="hints">{v.hints.slice(0, hints).map((h) => <p key={h}>{h}</p>)}{answer && <p><b>Answer:</b> {v.answer}</p>}
        {hints < v.hints.length ? <button type="button" className="link" onClick={() => setHints(hints + 1)}>Show a hint (costs 5%)</button> : !answer && <button type="button" className="link" onClick={() => setAnswer(true)}>Show the answer (caps the score at 60)</button>}</div>
      {best !== undefined && <p className="best">Best so far: {best}</p>}
    </div>
  );
}

function SimCoach({ v }: { v: Sim }) {
  const [at, setAt] = useState(-1);
  const [log, setLog] = useState<{ ok: boolean; secs: number }[]>([]);
  const [left, setLeft] = useState(0);
  const [phase, setPhase] = useState<"ready" | "live" | "after">("ready");
  const t0 = useRef(0), pass = useRef(0);
  const cue = v.cues[at];
  const start = (n: number) => {
    const c = v.cues[n];
    if (n === 0) applySetup(v.setup());
    if (c.setup) setState((s) => ({ ...s, ...c.setup!(s) }));
    t0.current = performance.now(); pass.current = 0;
    setAt(n); setLeft(c.limit); setPhase("live");
  };
  useEffect(() => {
    if (phase !== "live" || !cue) return;
    const t = setInterval(() => {
      const secs = (performance.now() - t0.current) / 1000;
      pass.current = cue.check(context()) ? pass.current + 1 : 0;
      const ok = pass.current >= 3;
      if (ok || secs >= cue.limit) {
        setLog((l) => [...l, { ok, secs }]);
        setPhase("after");
      } else setLeft(Math.ceil(cue.limit - secs));
    }, 200);
    return () => clearInterval(t);
  }, [phase, cue]);
  const points = log.map((l, k) => (l.ok ? 60 + 40 * Math.max(0, 1 - Math.max(0, l.secs - v.cues[k].limit * 0.3) / (v.cues[k].limit * 0.7)) : 0));
  const total = Math.round(points.reduce((a, b) => a + b, 0) / v.cues.length);
  const over = phase === "after" && at === v.cues.length - 1;
  useEffect(() => { if (over) keepBest(v.id, total); }, [over, total, v.id]);
  if (phase === "ready") return <div className="step"><p>{v.brief}</p><p className="count">{v.cues.length} cues, about {Math.round(v.cues.reduce((a, c) => a + c.limit, 0) / 60)} minutes</p><button type="button" className="btn primary" onClick={() => start(0)}>Doors open</button></div>;
  const last = log[log.length - 1];
  return (
    <div className="step sim" aria-live="polite">
      <ol className="dots">{v.cues.map((_, k) => <li key={k} className={log[k] ? (log[k].ok ? "past" : "miss") : k === at ? "now" : ""} />)}</ol>
      <p className="who">{cue.who}</p>
      <h3>{cue.cue}</h3>
      {phase === "live" ? <div className="timer"><i style={{ width: `${(left / cue.limit) * 100}%` }} /><b>{left} s</b></div>
        : <><p className={`doing${last.ok ? " done" : " missed"}`}>{last.ok ? <Tick /> : <i />}<span>{last.ok ? `${cue.good} ${last.secs.toFixed(0)} seconds.` : `Too late. ${cue.fix}`}</span></p>
          {over ? <div className="result"><h3>Show over: {total} out of 100</h3><p>{log.filter((l) => l.ok).length} of {v.cues.length} cues handled.{log.some((l) => !l.ok) ? " Replay it and use the fixes above." : ""}</p><button type="button" className="btn primary" onClick={() => { setLog([]); start(0); }}>Run it again</button><button type="button" className="btn" onClick={end}>Load out</button></div>
            : <button type="button" className="btn primary" onClick={() => start(at + 1)}>Next cue</button>}</>}
    </div>
  );
}

const EAR = [63, 125, 250, 500, 1000, 2000, 4000, 8000, 12500];
const ROUNDS = 8;
export const earSetup = (): Setup => { const mix = initMix(); Object.assign(mix.strips[0], { name: "Pink noise", source: SRC_NOISE, gain: 6, fader: dbFader(-3) }); return { mix, play: true }; };
function EarCoach() {
  const p = useProgress().ear;
  const [easy, setEasy] = useState(true);
  const bands = easy ? [125, 500, 2000, 8000] : EAR;
  const [f, setF] = useState(0), [pick, setPick] = useState(0), [on, setOn] = useState(true), [round, setRound] = useState(0), [right, setRight] = useState(0);
  const put = (hz: number, active: boolean) => setState((s) => ({ ...s, faults: hz && active ? [{ strip: 0, kind: "resonance", f: hz, g: easy ? 12 : 9, q: 1.4 }] : [] }));
  const next = () => { let n = f; while (n === f) n = bands[Math.floor(Math.random() * bands.length)]; setF(n); setPick(0); setOn(true); put(n, true); setRound(round >= ROUNDS ? 1 : round + 1); if (round >= ROUNDS) setRight(0); };
  const choose = (b: number) => { const ok = b === f; setPick(b); const r = right + (ok ? 1 : 0); setRight(r); saveProgress((q) => ({ ear: { right: q.ear.right + (ok ? 1 : 0), total: q.ear.total + 1, best: round === ROUNDS && !easy ? Math.max(q.ear.best, r) : q.ear.best } })); };
  const fmt = (x: number) => (x >= 1000 ? `${x / 1000} kHz` : `${x} Hz`);
  return (
    <div className="step">
      <p>Pink noise is playing. One area of it has been boosted. Compare it with the flat noise, then name the frequency. Keep your volume modest.</p>
      <div className="seg"><button type="button" aria-pressed={easy} onClick={() => { setEasy(true); setF(0); setRound(0); setRight(0); put(0, false); }}>4 bands</button><button type="button" aria-pressed={!easy} onClick={() => { setEasy(false); setF(0); setRound(0); setRight(0); put(0, false); }}>9 bands</button></div>
      {!f ? <button type="button" className="btn primary" onClick={next}>Start {ROUNDS} rounds</button> : <>
        <p className="count">Round {round} of {ROUNDS}, {right} right</p>
        <div className="seg"><button type="button" aria-pressed={on} onClick={() => { setOn(true); put(f, true); }}>Boosted</button><button type="button" aria-pressed={!on} onClick={() => { setOn(false); put(f, false); }}>Flat</button></div>
        <div className="bands">{bands.map((b) => <button type="button" key={b} disabled={!!pick} className={pick ? (b === f ? "right" : b === pick ? "wrong" : "") : ""} onClick={() => choose(b)}>{fmt(b)}</button>)}</div>
        <div aria-live="polite">{pick > 0 && <p className="why"><b>{pick === f ? "Right." : `It was ${fmt(f)}.`}</b> {DESCRIBE[f]}</p>}</div>
        {pick > 0 && <button type="button" className="btn primary" onClick={next}>{round >= ROUNDS ? `Play again (${right} of ${ROUNDS})` : "Next"}</button>}</>}
      {p.total > 0 && <p className="best">All time: {Math.round((p.right / p.total) * 100)}% of {p.total}</p>}
    </div>
  );
}
const DESCRIBE: Record<number, string> = {
  63: "Deep weight, felt as much as heard.", 125: "Boom and warmth.", 250: "Thickness. Too much is mud.", 500: "Boxy, like a cardboard tube.", 1000: "Honk, like a telephone.",
  2000: "Hard and nasal. Attack lives here.", 4000: "Presence and bite. Tires the ear quickly.", 8000: "Sibilance and cymbal edge.", 12500: "Air and hiss.",
};

export function Coach() {
  const { task } = useSession();
  if (!task) return null;
  const v = task.v;
  const kind = { lesson: "Lesson", exercise: "Exercise", sim: "Live show", ear: "Ear training" }[task.kind];
  return (
    <aside className="coach" aria-label="Training coach">
      <header><div><span>{kind}</span><h2>{v.title}</h2></div><button type="button" className="btn small" onClick={end}>Exit</button></header>
      {task.kind === "lesson" ? <LessonCoach key={v.id} v={task.v} /> : task.kind === "exercise" ? <ExerciseCoach key={v.id} v={task.v} /> : task.kind === "sim" ? <SimCoach key={v.id} v={task.v} /> : <EarCoach />}
      <p className="foot">Your own mix is parked and comes back when you exit.</p>
    </aside>
  );
}
export const startById = (kind: Task["kind"], id: string) => {
  if (kind === "lesson") begin({ kind, v: LESSONS.find((x) => x.id === id)! });
  else if (kind === "exercise") begin({ kind, v: EXERCISES.find((x) => x.id === id)! });
  else if (kind === "sim") begin({ kind, v: SIMS.find((x) => x.id === id)! });
  else begin({ kind, v: { id: "ear", title: "Name that frequency", setup: earSetup } });
};
