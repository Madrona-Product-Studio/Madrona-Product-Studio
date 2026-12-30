// The frame every door window shares (Charlie, 2026-11-28: "I'd like these to
// all have some consistency"): the business's own bar with its numbered steps,
// a photo strip, the beat stage, and the note line. Each window brings its own
// colours through --dw-* values and its own content.
// The steps are buttons (2026-12-29): picking one shows that beat and lets the
// reader go at their own pace. While the window is playing on its own, the
// current step fills as its time runs, so the pace is visible.
import type { CSSProperties, ReactNode } from "react";

export function DoorBar({ mark, name, kind, steps, beat, go, timed = 0 }: { mark: ReactNode; name: string; kind: string; steps: string[]; beat: number; go?: (i: number) => void; timed?: number }) {
  return <header className="dw-bar">
    <span className="dw-lockup">{mark}<b>{name}</b><small>{kind}</small></span>
    <ol className="dw-steps" aria-label="Three steps">
      {steps.map((s, i) => <li key={s} className={i === beat ? "is-now" : i < beat ? "is-done" : ""}>
        <button type="button" aria-current={i === beat ? "step" : undefined} onClick={() => go?.(i)}>
          <span>{i + 1}</span>{s}
          {i === beat && timed > 0 && <i className="dw-step-time" style={{ "--dw-hold": `${timed}ms` } as CSSProperties} aria-hidden="true" />}
        </button>
      </li>)}
    </ol>
  </header>;
}
