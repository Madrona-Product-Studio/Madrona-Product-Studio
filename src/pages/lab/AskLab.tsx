// TEMP LAB (2026-12-06, design pass on Ask Madrona). Remove before merging
// anything: this page, ask-lab.css, its route in App.tsx and its row in
// siteMeta.mjs. noindex, unlinked, and it never calls /api/ask: every answer
// here is a mocked stream so each state can be seen and screenshotted.
//
// The stage remounts (keyed) whenever the chosen state changes, so the mock
// hooks only read their initial state.
//
// Four directions for the panel and the full page:
//   A  Refined panel      same shape, composer first, sources and one next step
//   B  Guided start       two taps (who you are, what's on your mind), then a short plan
//   C  Editorial brief    a calm reading surface with a labeled rail
//   D  Astra's concept    "a quiet working conversation", built from Astra's spec
//
// URL: /lab/ask-options            the side-by-side lab
//      /lab/ask-options?solo=1&d=a&v=panel&s=answered   one stage, full screen
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import LabMeta from "./LabMeta";
import "./ask-lab.css";
import { Specimen, StageX } from "./AskLabE";
import { StageR } from "./AskLabR";
import { PHASES_X, PHASE_X_LABEL, R_INFO, R_PHASES, R_PHASE_LABEL, TYPE_INFO, type Concept, type PhaseX, type Refinement, type RPhase, type Sky, type TypeSys } from "./askLabData";

type Phase = "empty" | "typing" | "streaming" | "answered" | "error" | "handoff";
type Dir = "a" | "b" | "c" | "d";
type View = "panel" | "page";
const PHASES: Phase[] = ["empty", "typing", "streaming", "answered", "error", "handoff"];
const PHASE_LABEL: Record<Phase, string> = { empty: "Empty", typing: "Typing", streaming: "Streaming", answered: "Answered", error: "Error", handoff: "Hand-off" };

// ---------------------------------------------------------------- content
// Real places on this site (all in src/data/askIndex.json).
const Q = "I run a landscaping company. Could AI help with quotes or chasing invoices?";
const ANSWER = "**Likely yes for chasing invoices. Less so for quotes.**\n\nChasing overdue invoices is the same few steps every week, which makes it a good first job to hand over. Reminders are drafted from your own records and **you approve each one** before it goes. Our [invoice-chasing demo](/tools/invoice-chasing) shows exactly that.\n\nQuotes are different. Your price depends on what you see on the site visit, so a good template will save more time than AI here.";
const SOURCES = [
  { kind: "Demo", title: "Invoice-chasing agent", line: "Drafts a reminder for each overdue invoice, queued for your approval.", href: "/tools/invoice-chasing" },
  { kind: "Guide", title: "Can AI chase my overdue invoices?", line: "In AI Tools for Small Business", href: "/thinking/ai-tools-for-small-business#job-invoices" },
  { kind: "Service", title: "AI & automation for small businesses", line: "Setup from $1,500, after a free first conversation.", href: "/services/ai-operations" },
];
const NEXT = ["What would setup cost?", "Does it work with QuickBooks?", "What would we do first?"];
const STARTERS_A = ["Can AI chase my overdue invoices?", "What does a new website cost?", "I have an app idea. Where do I start?", "What should I not use AI for?"];

// The plan shape (B and C): labeled sections that stream in order.
const PLAN = [
  { key: "understood", label: "What I understood", text: "A landscaping company. Quotes and late payments are eating your evenings." },
  { key: "do", label: "What I'd do", steps: [
    ["Hand over invoice reminders first.", "One job, not five. It is the same steps every week."],
    ["Approve every reminder for a month.", "You see each draft before a customer does."],
    ["Keep quoting with you, on a tighter template.", "Your price depends on the site visit."],
  ] },
  { key: "skip", label: "Probably skip", text: "AI-written quotes. Pricing a yard needs your eyes on it." },
] as const;
const PLAN_TEXT = [PLAN[0].text, ...PLAN[1].steps.map(s => s.join(" ")), PLAN[2].text];
const PLAN_LEN = PLAN_TEXT.reduce((n, t) => n + t.length, 0);

// Astra's copy, verbatim from docs/ask-agent-astra-2026-12-06.md.
const D = {
  intro: "Ask about AI, a website, an online store, or a product idea. Get a short answer and useful links from our site.",
  placeholder: "What would you like help with?",
  starters: ["Where could AI help my business?", "What would a new website cost?", "How do I test a product idea?"],
  disclosure: "AI answers can be wrong. Check important details with us.",
  q: "Can AI chase my overdue invoices?",
  answer: "Yes. AI can draft reminders for overdue invoices, while you approve each message before it goes out.\n\nStart with one repeatable workflow: identify overdue invoices, draft a reminder, and review it. Keep disputed invoices and sensitive customer situations with a person.\n\nOur [invoice-chasing demo](/tools/invoice-chasing) shows how that approval step can work.",
};

// ---------------------------------------------------------------- text
// Bold and site links only, like components/AskThread.tsx. While streaming,
// an unfinished link or bold run is held back rather than shown raw.
function settle(text: string) {
  let t = text;
  const open = t.lastIndexOf("[");
  if (open >= 0 && !/\]\([^)]*\)/.test(t.slice(open))) t = t.slice(0, open);
  if ((t.match(/\*\*/g) ?? []).length % 2) t += "**";
  return t;
}
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g).filter(Boolean).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const m = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (m) return <Link key={i} className="al-link" to={m[2]}>{m[1]}</Link>;
    return part;
  });
}
function Prose({ text, caret }: { text: string; caret?: boolean }) {
  const blocks = settle(text).trim().split(/\n{2,}/);
  return <>{blocks.map((b, i) => <p key={i}>{inline(b)}{caret && i === blocks.length - 1 && <span className="al-caret" aria-hidden="true" />}</p>)}</>;
}

// ---------------------------------------------------------------- mock stream
function useMock(initial: Phase, total: number) {
  const [phase, setPhase] = useState<Phase>(initial);
  const [n, setN] = useState(initial === "streaming" ? Math.round(total * 0.46) : total);
  const [live, setLive] = useState(false);
  const [stopped, setStopped] = useState(false);
  useEffect(() => {
    if (!live || phase !== "streaming") return;
    const t = window.setTimeout(() => {
      if (n >= total) { setPhase("answered"); setLive(false); } else setN(x => Math.min(total, x + 5));
    }, 22);
    return () => window.clearTimeout(t);
  }, [live, phase, n, total]);
  const start = useCallback(() => { setStopped(false); setN(0); setPhase("streaming"); window.setTimeout(() => setLive(true), 650); }, []);
  const stop = useCallback(() => { setLive(false); setStopped(true); setPhase("answered"); }, []);
  const waiting = phase === "streaming" && n === 0;
  return { phase, setPhase, n, start, stop, stopped, waiting, busy: phase === "streaming" };
}

// An auto-growing textarea (2 to 6 lines), Enter to send, Shift+Enter for a line.
function Grow({ id, value, onChange, onSend, placeholder, rows = 1, max = 168, label }: { id: string; value: string; onChange: (v: string) => void; onSend: () => void; placeholder: string; rows?: number; max?: number; label: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { const el = ref.current; if (!el) return; el.style.height = "auto"; el.style.height = `${Math.min(max, el.scrollHeight)}px`; }, [value, max]);
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); onSend(); } };
  return <textarea id={id} ref={ref} rows={rows} aria-label={label} value={value} placeholder={placeholder} maxLength={1000} onChange={e => onChange(e.target.value)} onKeyDown={onKey} />;
}

function Arrow() { return <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" /></svg>; }
function StopIcon() { return <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="4" y="4" width="8" height="8" rx="1.5" /></svg>; }
function Close() { return <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg>; }
function Expand() { return <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9.5 2.5h4v4M13.5 2.5 9 7M6.5 13.5h-4v-4M2.5 13.5 7 9" /></svg>; }

// The quiet live region: announces waiting and done, never the tokens.
function Status({ phase, waiting, stopped }: { phase: Phase; waiting: boolean; stopped: boolean }) {
  const msg = waiting ? "Writing an answer" : phase === "answered" ? (stopped ? "Answer stopped" : "Answer ready") : phase === "error" ? "The answer did not come through" : "";
  return <p className="al-sr" role="status">{msg}</p>;
}

// ---------------------------------------------------------------- shared bits
function Handoff({ dir, onBack }: { dir: Dir; onBack: () => void }) {
  const astra = dir === "d";
  const [note, setNote] = useState(astra ? D.q : `${Q}\n\n`);
  return <form className="al-handoff" onSubmit={(e: FormEvent) => e.preventDefault()} aria-labelledby={`al-ho-${dir}`}>
    <p className="al-label">{astra ? "Hand-off" : "Talk to a person"}</p>
    <h3 id={`al-ho-${dir}`}>{astra ? "Talk to the studio" : "Send this to Charlie"}</h3>
    <p className="al-ho-lede">{astra ? "Send us a note about what you need. The first conversation is free. We reply within two business days." : "He reads every note and replies within two business days. The first conversation is free."}</p>
    {!astra && <><label className="al-field-label" htmlFor={`al-email-${dir}`}>Your email</label>
      <input id={`al-email-${dir}`} type="email" autoComplete="email" placeholder="you@yourbusiness.com" /></>}
    <label className="al-field-label" htmlFor={`al-note-${dir}`}>{astra ? "What would you like us to know?" : "Your note"}</label>
    <textarea id={`al-note-${dir}`} rows={3} value={note} onChange={e => setNote(e.target.value)} />
    {astra ? <p className="al-help">You can edit this before sending. Your chat is not attached.</p>
      : <label className="al-check"><input type="checkbox" defaultChecked /> Include this conversation (1 question, 1 answer)</label>}
    <div className="al-pair">
      <button type="submit" className="al-btn al-btn-fill">{astra ? "Tell us about your project" : "Send note"}</button>
      <button type="button" className="al-btn al-btn-line" onClick={onBack}>Back to {astra ? "chat" : "the answer"}</button>
    </div>
    <p className="al-help">Or email <a href="mailto:hello@madronaproduct.com">hello@madronaproduct.com</a></p>
  </form>;
}

function ErrorBlock({ onRetry, onPerson, astra }: { onRetry: () => void; onPerson: () => void; astra?: boolean }) {
  return <div className="al-error" role="alert">
    <p><strong>{astra ? "We couldn't get an answer. Your question is still here." : "That one didn't come through."}</strong>{astra ? "" : " Your question is still in the box, so nothing is lost."}</p>
    <div className="al-pair al-pair-sm">
      <button type="button" className="al-btn al-btn-line al-btn-sm" onClick={onRetry}>Try again</button>
      {astra && <button type="button" className="al-btn al-btn-line al-btn-sm" onClick={onRetry}>Edit question</button>}
      <button type="button" className="al-btn al-btn-quiet al-btn-sm" onClick={onPerson}>{astra ? "Talk to a person" : "Ask a person instead"}</button>
    </div>
  </div>;
}

// ---------------------------------------------------------------- A: refined panel
function DirA({ view, m, draft, setDraft, send }: Body) {
  const { phase, n, waiting, stopped } = m;
  const asked = phase === "streaming" || phase === "answered" || phase === "error" || phase === "handoff";
  const streaming = phase === "streaming";
  const text = streaming ? ANSWER.slice(0, n) : ANSWER;
  return <>
    <div className="al-scroll" role="log" aria-label="Conversation" aria-busy={streaming}>
      {!asked && <div className="al-a-start">
        <p className="al-a-intro">Questions about AI, your website, your store or an idea. Answers come from this site's guides and demos.</p>
      </div>}
      {asked && <article className="al-turn">
        <h3 className="al-asked"><span className="al-sr">You asked: </span>{Q}</h3>
        {phase === "error" ? <ErrorBlock onRetry={() => m.start()} onPerson={() => m.setPhase("handoff")} /> :
         phase === "handoff" ? <Handoff dir="a" onBack={() => m.setPhase("answered")} /> :
         <div className="al-answer">
          {waiting ? <p className="al-working"><span className="al-tick" aria-hidden="true" />Reading the AI &amp; automation guides</p>
            : <Prose text={text} caret={streaming} />}
          {stopped && <p className="al-stopped">Stopped. This answer is incomplete. <button type="button" className="al-inline" onClick={() => m.start()}>Try again</button></p>}
          {phase === "answered" && !stopped && <>
            <div className="al-sources">
              <p className="al-label">From this site</p>
              <ol>{SOURCES.map((s, i) => <li key={s.href}><Link to={s.href}><span className="al-num">{i + 1}</span><span className="al-src-kind">{s.kind}</span><span className="al-src-title">{s.title}</span><span className="al-src-line">{s.line}</span></Link></li>)}</ol>
            </div>
            <div className="al-next">
              <p className="al-label">Next step</p>
              <div className="al-pair al-pair-sm">
                <Link className="al-btn al-btn-fill al-btn-sm" to="/tools/invoice-chasing">Try the invoice demo <span aria-hidden="true">→</span></Link>
                <button type="button" className="al-btn al-btn-line al-btn-sm" onClick={() => m.setPhase("handoff")}>Send this to Charlie</button>
              </div>
            </div>
            <div className="al-follow"><p className="al-label">Ask next</p>{NEXT.map(q => <button key={q} type="button" onClick={() => send(q)}>{q}</button>)}</div>
            <div className="al-tools"><button type="button">Copy</button><button type="button">Shorter</button><button type="button" onClick={() => m.setPhase("empty")}>Start over</button></div>
          </>}
        </div>}
      </article>}
    </div>
    <form className="al-a-compose" onSubmit={e => { e.preventDefault(); send(draft); }}>
      <div className="al-box">
        <Grow id={`al-in-a-${view}`} label="Your question" value={draft} onChange={setDraft} onSend={() => send(draft)} placeholder={asked ? "Ask a follow-up" : "e.g. I run a bakery. Where would AI actually help?"} />
        {streaming ? <button type="button" className="al-send" onClick={m.stop} aria-label="Stop the answer"><StopIcon /></button>
          : <button type="submit" className="al-send" disabled={!draft.trim()} aria-label="Ask"><Arrow /></button>}
      </div>
      {!asked && <div className="al-chips" aria-label="Example questions"><span className="al-label">Or try</span>{STARTERS_A.map(q => <button type="button" key={q} onClick={() => send(q)}>{q}</button>)}</div>}
      <p className="al-fine">Written by AI from this site's pages. It can be wrong. <button type="button" className="al-inline" onClick={() => m.setPhase("handoff")}>Talk to a person</button></p>
    </form>
  </>;
}

// ---------------------------------------------------------------- B: guided start
const WHO = ["A small business", "A nonprofit", "An idea for a product", "Just looking"];
const MIND = ["Hours lost to admin", "Getting found online", "Customers coming back", "Selling online", "Where AI fits"];
function PlanBody({ n, streaming, dir }: { n: number; streaming: boolean; dir: Dir }) {
  // Sections fill in order; a section not reached yet shows its label and a
  // quiet placeholder line, so the structure is visible while text arrives.
  const starts = PLAN_TEXT.map((_, i) => PLAN_TEXT.slice(0, i).reduce((a, t) => a + t.length, 0));
  const part = (i: number) => { const t = PLAN_TEXT[i], start = starts[i], end = start + t.length; if (!streaming || n >= end) return { s: t, state: "done" as const }; if (n <= start) return { s: "", state: "wait" as const }; return { s: t.slice(0, n - start), state: "now" as const }; };
  const u = part(0);
  const steps = PLAN[1].steps.map((_, i) => part(i + 1));
  const k = part(4);
  const line = (p: { s: string; state: string }, full: ReactNode) => p.state === "wait" ? <span className="al-skel" aria-hidden="true" /> : p.state === "now" ? <>{p.s}<span className="al-caret" aria-hidden="true" /></> : full;
  const rail = dir === "c";
  return <div className={rail ? "al-brief" : "al-plan"}>
    <section><p className="al-label">{PLAN[0].label}</p><p className="al-understood">{line(u, PLAN[0].text)}</p></section>
    <section><p className="al-label">{PLAN[1].label}</p>
      <ol className="al-steps">{PLAN[1].steps.map(([t, d], i) => <li key={t}><span className="al-num">{i + 1}</span><div>{line(steps[i], <><strong>{t}</strong> {d}</>)}</div></li>)}</ol>
    </section>
    {rail && <section><p className="al-label">See it working</p>{streaming ? <span className="al-skel" aria-hidden="true" /> : <Demo />}</section>}
    <section><p className="al-label">{PLAN[2].label}</p><p>{line(k, PLAN[2].text)}</p></section>
  </div>;
}
function Demo() {
  return <Link className="al-demo" to="/tools/invoice-chasing">
    <span className="al-demo-kind">Demo · runs on this site</span>
    <span className="al-demo-title">Invoice-chasing agent</span>
    <span className="al-demo-line">Watch it find overdue invoices and draft a reminder for each, queued for your approval.</span>
    <span className="al-demo-go" aria-hidden="true">→</span>
  </Link>;
}
function DirB({ view, m, draft, setDraft, send }: Body) {
  const { phase, n, waiting } = m;
  const picked = phase !== "empty";
  const asked = phase === "streaming" || phase === "answered" || phase === "error" || phase === "handoff";
  const [who, setWho] = useState<string | null>(picked ? WHO[0] : null);
  const [mind, setMind] = useState<string | null>(picked ? MIND[0] : null);
  return <>
    <div className="al-scroll" role="log" aria-label="Conversation" aria-busy={phase === "streaming"}>
      {!asked && <div className="al-b-steps">
        <fieldset className="al-q">
          <legend><span className="al-num">1</span>What do you run?</legend>
          <div className="al-opts">{WHO.map(w => <button type="button" key={w} aria-pressed={who === w} onClick={() => setWho(w)}>{w}</button>)}</div>
        </fieldset>
        <fieldset className="al-q">
          <legend><span className="al-num">2</span>What's on your mind?</legend>
          <div className="al-opts">{MIND.map(w => <button type="button" key={w} aria-pressed={mind === w} onClick={() => setMind(w)}>{w}</button>)}</div>
        </fieldset>
      </div>}
      {asked && <article className="al-turn">
        <p className="al-context"><span>{WHO[0]}</span><span>{MIND[0]}</span></p>
        <h3 className="al-asked">Landscaping. Quotes and late invoices eat my evenings.</h3>
        {phase === "error" ? <ErrorBlock onRetry={() => m.start()} onPerson={() => m.setPhase("handoff")} /> :
         phase === "handoff" ? <Handoff dir="b" onBack={() => m.setPhase("answered")} /> : <>
          <p className="al-label al-plan-head">Your short plan</p>
          {waiting ? <p className="al-working"><span className="al-tick" aria-hidden="true" />Matching you to a guide and a demo</p> : <PlanBody n={n} streaming={phase === "streaming"} dir="b" />}
          {phase === "answered" && <>
            <div className="al-see"><p className="al-label">See it working</p><Demo /></div>
            <div className="al-pair al-pair-sm al-b-end">
              <button type="button" className="al-btn al-btn-fill al-btn-sm" onClick={() => m.setPhase("handoff")}>Send this plan to Charlie</button>
              <button type="button" className="al-btn al-btn-line al-btn-sm" onClick={() => m.setPhase("empty")}>Ask something else</button>
            </div>
          </>}
        </>}
      </article>}
    </div>
    <form className="al-b-compose" onSubmit={e => { e.preventDefault(); send(draft); }}>
      <div className="al-box">
        <Grow id={`al-in-b-${view}`} label={asked ? "Ask a follow-up" : "Say it in your own words"} value={draft} onChange={setDraft} onSend={() => send(draft)} placeholder={asked ? "Ask a follow-up" : who ? "One line about your business helps" : "Or just type your question"} />
        {phase === "streaming" ? <button type="button" className="al-send" onClick={m.stop} aria-label="Stop the answer"><StopIcon /></button>
          : <button type="submit" className="al-send" disabled={!draft.trim() && !mind} aria-label={mind && !asked ? "Get my plan" : "Ask"}>{mind && !asked && !draft.trim() ? <span className="al-send-word">Get my plan</span> : <Arrow />}</button>}
      </div>
      <p className="al-fine">Written by AI from this site's pages. It can be wrong. <button type="button" className="al-inline" onClick={() => m.setPhase("handoff")}>Talk to a person</button></p>
    </form>
  </>;
}

// ---------------------------------------------------------------- C: editorial brief
function DirC({ view, m, draft, setDraft, send }: Body) {
  const { phase, n, waiting } = m;
  const asked = phase === "streaming" || phase === "answered" || phase === "error" || phase === "handoff";
  const EXAMPLES: [string, string][] = [["AI & automation", "Can AI chase my overdue invoices?"], ["Web design", "What does a new website cost, and how long does it take?"], ["Ecommerce", "How do I get customers to come back?"], ["New products", "I have an idea for an app. Where do I start?"]];
  return <>
    <div className="al-scroll" role="log" aria-label="Conversation" aria-busy={phase === "streaming"}>
      {!asked && <div className="al-c-start">
        <p className="al-label">Ask Madrona</p>
        <h2 className="al-c-h">What are you trying to figure out?</h2>
        <p className="al-c-lede">Tell us what you run and what is in the way. You get a short brief: what we understood, what we would do, and where to see it working.</p>
        <form className="al-c-compose al-c-compose-big" onSubmit={e => { e.preventDefault(); send(draft); }}>
          <div className="al-box">
            <Grow id={`al-in-c-${view}`} label="Your question" rows={2} value={draft} onChange={setDraft} onSend={() => send(draft)} placeholder="I run a… and I'm stuck on…" />
            <button type="submit" className="al-send al-send-wide" disabled={!draft.trim()}>Ask</button>
          </div>
          <p className="al-fine">Written by AI from this site's pages. It can be wrong. <button type="button" className="al-inline" onClick={() => m.setPhase("handoff")}>Talk to a person</button></p>
        </form>
        <ul className="al-c-examples" aria-label="Example questions">{EXAMPLES.map(([d, q]) => <li key={q}><button type="button" onClick={() => send(q)}><span>{d}</span>{q}</button></li>)}</ul>
      </div>}
      {asked && <article className="al-c-answer">
        <p className="al-label">You asked</p>
        <h2 className="al-c-q">{Q}</h2>
        {phase === "error" ? <ErrorBlock onRetry={() => m.start()} onPerson={() => m.setPhase("handoff")} /> :
         phase === "handoff" ? <Handoff dir="c" onBack={() => m.setPhase("answered")} /> :
         waiting ? <p className="al-working"><span className="al-tick" aria-hidden="true" />Reading the guides and demos that fit</p> : <>
          <PlanBody n={n} streaming={phase === "streaming"} dir="c" />
          {phase === "answered" && <div className="al-brief al-brief-end"><section><p className="al-label">Talk to a person</p>
            <div><p>If you want a read on your own week, send this brief to Charlie. He replies within two business days.</p>
            <div className="al-pair al-pair-sm"><button type="button" className="al-btn al-btn-fill al-btn-sm" onClick={() => m.setPhase("handoff")}>Send this brief</button><Link className="al-btn al-btn-line al-btn-sm" to="/services/ai-operations">How we start <span aria-hidden="true">→</span></Link></div></div>
          </section></div>}
        </>}
      </article>}
    </div>
    {asked && <form className="al-c-compose" onSubmit={e => { e.preventDefault(); send(draft); }}>
      <div className="al-box">
        <Grow id={`al-in-c2-${view}`} label="Ask a follow-up" value={draft} onChange={setDraft} onSend={() => send(draft)} placeholder="Ask a follow-up, e.g. what would setup cost?" />
        {phase === "streaming" ? <button type="button" className="al-send" onClick={m.stop} aria-label="Stop the answer"><StopIcon /></button>
          : <button type="submit" className="al-send" disabled={!draft.trim()} aria-label="Ask"><Arrow /></button>}
      </div>
    </form>}
  </>;
}

// ---------------------------------------------------------------- D: Astra
function DirD({ view, m, draft, setDraft, send }: Body) {
  const { phase, n, waiting, stopped } = m;
  const asked = phase === "streaming" || phase === "answered" || phase === "error" || phase === "handoff";
  const streaming = phase === "streaming";
  return <>
    <div className="al-scroll" role="log" aria-label="Conversation" aria-busy={streaming}>
      {!asked && <p className="al-d-intro">{D.intro}</p>}
      {!asked && <form className="al-d-compose" onSubmit={e => { e.preventDefault(); send(draft); }}>
        <label className="al-field-label" htmlFor={`al-in-d-${view}`}>Your question</label>
        <div className="al-box">
          <Grow id={`al-in-d-${view}`} label="Your question" rows={2} value={draft} onChange={setDraft} onSend={() => send(draft)} placeholder={D.placeholder} />
        </div>
        <div className="al-d-row"><span className="al-help">Enter to ask. Shift+Enter for a new line.</span><button type="submit" className="al-btn al-btn-fill al-btn-sm" disabled={!draft.trim()}>Ask</button></div>
        <p className="al-fine">{D.disclosure} <button type="button" className="al-inline">About this chat</button> · <button type="button" className="al-inline" onClick={() => m.setPhase("handoff")}>Talk to a person</button></p>
      </form>}
      {!asked && <div className="al-d-starters"><p className="al-label">Or start here</p>{D.starters.map(q => <button type="button" key={q} onClick={() => send(q)}>{q}</button>)}</div>}
      {asked && <article className="al-turn">
        <div className="al-d-you"><p className="al-label">You</p><p>{D.q}</p></div>
        {phase !== "handoff" && <p className="al-label al-d-ai">Madrona AI</p>}
        {phase === "error" ? <ErrorBlock astra onRetry={() => m.start()} onPerson={() => m.setPhase("handoff")} /> :
         phase === "handoff" ? <Handoff dir="d" onBack={() => m.setPhase("answered")} /> :
         <div className="al-answer al-answer-d">
          {waiting ? <p className="al-working">Preparing an answer…</p> : <Prose text={streaming ? D.answer.slice(0, n) : D.answer} />}
          {stopped && <p className="al-stopped">Answer stopped. This response is incomplete. <button type="button" className="al-inline" onClick={() => m.start()}>Try again</button></p>}
          {phase === "answered" && !stopped && <>
            <div className="al-d-related"><p className="al-label">Related pages</p><Link to="/tools/invoice-chasing">Try the invoice-chasing demo <span aria-hidden="true">→</span></Link></div>
            <div className="al-d-next"><p className="al-label">Ask next</p><button type="button" onClick={() => send("What would setup involve?")}>What would setup involve?</button></div>
            <div className="al-tools"><button type="button">Copy answer</button></div>
          </>}
        </div>}
      </article>}
    </div>
    {asked && <form className="al-d-compose al-d-dock" onSubmit={e => { e.preventDefault(); send(draft); }}>
      <div className="al-box">
        <Grow id={`al-in-d2-${view}`} label="Your question" value={draft} onChange={setDraft} onSend={() => send(draft)} placeholder={D.placeholder} />
        {streaming ? <button type="button" className="al-btn al-btn-fill al-btn-sm" onClick={m.stop}>Stop</button>
          : <button type="submit" className="al-btn al-btn-fill al-btn-sm" disabled={!draft.trim()}>Ask</button>}
      </div>
    </form>}
  </>;
}

// ---------------------------------------------------------------- frames
type Body = { view: View; m: ReturnType<typeof useMock>; draft: string; setDraft: (v: string) => void; send: (q: string) => void };
const META: Record<Dir, { name: string; short: string }> = {
  a: { name: "Refined panel", short: "A" }, b: { name: "Guided start", short: "B" }, c: { name: "Editorial brief", short: "C" }, d: { name: "Astra: quiet working conversation", short: "D" },
};

function Stage({ dir, view, phase, solo }: { dir: Dir; view: View; phase: Phase; solo?: boolean }) {
  const total = dir === "d" ? D.answer.length : dir === "a" ? ANSWER.length : PLAN_LEN;
  const m = useMock(phase, total);
  const typed = dir === "d" ? D.q : dir === "b" ? "Landscaping. Quotes and late invoices eat my evenings." : "I run a landscaping company. Could AI help with quotes or chas";
  // On an error the question goes back in the box, as the error copy promises.
  const asked = dir === "d" ? D.q : dir === "b" ? "Landscaping. Quotes and late invoices eat my evenings." : Q;
  const initialDraft = phase === "typing" ? typed : phase === "error" ? asked : "";
  const [draft, setDraft] = useState(initialDraft);
  const send = useCallback((q: string) => { if (!q.trim() && dir !== "b") return; setDraft(""); m.start(); }, [m, dir]);
  const body = { view, m, draft, setDraft, send };
  const Dirn = { a: DirA, b: DirB, c: DirC, d: DirD }[dir];
  const content = <Dirn {...body} />;
  const head = <header className="al-head">
    <p className="al-title">Ask Madrona {dir !== "d" && <span className="al-beta">Beta</span>}</p>
    {dir === "d" && <button type="button" className="al-inline al-d-person" onClick={() => m.setPhase("handoff")}>Talk to a person</button>}
    <div className="al-head-tools">
      {view === "panel" && <button type="button" className="al-icon" aria-label="Open full page"><Expand /></button>}
      {view === "panel" && <button type="button" className="al-icon" aria-label="Close Ask Madrona"><Close /></button>}
    </div>
  </header>;
  return <div className={`al-stage al-${dir} al-v-${view} al-p-${m.phase} ${solo ? "is-solo" : ""}`}>
    <Status phase={m.phase} waiting={m.waiting} stopped={m.stopped} />
    {view === "panel" ? <>
      <div className="al-mockpage" aria-hidden="true">
        <div className="al-mp-nav"><span className="al-mp-logo">MADRONA</span><span className="al-mp-links"><i>Services</i><i>Apps</i><i>Resources</i><i>About</i><b>Tell us about your project</b></span></div>
        <p className="al-mp-kicker">Services</p><p className="al-mp-h">Four areas.<br /><span>One senior team.</span></p>
        <div className="al-mp-rows">{["AI & automation", "Branding & web design", "Ecommerce & loyalty", "App & product development"].map(r => <div key={r}><i>{r}</i><span /></div>)}</div>
      </div>
      <div className="al-scrim" aria-hidden="true" />
      <section className="al-panel" role="dialog" aria-label="Ask Madrona">{head}{content}</section>
    </> : <div className="al-page">
      <div className="al-page-nav" aria-hidden="true"><span className="al-mp-logo">MADRONA</span><span className="al-mp-links"><i>Services</i><i>Apps</i><i>Resources</i><b>Tell us about your project</b></span></div>
      <div className="al-page-grid">
        {dir !== "c" && <aside className="al-page-rail">
          <p className="al-label">Ask Madrona <span className="al-beta">Beta</span></p>
          <h1>{dir === "d" ? "What are you working on?" : dir === "b" ? "Two taps, then a short plan." : "Ask about your business, your idea, or AI."}</h1>
          <p>{dir === "d" ? D.intro : dir === "b" ? "Tell us what you run and what is on your mind. You get a short plan and the demo or guide on this site that fits." : "Short, honest answers that point to the guide, demo or service on this site that goes deeper."}</p>
          <p className="al-fine">Written by AI from this site's pages. It can be wrong. <button type="button" className="al-inline" onClick={() => m.setPhase("handoff")}>Talk to a person</button></p>
        </aside>}
        <section className="al-page-main" aria-label="Ask Madrona">{content}</section>
      </div>
    </div>}
  </div>;
}

function Option({ dir, idea, bets, risk, transfer }: { dir: Dir; idea: string; bets: string; risk: string; transfer: string }) {
  const [phase, setPhase] = useState<Phase>("empty");
  const [view, setView] = useState<View>("panel");
  const [key, setKey] = useState(0);
  return <section className="al-option" aria-labelledby={`al-opt-${dir}`}>
    <div className="al-option-rail">
      <p className="al-kicker">Option {META[dir].short}</p>
      <h2 id={`al-opt-${dir}`}>{META[dir].name}</h2>
      <p>{idea}</p>
      <dl><dt>Bets on</dt><dd>{bets}</dd><dt>Risk</dt><dd>{risk}</dd><dt>Food bank</dt><dd>{transfer}</dd></dl>
      <p className="al-open">Full screen: <a href={`?solo=1&d=${dir}&v=panel&s=${phase}`}>panel</a> · <a href={`?solo=1&d=${dir}&v=page&s=${phase}`}>page</a></p>
    </div>
    <div className="al-option-stage">
      <div className="al-controls">
        <div className="al-seg" role="group" aria-label="State">{PHASES.map(p => <button key={p} type="button" aria-pressed={phase === p} onClick={() => { setPhase(p); setKey(k => k + 1); }}>{PHASE_LABEL[p]}</button>)}</div>
        <div className="al-seg" role="group" aria-label="Surface">{(["panel", "page"] as View[]).map(v => <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>{v === "panel" ? "Panel" : "Full page"}</button>)}</div>
      </div>
      <Stage key={`${key}-${view}`} dir={dir} view={view} phase={phase} />
    </div>
  </section>;
}

const CONCEPT_INFO: Record<Concept, { name: string; line: string }> = {
  a1: { name: "A1 · The answer does something", line: "A short answer, then the demo it names opens right there: three overdue invoices, a drafted reminder, approve." },
  a2: { name: "A2 · It works with you", line: "Fit the answer to you in place (a nonprofit, what it would cost, shorter), get asked back when the question is vague, and carry it to Charlie as a brief." },
  a3: { name: "A3 · The one-page plan", line: "A real question resolves into a tiny plan set as type: what to hand over, what stays with you, what it would take. Email it to yourself." },
};

function Seg<T extends string>({ label, value, options, onChange, names }: { label: string; value: T; options: T[]; onChange: (v: T) => void; names?: Record<string, string> }) {
  return <div className="al-seg" role="group" aria-label={label}>{options.map(o => <button key={o} type="button" aria-pressed={value === o} onClick={() => onChange(o)}>{names?.[o] ?? o.toUpperCase()}</button>)}</div>;
}

// The live panel as it ships today, in a frame, opened on load.
function LivePanel() {
  const ref = useRef<HTMLIFrameElement>(null);
  const onLoad = () => { const w = ref.current?.contentWindow; if (w) window.setTimeout(() => w.dispatchEvent(new CustomEvent("madrona:ask", { detail: {} })), 400); };
  return <iframe ref={ref} className="al-live" title="The Ask panel as it ships today" src="/services/ai-operations" onLoad={onLoad} />;
}

// A real page of the site in a frame, optionally re-set in T2 by injecting
// public/lab/site-t2.css. The live pages themselves never change.
function SiteFrame({ path, t2, className }: { path: string; t2: boolean; className?: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const onLoad = () => {
    const doc = ref.current?.contentDocument; if (!doc) return;
    if (t2 && !doc.getElementById("lab-t2")) { const l = doc.createElement("link"); l.id = "lab-t2"; l.rel = "stylesheet"; l.href = "/lab/site-t2.css"; doc.head.appendChild(l); }
  };
  return <iframe ref={ref} className={className ?? "al-site"} title={`${path}${t2 ? " in T2" : " as it is today"}`} src={`${path}?theme=day`} onLoad={onLoad} />;
}

function RoundThree() {
  const [r, setR] = useState<Refinement | "base">("r1");
  const [phase, setPhase] = useState<RPhase>("empty");
  const [surface, setSurface] = useState<View>("panel");
  const [sky, setSky] = useState<Sky>("day");
  const [run, setRun] = useState(0);
  const pick = <T,>(set: (v: T) => void) => (v: T) => { set(v); setRun(x => x + 1); };
  const basePhase: PhaseX = phase === "focus" ? "empty" : phase === "demo" ? "answered" : phase as PhaseX;
  return <section className="al-row" aria-labelledby="al-r-h">
    <div className="al-row-rail"><p className="al-kicker">Round three · T2</p>
      <h2 id="al-r-h">{r === "base" ? "Baseline: the round-two panel in T2" : R_INFO[r].name}</h2>
      <p>{r === "base" ? "The A3 panel in T2 as it looked at the end of round two, for comparison." : R_INFO[r].line}</p>
      <p className="al-open"><a href={r === "base" ? `?solo=1&c=a3&t=t2&v=${surface}&s=${basePhase}` : `?solo=1&r=${r}&v=${surface}&s=${phase}&sky=${sky}`}>Open full screen</a></p></div>
    <div>
      <div className="al-controls">
        <Seg label="Refinement" value={r} options={["base", "r1", "r2", "r3"] as (Refinement | "base")[]} onChange={pick(setR)} names={{ base: "Baseline", r1: "R1 Type", r2: "R2 Mark", r3: "R3 Object" }} />
        <Seg label="Surface" value={surface} options={["panel", "page"] as View[]} onChange={pick(setSurface)} names={{ panel: "Panel", page: "Full page" }} />
        <Seg label="Sky" value={sky} options={["day", "dusk", "night"] as Sky[]} onChange={pick(setSky)} names={{ day: "Day", dusk: "Dusk", night: "Night" }} />
      </div>
      <div className="al-controls"><Seg label="State" value={phase} options={R_PHASES} onChange={pick(setPhase)} names={R_PHASE_LABEL} /></div>
      {r === "base" ? <StageX key={`b-${surface}-${basePhase}-${run}`} c="a3" t="t2" view={surface} phase={basePhase} />
        : <StageR key={`${r}-${surface}-${phase}-${sky}-${run}`} r={r} view={surface} phase={phase} sky={sky} />}
    </div>
  </section>;
}

function SiteInT2() {
  const [page, setPage] = useState<"home" | "article">("home");
  const path = page === "home" ? "/" : "/thinking/getting-started-with-ai";
  return <section className="al-row al-row-site" aria-labelledby="al-site-h">
    <div className="al-row-rail"><p className="al-kicker">Beyond the chat</p><h2 id="al-site-h">A real page in T2, beside today.</h2>
      <p>The live page in a frame, left as it is and right with only its type re-set in Atkinson Hyperlegible Next and the refined scale. The real pages do not change.</p>
      <div className="al-controls"><Seg label="Page" value={page} options={["home", "article"] as ("home" | "article")[]} onChange={setPage} names={{ home: "Home", article: "Article" }} /></div>
      <p className="al-open"><a href={`?site=${page}&set=today`}>Today, full screen</a> · <a href={`?site=${page}&set=t2`}>T2, full screen</a></p></div>
    <div className="al-site-pair">
      <figure><figcaption>Today</figcaption><SiteFrame key={`${page}-a`} path={path} t2={false} /></figure>
      <figure><figcaption>In T2</figcaption><SiteFrame key={`${page}-b`} path={path} t2 /></figure>
    </div>
  </section>;
}

export default function AskLab() {
  const [params] = useSearchParams();
  const [concept, setConcept] = useState<Concept>("a1");
  const [type, setType] = useState<TypeSys>("t1");
  const [phaseX, setPhaseX] = useState<PhaseX>("answered");
  const [surface, setSurface] = useState<View>("panel");
  const [run, setRun] = useState(0);
  if (params.get("solo") && params.get("c")) {
    return <div className="al-root al-solo"><LabMeta title="Ask options (temp lab)" noindex />
      <StageX c={params.get("c") as Concept} t={(params.get("t") ?? "t0") as TypeSys} view={(params.get("v") ?? "panel") as View} phase={(params.get("s") ?? "empty") as PhaseX} solo /></div>;
  }
  if (params.get("solo") && params.get("r")) {
    return <div className="al-root al-solo"><LabMeta title="Ask options (temp lab)" noindex />
      <StageR r={params.get("r") as Refinement} view={(params.get("v") ?? "panel") as View} phase={(params.get("s") ?? "empty") as RPhase} sky={(params.get("sky") ?? "day") as Sky} solo /></div>;
  }
  if (params.get("site")) return <div className="al-root al-solo"><LabMeta title="Ask options (temp lab)" noindex /><SiteFrame className="al-site-full" path={params.get("site") === "article" ? "/thinking/getting-started-with-ai" : "/"} t2={params.get("set") === "t2"} /></div>;
  if (params.get("spec")) return <div className="al-root al-solo al-specs"><LabMeta title="Ask options (temp lab)" noindex /><Specimen t={params.get("spec") as TypeSys} /></div>;
  const dir = (params.get("d") ?? "a") as Dir;
  const view = (params.get("v") ?? "panel") as View;
  const phase = (params.get("s") ?? "empty") as Phase;
  if (params.get("solo")) return <div className="al-root al-solo"><LabMeta title="Ask options (temp lab)" noindex /><Stage dir={dir} view={view} phase={phase} solo /></div>;
  const pick = <T,>(set: (v: T) => void) => (v: T) => { set(v); setRun(r => r + 1); };
  return <div className="al-root">
    <LabMeta title="Ask options (temp lab)" noindex />
    <p className="al-temp" role="note">Temporary lab, not linked, not indexed. Every answer here is mocked and nothing is sent. Remove before merging.</p>
    <header className="al-intro">
      <div><p className="al-kicker">Ask Madrona · round three · 2026-12-06</p><h1>One panel, three refinements, in T2.</h1></div>
      <p>The type is chosen (T2, Atkinson Hyperlegible Next). Each refinement finds elegance in a different place: type, the mark, or the object. Switch the sky to check dusk and night. Type a question and press Enter; the up arrow brings back your last question and Esc closes the panel. Round two and the live panel are further down.</p>
    </header>
    <RoundThree />
    <SiteInT2 />
    <section className="al-row" aria-labelledby="al-live-h">
      <div className="al-row-rail"><p className="al-kicker">Today</p><h2 id="al-live-h">The live panel</h2><p>The panel as it ships, running in a frame on the AI and automation page.</p></div>
      <LivePanel />
    </section>
    <section className="al-row" aria-labelledby="al-x-h">
      <div className="al-row-rail"><p className="al-kicker">Take two</p><h2 id="al-x-h">{CONCEPT_INFO[concept].name}</h2><p>{CONCEPT_INFO[concept].line}</p>
        <p className="al-type-note"><b>{TYPE_INFO[type].name}.</b> {TYPE_INFO[type].families}. {TYPE_INFO[type].why}</p>
        <p className="al-open"><a href={`?solo=1&c=${concept}&t=${type}&v=${surface}&s=${phaseX}`}>Open full screen</a></p></div>
      <div>
        <div className="al-controls">
          <Seg label="Concept" value={concept} options={["a1", "a2", "a3"] as Concept[]} onChange={pick(setConcept)} />
          <Seg label="Type" value={type} options={["t0", "t1", "t2", "t3"] as TypeSys[]} onChange={pick(setType)} />
          <Seg label="Surface" value={surface} options={["panel", "page"] as View[]} onChange={pick(setSurface)} names={{ panel: "Panel", page: "Full page" }} />
        </div>
        <div className="al-controls"><Seg label="State" value={phaseX} options={PHASES_X} onChange={pick(setPhaseX)} names={PHASE_X_LABEL} /></div>
        <StageX key={`${concept}-${type}-${surface}-${phaseX}-${run}`} c={concept} t={type} view={surface} phase={phaseX} />
      </div>
    </section>
    <section className="al-specimens" aria-label="Type specimens">
      <div className="al-row-rail"><p className="al-kicker">Type</p><h2>Four type systems, at the sizes used.</h2></div>
      {(["t0", "t1", "t2", "t3"] as TypeSys[]).map(t => <Specimen key={t} t={t} />)}
    </section>
    <details className="al-earlier">
      <summary>Earlier options A to D (first round)</summary>
      <Option dir="a" idea="Keep the corner panel. Fix the order: the box to type in comes first, examples sit under it as chips, and an answer ends with numbered sources, one next step and a way to a person." bets="People arrive with a question already and want to ask it fast." risk="Still reads as a chat panel. The least change, so the least lift." transfer="Transfers well. The chips become tasks (Find food, Hours, What to bring) and the sources become the pantry pages." />
      <Option dir="b" idea="Open with two taps: what you run, and what is on your mind. The answer comes back as a short numbered plan with the one demo that fits." bets="Most visitors do not know what to ask a product studio. Choosing is easier than writing." risk="Two steps before value. A visitor with a sharp question has to skip past them." transfer="The strongest fit. Taps work in any language and on a shared screen: Shopper or Staff, then the task. Short plans read well translated." />
      <Option dir="c" idea="Treat an answer as a short brief, not a chat. A labeled rail carries the shape: what I understood, what I'd do, see it working, probably skip, talk to a person." bets="The answer is the product. Structure makes it feel senior and makes it easy to send on." risk="Heavier for a quick question. Needs the model to return the shape every time." transfer="Partly. The labeled rail suits staff answers (policy, steps, who to ask). Too much reading for shoppers on a phone." />
      <Option dir="d" idea="Astra's spec, built as written: a 460px panel and a full-screen phone dialog, three starters, a labeled You and Madrona AI turn, at most two related pages and one follow-up, Stop and retry, and an editable hand-off to the contact form." bets="Dependability and restraint over features." risk="Overlaps a lot with A. The quietest option, close to the current panel at a glance." transfer="Transfers well. Astra's own note: language choice before typing, right-to-left support, no saved chat on shared devices." />
    </details>
  </div>;
}
