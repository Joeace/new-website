import { useState } from "react";
import { LESSONS } from "./lessons";
import { EXERCISES, SIMS } from "./exercises";
import { QUIZZES } from "./quizzes";
import { resetProgress, saveProgress, useProgress } from "./progress";
import { startById } from "./Coach";
import { Quiz } from "./Quiz";
import type { Level } from "./types";

const LEVELS: Level[] = ["Beginner", "Intermediate", "Advanced"];
const LEVEL_NOTE: Record<Level, string> = { Beginner: "Get sound through the desk", Intermediate: "Shape it and share it", Advanced: "Run the whole system" };

export function TrainingHome({ toConsole }: { toConsole: () => void }) {
  const p = useProgress();
  const [quiz, setQuiz] = useState<string | null>(null);
  const [sure, setSure] = useState(false);
  const go = (k: Parameters<typeof startById>[0], id: string) => { startById(k, id); toConsole(); };
  const done = (id: string) => { const l = p.lessons[id], n = LESSONS.find((x) => x.id === id)!; return !!l && l.at > n.steps.length; };
  const count = LESSONS.filter((l) => done(l.id)).length;
  const next = LESSONS.find((l) => !done(l.id));

  // Strongest and weakest skill from best scores.
  const kinds = ["Mix", "EQ", "Dynamics", "Routing"].map((k) => { const s = EXERCISES.filter((e) => e.kind === k && p.best[e.id] !== undefined).map((e) => p.best[e.id]); return { k, tried: s.length, avg: s.length ? s.reduce((a, b) => a + b, 0) / s.length : null }; });
  const tried = kinds.filter((k) => k.avg !== null), weak = tried.length ? tried.reduce((a, b) => (b.avg! < a.avg! ? b : a)) : null;
  const suggestion = weak && weak.avg! < 85 ? EXERCISES.filter((e) => e.kind === weak.k).sort((a, b) => (p.best[a.id] ?? 0) - (p.best[b.id] ?? 0))[0] : null;

  const q = QUIZZES.find((x) => x.id === quiz);
  if (q) return (
    <div className="training narrow"><button type="button" className="link" onClick={() => setQuiz(null)}>Back to training</button><h1>{q.title}</h1>
      <Quiz key={q.id} questions={q.questions} onDone={(pct) => saveProgress((x) => ({ quiz: { ...x.quiz, [q.id]: Math.max(x.quiz[q.id] ?? 0, Math.round(pct)) } }))}
        done={(pct, retry) => <div className="result"><h3>{Math.round(pct)}%</h3><p>{pct >= 85 ? "Solid. You can explain this to someone else." : pct >= 60 ? "Good base. The explanations you missed are your next lesson." : `Work through the ${q.level.toLowerCase()} lessons, then come back.`}</p><button type="button" className="btn primary" onClick={retry}>Take it again</button><button type="button" className="btn" onClick={() => setQuiz(null)}>Done</button></div>} /></div>
  );

  return (
    <div className="training">
      <header className="t-head">
        <div><h1>Learn the desk by using it</h1><p>Every lesson runs on the real console with live audio, and checks what you actually did.</p>
          {next ? <button type="button" className="btn primary" onClick={() => go("lesson", next.id)}>{count || p.lessons[next.id] ? "Continue" : "Start"}: {next.title}</button> : <button type="button" className="btn primary" onClick={() => go("sim", "keynote")}>All lessons done. Work a show</button>}</div>
        <dl className="stats">
          <div><dt>Lessons</dt><dd>{count}<small> / {LESSONS.length}</small></dd></div>
          {kinds.map((k) => <div key={k.k}><dt>{k.k}</dt><dd>{k.avg === null ? "–" : Math.round(k.avg)}<small>{k.avg === null ? "" : " avg"}</small></dd></div>)}
          <div><dt>Days practised</dt><dd>{p.days.length}</dd></div>
        </dl>
      </header>
      {suggestion && <p className="suggest"><span>{weak!.k} is your weakest area at {Math.round(weak!.avg!)}.</span> <button type="button" className="link" onClick={() => go("exercise", suggestion.id)}>Practise “{suggestion.title}”</button></p>}

      <section><h2>Lessons</h2><div className="levels">{LEVELS.map((lv) => <div key={lv}><h3>{lv}<span>{LEVEL_NOTE[lv]}</span></h3><ol>{LESSONS.filter((l) => l.level === lv).map((l) => <li key={l.id}><button type="button" className={done(l.id) ? "done" : ""} onClick={() => go("lesson", l.id)}><b>{l.title}</b><span>{done(l.id) ? `Done, questions ${Math.round(p.lessons[l.id].quiz)}%` : p.lessons[l.id] ? `Step ${Math.min(p.lessons[l.id].at + 1, l.steps.length)} of ${l.steps.length}` : `${l.minutes} min`}</span></button></li>)}</ol></div>)}</div></section>

      <section><h2>Exercises</h2><table className="ex"><thead><tr><th>Exercise</th><th>Skill</th><th>Level</th><th>Best</th></tr></thead><tbody>{EXERCISES.map((e) => <tr key={e.id}><td><button type="button" className="link" onClick={() => go("exercise", e.id)}>{e.title}</button></td><td>{e.kind}</td><td>{e.level}</td><td>{p.best[e.id] ?? "–"}</td></tr>)}</tbody></table></section>

      <div className="two">
        <section><h2>Live shows</h2><p className="note">Requests arrive against the clock.</p><ul className="rows">{SIMS.map((s) => <li key={s.id}><button type="button" onClick={() => go("sim", s.id)}><b>{s.title}</b><span>{s.level}, {s.cues.length} cues{p.best[s.id] !== undefined ? `, best ${p.best[s.id]}` : ""}</span></button></li>)}</ul></section>
        <section><h2>Ears and theory</h2><p className="note">Short drills for when you have five minutes.</p><ul className="rows"><li><button type="button" onClick={() => go("ear", "ear")}><b>Name that frequency</b><span>{p.ear.total ? `${Math.round((p.ear.right / p.ear.total) * 100)}% right of ${p.ear.total}` : "Pink noise, 8 rounds"}</span></button></li>{QUIZZES.map((x) => <li key={x.id}><button type="button" onClick={() => setQuiz(x.id)}><b>{x.title}</b><span>{x.level} quiz{p.quiz[x.id] !== undefined ? `, best ${p.quiz[x.id]}%` : `, ${x.questions.length} questions`}</span></button></li>)}</ul></section>
      </div>
      <p className="reset">{sure ? <>Erase all training progress? <button type="button" className="link" onClick={() => { resetProgress(); setSure(false); }}>Erase it</button> <button type="button" className="link" onClick={() => setSure(false)}>Keep it</button></> : <button type="button" className="link" onClick={() => setSure(true)}>Reset progress</button>}</p>
    </div>
  );
}
