import { useState } from "react";
import type { Question } from "./types";

/** One question at a time, with the reason after every answer. */
export function Quiz({ questions, onDone, done }: { questions: Question[]; onDone: (pct: number) => void; done: (pct: number, retry: () => void) => React.ReactNode }) {
  const [at, setAt] = useState(0), [pick, setPick] = useState(-1), [right, setRight] = useState(0);
  if (at >= questions.length) return <>{done((right / questions.length) * 100, () => { setAt(0); setPick(-1); setRight(0); })}</>;
  const q = questions[at], answered = pick >= 0;
  return (
    <div className="quiz">
      <p className="count">Question {at + 1} of {questions.length}</p>
      <h3>{q.q}</h3>
      <div className="answers">
        {q.options.map((o, k) => <button type="button" key={k} disabled={answered} className={answered ? (k === q.answer ? "right" : k === pick ? "wrong" : "") : ""} onClick={() => { setPick(k); if (k === q.answer) setRight(right + 1); }}>{o}</button>)}
      </div>
      <div aria-live="polite">{answered && <p className="why"><b>{pick === q.answer ? "Right." : "Not quite."}</b> {q.why}</p>}</div>
      {answered && <button type="button" className="btn primary" onClick={() => { if (at + 1 === questions.length) onDone((right / questions.length) * 100); setAt(at + 1); setPick(-1); }}>{at + 1 === questions.length ? "See result" : "Next question"}</button>}
    </div>
  );
}
