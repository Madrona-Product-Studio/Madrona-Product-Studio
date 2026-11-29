// TEMP, delete before ship (madrona-motion harness, 2026-11-28).
// Door 01, one window: the "twelve ideas, sorted" animation Charlie likes,
// then the same window carries on into building pick 1, chasing unpaid
// invoices. Four directions for that second half. /lab/motion-ai shows all
// four at once; ?v=a|b|c|d shows one alone. Each tile replays on its button.
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { AiSort } from "../v3/showcase/ChoosingShowcase";
import "../lab/madrona-v2.css";
import "../v3/v3.css";
import "../v3/showcase/choosing.css";
import "./motion-ai-preview.css";

const HOLD_MS = 1400; // how long the settled sort rests before the window moves on

function useAfter(active: boolean, ms: number) {
  const [on, setOn] = useState(false);
  useEffect(() => { if (!active) return; const t = setTimeout(() => setOn(true), ms); return () => clearTimeout(t); }, [active, ms]);
  return on;
}

// The shared window: phase 1 is the sort, phase 2 is the variant's build.
function Window({ title2, children }: { title2: string; children: (go: boolean) => ReactNode }) {
  const [sorted, setSorted] = useState(false);
  const go = useAfter(sorted, HOLD_MS);
  const onDone = useCallback(() => setSorted(true), []);
  return <article className="v3-artifact ch-panel mai-win">
    <div className={`mai-stage ${go ? "is-two" : ""}`}>
      <div className="mai-one" aria-hidden={go}><AiSort onDone={onDone} /></div>
      <div className="mai-two" aria-hidden={!go}>
        <div className="mai-head"><span className="mai-pill">1</span><strong>{title2}</strong></div>
        {children(go)}
      </div>
    </div>
    <p className="ch-note">A six-person service business · Illustrative example</p>
  </article>;
}

// A · Zoom in: pick 1 becomes the chaser at work.
const OVERDUE = [
  { who: "Harbor Dental", amt: "$640", days: "16 days late", end: "Paid" },
  { who: "Mt. Baker Rentals", amt: "$1,280", days: "21 days late", end: "Reminder sent" },
  { who: "Fairhaven Bakery", amt: "$310", days: "14 days late", end: "Reminder sent" },
];
function A() {
  return <Window title2="Chase unpaid invoices: running">{go => <ol className={`mai-a ${go ? "is-go" : ""}`}>
    {OVERDUE.map((r, i) => <li key={r.who} style={{ "--i": i } as React.CSSProperties}>
      <span><b>{r.who}</b><small>{r.amt} · {r.days}</small></span>
      <em className={r.end === "Paid" ? "is-paid" : ""}>{r.end}</em>
    </li>)}
    <li className="mai-a-sum" style={{ "--i": 3 } as React.CSSProperties}><span>Six hours a week, now about twenty minutes of checking</span></li>
  </ol>}</Window>;
}

// B · Built step by step: the workflow assembles.
const STEPS = [
  { k: "When", v: "An invoice is 14 days unpaid" },
  { k: "Draft", v: "A reminder in your words, from the job log" },
  { k: "Check", v: "You approve the first few, then spot-check" },
  { k: "Send", v: "It goes out, and the paid ones drop off the list" },
];
function B() {
  return <Window title2="Chase unpaid invoices: how it is built">{go => <ol className={`mai-b ${go ? "is-go" : ""}`}>
    {STEPS.map((s, i) => <li key={s.k} style={{ "--i": i } as React.CSSProperties}><b>{s.k}</b><span>{s.v}</span></li>)}
  </ol>}</Window>;
}

// D · The draft: a reminder writes itself, a person approves it, the rest wait.
const DRAFT = "Hi Dana, a quick note that invoice 1042 for $640 is two weeks past due. You can pay it here. Thanks, Sam";
const QUEUED = ["Mt. Baker Rentals · $1,280 · 21 days late", "Fairhaven Bakery · $310 · 14 days late", "Squalicum Marine · $95 · 15 days late"];
function Typed({ go }: { go: boolean }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!go) return;
    const t = setInterval(() => setN(c => (c >= DRAFT.length ? (clearInterval(t), c) : c + 2)), 28);
    return () => clearInterval(t);
  }, [go]);
  return <p className="mai-d-body" aria-label={DRAFT}><span aria-hidden="true">{DRAFT.slice(0, n)}</span><span className="mai-d-ghost" aria-hidden="true">{DRAFT.slice(n)}</span></p>;
}
function D() {
  return <Window title2="Chase unpaid invoices: this morning’s draft">{go => <div className={`mai-d ${go ? "is-go" : ""}`}>
    <div className="mai-d-mail">
      <p className="mai-d-to">To: Harbor Dental · Invoice 1042</p>
      <Typed go={go} />
    </div>
    <div className="mai-d-row"><span className="mai-d-btn">Approve and send</span><span className="mai-d-sent">Sent · 3 more queued</span></div>
    <ul className="mai-d-queue">{QUEUED.map((q, i) => <li key={q} style={{ "--i": i } as React.CSSProperties}>{q}<em>Drafted</em></li>)}</ul>
  </div>}</Window>;
}

const VARIANTS = {
  a: { label: "A · Zoom in: pick 1 at work (invoices go out, one comes back paid)", Comp: A },
  b: { label: "B · Built step by step: the workflow assembles", Comp: B },
  c: { label: "C · The draft: a reminder writes itself, you approve", Comp: D },
} as const;

export default function MotionAiPreview() {
  const v = new URLSearchParams(window.location.search).get("v") as keyof typeof VARIANTS | null;
  const [runs, setRuns] = useState<Record<string, number>>({});
  const replay = (k: string) => setRuns(r => ({ ...r, [k]: (r[k] ?? 0) + 1 }));
  const keys = v && v in VARIANTS ? [v] : (Object.keys(VARIANTS) as (keyof typeof VARIANTS)[]);
  return <div className="m2 v3 mai-page">
    <div className="mai-wrap">
      <h1>Door 01 motion, one window: sort, then build pick 1</h1>
      <p className="mai-sub">TEMP preview. The sort is the current animation; each option is what the window does next. Replay to watch again.</p>
      <div className={keys.length > 1 ? "mai-grid" : "mai-single"}>
        {keys.map(k => { const { label, Comp } = VARIANTS[k]; return <section key={k} className="mai-tile">
          <div className="mai-tile-top"><span>{label}</span><button type="button" onClick={() => replay(k)}>Replay</button><a href={`?v=${k}`}>Alone</a></div>
          <Comp key={runs[k] ?? 0} />
        </section>; })}
      </div>
    </div>
  </div>;
}
