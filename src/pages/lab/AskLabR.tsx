// TEMP LAB (2026-12-06), round three: three refinements of the same panel, all
// in T2 (Atkinson Hyperlegible Next, the owner's pick). Remove with AskLab.tsx.
//
// The answer shape is fixed: the A3 plan, with A1's demo as one row of it and
// A2's "send this to Charlie" brief as the hand-off. No refine row, no bold
// first line, no italics for the visitor. The refinements differ only in where
// the elegance comes from:
//   R1 "typographic"  scale, weight and spacing alone; the field is a ruled line
//   R2 "the mark"     the frond in the header, and one contour line that draws
//                     while the answer is written and stays as its divider
//   R3 "the object"   material and proportion: warmer paper, a precise edge,
//                     almost no shadow, and the field as the one crafted element
// Every answer is mocked; nothing calls /api/ask or sends anything.
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import type { Refinement, RPhase, Sky } from "./askLabData";
import "./ask-lab-fonts.css";
import "./ask-lab-r.css";

// Two sets of copy: R1 and R3 use set A, R2 uses set B.
const COPY = {
  A: {
    intro: "Tell us what you run and what's in the way. You'll get a straight answer and a short plan.",
    prompt: "What do you run, and what's slowing you down?",
    starters: ["I spend Friday nights chasing invoices. Can AI do that?", "Our website is five years old. Is it worth redoing?", "I have an app idea and no developer. Where do I start?"],
  },
  B: {
    intro: "A second opinion from a small studio that builds this for a living. Ask about AI, your website or your store.",
    prompt: "Describe your week",
    starters: ["Could AI answer the customer emails I write every day?", "What does a simple online store cost to set up?", "How do I know if my idea is worth building?"],
  },
};
const Q = "I run a landscaping company. Could AI help with quotes or chasing invoices?";
const LEAD = "Start with the invoices. Here's the short plan.";
const ROWS: [string, string][] = [
  ["Hand over first", "Overdue invoice reminders. Drafted from your records, approved by you, sent on a schedule."],
  ["Stays with you", "Quotes, and any customer who is upset or disputing a bill."],
  ["What it would take", "A $300 look at your week, credited if you go ahead. Then setup from $1,500, live in about two weeks."],
  ["Depends on", "Where your invoices live. One accounting system is the simple case. Three spreadsheets is not."],
];
const STREAM_TEXT = [LEAD, ...ROWS.map(r => r[1])];
const STREAM_LEN = STREAM_TEXT.reduce((n, t) => n + t.length, 0);
const INVOICES = [
  { who: "Bay Street Dental", amt: "$2,150", late: "31 days" },
  { who: "Hillcrest HOA", amt: "$1,240", late: "18 days" },
  { who: "R. Patel", amt: "$380", late: "9 days" },
  { who: "Greenline Cafe", amt: "$640", late: "6 days" },
];

function figs(text: string): ReactNode[] {
  return text.split(/(\$[\d,]+)/).map((s, i) => /^\$/.test(s) ? <span key={i} className="r-fig">{s}</span> : s);
}

function useMock(initial: RPhase) {
  const answeredLike = initial === "answered" || initial === "demo" || initial === "handoff";
  const [phase, setPhase] = useState<RPhase>(initial);
  const [n, setN] = useState(initial === "streaming" ? Math.round(STREAM_LEN * 0.38) : answeredLike ? STREAM_LEN : 0);
  const [live, setLive] = useState(false);
  useEffect(() => {
    if (!live || phase !== "streaming") return;
    const t = window.setTimeout(() => { if (n >= STREAM_LEN) { setPhase("answered"); setLive(false); } else setN(x => Math.min(STREAM_LEN, x + 3)); }, 34);
    return () => window.clearTimeout(t);
  }, [live, phase, n]);
  const start = useCallback(() => { setN(0); setPhase("streaming"); window.setTimeout(() => setLive(true), 900); }, []);
  const stop = useCallback(() => { setLive(false); setPhase("answered"); }, []);
  return { phase, setPhase, n, start, stop, waiting: phase === "streaming" && n === 0 };
}
type Mock = ReturnType<typeof useMock>;

// Streams the plan in order: the lead, then each row's text.
function part(n: number, i: number) {
  const start = STREAM_TEXT.slice(0, i).reduce((a, t) => a + t.length, 0);
  const t = STREAM_TEXT[i];
  if (n >= start + t.length) return { text: t, state: "done" as const };
  if (n <= start) return { text: "", state: "wait" as const };
  return { text: t.slice(0, n - start), state: "now" as const };
}

// R2's signature: one contour line. It draws while the answer is written and
// stays as the line between the question and the answer.
function Contour({ drawing }: { drawing: boolean }) {
  return <svg className={`r-contour ${drawing ? "is-drawing" : ""}`} viewBox="0 0 400 14" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 8 C 34 3, 62 3, 96 7 S 160 13, 204 9 S 270 2, 318 6 S 376 11, 400 7" pathLength={1} />
  </svg>;
}

function Field({ r, value, onChange, onSend, onUp, busy, onStop, placeholder, id }: { r: Refinement; value: string; onChange: (v: string) => void; onSend: () => void; onUp: () => void; busy: boolean; onStop: () => void; placeholder: string; id: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { const el = ref.current; if (!el) return; el.style.height = "auto"; el.style.height = `${Math.min(170, el.scrollHeight)}px`; }, [value]);
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); onSend(); }
    if (e.key === "ArrowUp" && !value) { e.preventDefault(); onUp(); }
  };
  const send = busy
    ? <button type="button" className="r-send" onClick={onStop} aria-label="Stop the answer">{r === "r1" ? "Stop" : <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="5" y="5" width="6" height="6" rx="1" /></svg>}</button>
    : <button type="submit" className="r-send" disabled={!value.trim()} aria-label="Ask">{r === "r1" ? <>Ask <span aria-hidden="true">→</span></> : r === "r3" ? <>Ask</> : <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8h9M8.5 4l4 4-4 4" /></svg>}</button>;
  return <div className="r-field">
    <label className="r-sr" htmlFor={id}>Your question</label>
    <textarea id={id} ref={ref} rows={1} value={value} maxLength={1000} placeholder={placeholder} onChange={e => onChange(e.target.value)} onKeyDown={onKey} />
    {send}
  </div>;
}

// The demo opens inside the plan; bring it into view once when it does.
function Demo() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = window.setTimeout(() => ref.current?.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" }), 140);
    return () => window.clearTimeout(t);
  }, []);
  return <div ref={ref} className="r-demo r-settle">
    <table className="r-inv"><tbody>{INVOICES.map((v, i) => <tr key={v.who} className={i === 0 ? "is-on" : ""}><th scope="row">{v.who}</th><td className="r-fig">{v.amt}</td><td className="r-small">{i === 0 ? `${v.late}, drafted` : v.late}</td></tr>)}</tbody></table>
    <p className="r-small r-quiet">Drafted reminder to Bay Street Dental</p>
    <blockquote className="r-draft">Hi Dana, a quick note that invoice <span className="r-fig">1042</span> for the spring cleanup (<span className="r-fig">$2,150</span>) is now 31 days past due. Could you take a look this week? Happy to resend it if it went astray. Thanks, Sam</blockquote>
    <div className="r-actions"><button type="button" className="r-btn">Approve and send</button><button type="button" className="r-text">Edit</button></div>
    <p className="r-small r-quiet">Sample data. Nothing is sent. <Link className="r-text" to="/tools/invoice-chasing">Open the full demo</Link></p>
  </div>;
}

function Brief({ onBack, id }: { onBack: () => void; id: string }) {
  const [brief, setBrief] = useState("Runs a landscaping company. Asked whether AI could help with quotes and chasing invoices. Interested in invoice reminders first. Wants to know what setup would involve.");
  return <form className="r-brief r-settle" onSubmit={e => e.preventDefault()}>
    <p className="r-body">Charlie reads every note and replies within two business days. Here is your conversation as a short brief. Change anything you like.</p>
    <label className="r-label" htmlFor={`${id}-brief`}>Your brief</label>
    <textarea id={`${id}-brief`} className="r-input" rows={5} value={brief} onChange={e => setBrief(e.target.value)} />
    <label className="r-label" htmlFor={`${id}-email`}>Your email</label>
    <input id={`${id}-email`} className="r-input" type="email" autoComplete="email" placeholder="you@yourbusiness.com" />
    <div className="r-actions"><button type="submit" className="r-btn">Send to Charlie</button><button type="button" className="r-text" onClick={onBack}>Back to the plan</button></div>
    <p className="r-small r-quiet">Nothing is sent until you press send.</p>
  </form>;
}

function Conversation({ r, m, page }: { r: Refinement; m: Mock; page?: boolean }) {
  const copy = r === "r2" ? COPY.B : COPY.A;
  const [draft, setDraft] = useState(m.phase === "focus" ? "I run a landscaping company. Could AI help with quotes or chas" : m.phase === "error" ? Q : "");
  const send = (q: string) => { if (!q.trim()) return; setDraft(""); m.start(); };
  const { phase, n, waiting } = m;
  const fresh = phase === "empty" || phase === "focus";
  const streaming = phase === "streaming";
  const id = `r-${r}-${page ? "page" : "panel"}`;
  const disclose = <p className="r-small r-quiet r-disclose">Written by AI, so check anything important. <button type="button" className="r-text" onClick={() => m.setPhase("handoff")}>Talk to a person</button></p>;
  const form = (dock: boolean) => <form className={dock ? "r-dock" : "r-start-form"} onSubmit={e => { e.preventDefault(); send(draft); }}>
    <Field r={r} id={`${id}-q`} value={draft} onChange={setDraft} onSend={() => send(draft)} onUp={() => setDraft(Q)} busy={streaming} onStop={m.stop} placeholder={dock ? "Ask a follow-up" : copy.prompt} />
    {!dock && disclose}
  </form>;
  const lead = part(n, 0);
  return <>
    <div className="r-scroll" role="log" aria-label="Conversation" aria-busy={streaming}>
      {fresh && <div className="r-start">
        {!page && <p className="r-body r-intro">{copy.intro}</p>}
        {form(false)}
        <ul className="r-starters" aria-label="Questions other owners ask">{copy.starters.map(q => <li key={q}><button type="button" onClick={() => send(q)}>{q}</button></li>)}</ul>
      </div>}
      {!fresh && <article className="r-turn">
        <h2 className="r-question"><span className="r-sr">You asked: </span>{Q}</h2>
        {r === "r2" && streaming ? <Contour drawing /> : <hr className="r-rule" />}
        {phase === "error" ? <div className="r-answer" role="alert">
          <p className="r-body r-lead">That one didn't come through.</p>
          <p className="r-body">Your question is back in the box, so nothing is lost. <button type="button" className="r-text" onClick={() => m.start()}>Try again</button>, or <button type="button" className="r-text" onClick={() => m.setPhase("handoff")}>send it to Charlie</button>.</p>
        </div>
        : phase === "handoff" ? <Brief id={id} onBack={() => m.setPhase("answered")} />
        : <div className="r-answer">
          {waiting && r !== "r2" && <p className="r-small r-quiet r-thinking">Reading our AI and automation pages</p>}
          {!waiting && <p className="r-body r-lead r-settle">{lead.state === "done" ? LEAD : lead.text}{lead.state === "now" && <span className="r-caret" aria-hidden="true" />}</p>}
          {!waiting && <dl className="r-plan">
            {ROWS.map(([k], i) => { const p = part(n, i + 1); return p.state === "wait" ? null : <div key={k} className="r-row r-settle" style={{ animationDelay: `${i * 40}ms` }}><dt className="r-label">{k}</dt><dd className="r-body">{figs(p.text)}{p.state === "now" && <span className="r-caret" aria-hidden="true" />}</dd></div>; })}
            {!streaming && <div className="r-row r-settle" style={{ animationDelay: "160ms" }}><dt className="r-label">See it working</dt><dd className="r-body">
              {phase === "demo" ? <Demo /> : <>Four overdue invoices and a drafted reminder. <button type="button" className="r-text" onClick={() => m.setPhase("demo")}>Open it here</button></>}
            </dd></div>}
          </dl>}
          {!streaming && <p className="r-body r-next r-settle"><button type="button" className="r-text" onClick={() => m.setPhase("handoff")}>Send this to Charlie</button>, or <button type="button" className="r-text">email me this plan</button>.</p>}
          {!streaming && <p className="r-small r-quiet r-source">Written by AI from our pages, so check anything important. Prices from our <Link className="r-text" to="/services/ai-operations">AI and automation page</Link>.</p>}
        </div>}
      </article>}
    </div>
    {!fresh && phase !== "handoff" && form(true)}
  </>;
}

export function StageR({ r, phase, view, sky, solo }: { r: Refinement; phase: RPhase; view: "panel" | "page"; sky: Sky; solo?: boolean }) {
  const m = useMock(phase);
  const [open, setOpen] = useState(true);
  const launcher = useRef<HTMLButtonElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => { if (phase === "focus") stage.current?.querySelector<HTMLTextAreaElement>("textarea")?.focus(); }, [phase]);
  useEffect(() => {
    if (view !== "panel") return;
    const onKey = (e: globalThis.KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); window.setTimeout(() => launcher.current?.focus(), 0); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [view]);
  const status = m.waiting ? "Writing an answer" : m.phase === "answered" ? "Answer ready" : m.phase === "error" ? "The answer did not come through" : "";
  const fresh = m.phase === "empty" || m.phase === "focus";
  return <div ref={stage} className={`r-stage r-${r} r-v-${view} r-p-${m.phase} ${fresh ? "is-fresh" : "is-asked"} ${solo ? "is-solo" : ""}`} data-sky={sky}>
    <p className="r-sr" role="status">{status}</p>
    {view === "panel" ? <>
      <div className="r-mock" aria-hidden="true">
        <div className="r-mock-nav"><span>MADRONA</span><span className="r-mock-links"><i>Services</i><i>Apps</i><i>Resources</i><i>About</i><b>Tell us about your project</b></span></div>
        <p className="r-mock-kicker">AI &amp; automation</p>
        <p className="r-mock-h">The invoices, inbox, and follow-up, <span>handled.</span> You just approve.</p>
        <p className="r-mock-p">We set AI up on the tools you already use, in about two weeks. It does the routine work; anything that matters waits for you.</p>
      </div>
      {open ? <>
        <div className="r-scrim" aria-hidden="true" />
        <section className="r-panel" role="dialog" aria-labelledby={`r-title-${r}`}>
          <header className="r-head">
            {r === "r2" && <img className="r-frond" src="/brand/madrona-frond-mark.svg" alt="" width={22} height={22} />}
            <p id={`r-title-${r}`} className="r-title">Ask Madrona</p>
            <Link className="r-text r-small r-full" to="/ask">Full page</Link>
            <button type="button" className="r-close" aria-label="Close Ask Madrona" onClick={() => setOpen(false)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" /></svg></button>
          </header>
          <Conversation r={r} m={m} />
        </section>
      </> : <button ref={launcher} type="button" className="r-launch" onClick={() => setOpen(true)}>Ask</button>}
    </> : <div className="r-page">
      <div className="r-page-nav" aria-hidden="true"><span>MADRONA</span><span className="r-mock-links"><i>Services</i><i>Apps</i><i>Resources</i><i>About</i><b>Tell us about your project</b></span></div>
      <div className="r-spread">
        <aside className="r-rail">
          {r === "r2" && <img className="r-frond r-frond-lg" src={sky === "day" ? "/brand/madrona-frond-mark.svg" : "/brand/frond-cream-chip.svg"} alt="" width={40} height={40} />}
          <p className="r-label r-kicker">Ask Madrona, in beta</p>
          <h1 className="r-h1">Ask about your business, your idea, or AI.</h1>
          <p className="r-body r-standfirst">{(r === "r2" ? COPY.B : COPY.A).intro}</p>
        </aside>
        <section className="r-main" aria-label="Ask Madrona"><Conversation r={r} m={m} page /></section>
      </div>
    </div>}
  </div>;
}
