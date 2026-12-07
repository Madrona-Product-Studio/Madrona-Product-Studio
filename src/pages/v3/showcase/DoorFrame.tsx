// The frame every door window shares (Charlie, 2026-11-28: "I'd like these to
// all have some consistency"): the business's own bar with its numbered steps,
// a photo strip, the beat stage, and the note line. Each window brings its own
// colours through --dw-* values and its own content.
import type { ReactNode } from "react";

export function DoorBar({ mark, name, kind, steps, beat }: { mark: ReactNode; name: string; kind: string; steps: string[]; beat: number }) {
  return <header className="dw-bar">
    <span className="dw-lockup">{mark}<b>{name}</b><small>{kind}</small></span>
    <ol className="dw-steps" aria-label="Three steps">
      {steps.map((s, i) => <li key={s} className={i === beat ? "is-now" : i < beat ? "is-done" : ""} aria-current={i === beat ? "step" : undefined}><span>{i + 1}</span>{s}</li>)}
    </ol>
  </header>;
}

