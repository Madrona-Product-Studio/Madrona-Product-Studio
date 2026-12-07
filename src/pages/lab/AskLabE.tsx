// TEMP LAB (2026-12-06): A1, A2, A3 on option A's structure, in four type
// systems (T0 the site today, T1 to T3 new). Remove with AskLab.tsx.
//
// A1 "the answer does something": a short answer, then the matching demo
//    opens inline (three overdue invoices, a drafted reminder, approve).
// A2 "it works with you": refine the answer in place (a nonprofit, what it
//    would cost, shorter), ask back when the question is vague, and carry the
//    conversation to Charlie as a short brief.
// A3 "the one-page plan": the answer resolves into a tiny plan set as type,
//    with prices only from src/data/offer.ts, and "Email me this plan".
//
// Every answer is mocked; nothing here calls /api/ask or sends anything.
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import "./ask-lab-fonts.css";
import "./ask-lab-e.css";

import { TYPE_INFO, type Concept, type PhaseX, type TypeSys } from "./askLabData";

// ---------------------------------------------------------------- copy
// Plain, specific, a point of view, short sentences ("we", per CLAUDE.md).
const Q = "I run a landscaping company. Could AI help with quotes or chasing invoices?";
const VAGUE = "Can AI help my business?";
const ANSWER = "**Yes for the invoices. We'd keep the quotes with you.**\n\nChasing late payments is the same few steps every week, so it's usually the easiest job to hand over. It drafts each reminder from your own records and waits for your okay.\n\nQuotes are different. They depend on what you saw on site, and a better template will likely save you more time there.";
// A1 and A3 keep the words short so the demo or the plan carries the answer.
const ANSWER_A1 = "**Yes for the invoices. Keep the quotes.**\n\nLate payments are the same few steps every week, so they're the easiest job to hand over. It drafts each reminder from your records and waits for your okay. Quotes depend on what you saw on site, so they stay with you.";
const ANSWER_A3 = "**Start with the invoices. Here's the short plan.**";
const BASE: Record<Concept, string> = { a1: ANSWER_A1, a2: ANSWER, a3: ANSWER_A3 };
const REFINED: Record<string, { label: string; text: string }> = {
  cost: { label: "what it would cost", text: "**Yes for the invoices. Keep the quotes.**\n\nLate payments are the same few steps every week, so they're the easiest job to hand over. It drafts each reminder from your records and waits for your okay.\n\nOn cost: most owners start with a $300 look at their week, credited if they go ahead. Invoice reminders are usually part of the first setup, from $1,500 and about two weeks. The exact price comes in writing, after a free first conversation." },
  nonprofit: { label: "a nonprofit", text: "**Same idea, with donors instead of invoices.**\n\nLapsed monthly gifts and unpaid pledges follow the same pattern: a few steps, every week, easy to let slide. It drafts the thank-you or the nudge, and you approve each one. Nonprofits get a reduced rate, worked out in the first conversation." },
  shorter: { label: "shorter", text: "**Invoices yes, quotes no.**\n\nReminders repeat every week, so hand them over and approve each one. Quotes need your eyes." },
};
const STARTERS = ["Can AI chase my overdue invoices?", "What would a new website cost?", "I have an app idea. Where do I start?"];
const INVOICES = [
  { who: "Bay Street Dental", amt: "$2,150", late: "31 days" },
  { who: "Hillcrest HOA", amt: "$1,240", late: "18 days" },
  { who: "R. Patel", amt: "$380", late: "9 days" },
  { who: "Greenline Cafe", amt: "$640", late: "6 days" },
];
const PLAN: [string, string][] = [
  ["Hand over first", "Overdue invoice reminders. Drafted from your records, approved by you, sent on a schedule."],
  ["Stays with you", "Quotes, and any customer who is upset or disputing a bill."],
  ["What it would take", "A $300 look at your week, credited if you go ahead. Then setup from $1,500, live in about two weeks."],
  ["Depends on", "Where your invoices live. One accounting system is the simple case. Three spreadsheets is not."],
];

// ---------------------------------------------------------------- text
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
    if (m) return <Link key={i} className="x-link" to={m[2]}>{m[1]}</Link>;
    return part;
  });
}
function Prose({ text, streaming }: { text: string; streaming?: boolean }) {
  const blocks = settle(text).trim().split(/\n{2,}/).filter(Boolean);
  return <>{blocks.map((b, i) => <p key={i} className="x-read x-settle">{inline(b)}{streaming && i === blocks.length - 1 && <span className="x-caret" aria-hidden="true" />}</p>)}</>;
}

// ---------------------------------------------------------------- mock stream
function useMock(initial: PhaseX, total: number) {
  const [phase, setPhase] = useState<PhaseX>(initial);
  const [n, setN] = useState(initial === "streaming" ? Math.round(total * 0.42) : total);
  const [live, setLive] = useState(false);
  const [stopped, setStopped] = useState(false);
  useEffect(() => {
    if (!live || phase !== "streaming") return;
    // Reading pace: about 60 characters a second, a word at a time.
    const t = window.setTimeout(() => { if (n >= total) { setPhase("answered"); setLive(false); } else setN(x => Math.min(total, x + 3)); }, 40);
    return () => window.clearTimeout(t);
  }, [live, phase, n, total]);
  const start = useCallback(() => { setStopped(false); setN(0); setPhase("streaming"); window.setTimeout(() => setLive(true), 600); }, []);
  const stop = useCallback(() => { setLive(false); setStopped(true); setPhase("answered"); }, []);
  return { phase, setPhase, n, start, stop, stopped, waiting: phase === "streaming" && n === 0 };
}
type Mock = ReturnType<typeof useMock>;

// The field: grows as you type; Enter sends, Shift+Enter is a new line, the
// up arrow in an empty field brings back the last question.
function Field({ id, value, onChange, onSend, onUp, busy, onStop, placeholder }: { id: string; value: string; onChange: (v: string) => void; onSend: () => void; onUp: () => void; busy: boolean; onStop: () => void; placeholder: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { const el = ref.current; if (!el) return; el.style.height = "auto"; el.style.height = `${Math.min(168, el.scrollHeight)}px`; }, [value]);
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); onSend(); }
    if (e.key === "ArrowUp" && !value) { e.preventDefault(); onUp(); }
  };
  return <div className="x-field">
    <textarea id={id} ref={ref} rows={1} value={value} maxLength={1000} placeholder={placeholder} aria-label="Your question" onChange={e => onChange(e.target.value)} onKeyDown={onKey} />
    {busy ? <button type="button" className="x-send" onClick={onStop} aria-label="Stop the answer"><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="4.5" y="4.5" width="7" height="7" rx="1" /></svg></button>
      : <button type="submit" className="x-send" disabled={!value.trim()} aria-label="Ask"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg></button>}
  </div>;
}

// ---------------------------------------------------------------- concept parts
// When the demo or plan unfolds, bring it into view once (not while text streams).
function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = window.setTimeout(() => el.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" }), 120);
    return () => window.clearTimeout(t);
  }, []);
  return ref;
}

function Demo({ approved, onApprove }: { approved: boolean; onApprove: () => void }) {
  const reveal = useReveal();
  const draftFor = approved ? INVOICES[1] : INVOICES[0];
  const name = approved ? "Maria" : "Dana";
  const job = approved ? "the fall cleanup" : "the spring cleanup";
  const num = approved ? "1038" : "1042";
  return <div className="x-unfold" ref={reveal}><div className="x-demo" aria-label="Invoice-chasing demo, sample data">
    <table className="x-inv">
      <caption className="x-read x-settle x-demo-lead">Here it is on four overdue invoices.</caption>
      <tbody>{INVOICES.map((v, i) => <tr key={v.who} className={(approved ? i === 1 : i === 0) ? "is-on" : ""}>
        <th scope="row" className="x-read">{v.who}</th><td className="x-fig">{v.amt}</td><td className="x-small x-quiet">{approved && i === 0 ? "Sent 9:14" : v.late}</td>
      </tr>)}</tbody>
    </table>
    <p className="x-small x-quiet x-draft-label">Drafted reminder to {draftFor.who}</p>
    <blockquote className="x-draft x-read">Hi {name}, a quick note that invoice {num} for {job} ({draftFor.amt}) is now {draftFor.late} past due. Could you take a look this week? Happy to resend it if it went astray. Thanks, Sam</blockquote>
    <div className="x-actions"><button type="button" className="x-btn" onClick={onApprove}>Approve and send</button><button type="button" className="x-textlink">Edit</button></div>
    {approved && <p className="x-small x-quiet x-settle" role="status">Bay Street Dental is done. Three to go. Sample data, nothing actually sent.</p>}
    {!approved && <p className="x-small x-quiet">Sample data. Nothing is sent.</p>}
  </div></div>;
}

function EmailPlan({ id }: { id: string }) {
  const reveal = useReveal();
  return <div ref={reveal}><form className="x-email x-settle" onSubmit={e => e.preventDefault()}>
    <label className="x-label" htmlFor={`${id}-plan`}>Where should we send it?</label>
    <div className="x-row"><input id={`${id}-plan`} className="x-input" type="email" autoComplete="email" placeholder="you@yourbusiness.com" /><button type="submit" className="x-btn">Send the plan</button></div>
    <p className="x-small x-quiet">One email with this plan. Nothing else, and no list.</p>
  </form></div>;
}

function PlanRows() {
  const reveal = useReveal();
  return <div className="x-unfold" ref={reveal}><dl className="x-plan">{PLAN.map(([k, v]) => <div key={k} className="x-plan-row"><dt className="x-label">{k}</dt><dd className="x-read">{v.split(/(\$[\d,]+)/).map((s, i) => /^\$/.test(s) ? <span key={i} className="x-fig">{s}</span> : s)}</dd></div>)}</dl></div>;
}

function Brief({ onBack }: { onBack: () => void }) {
  const [brief, setBrief] = useState("Runs a landscaping company. Asked whether AI could help with quotes and chasing invoices. Interested in invoice reminders first, and what it would cost.");
  return <form className="x-handoff" onSubmit={(e: FormEvent) => e.preventDefault()}>
    <p className="x-read">Charlie reads every note and replies within two business days. We wrote up your conversation as a short brief. Change anything you like.</p>
    <label className="x-label" htmlFor="x-brief">Your brief</label>
    <textarea id="x-brief" className="x-input" rows={4} value={brief} onChange={e => setBrief(e.target.value)} />
    <label className="x-label" htmlFor="x-email">Your email</label>
    <input id="x-email" className="x-input" type="email" autoComplete="email" placeholder="you@yourbusiness.com" />
    <div className="x-actions"><button type="submit" className="x-btn">Send to Charlie</button><button type="button" className="x-textlink" onClick={onBack}>Back</button></div>
    <p className="x-small x-quiet">Nothing is sent until you press send. Or write to <a className="x-textlink" href="mailto:hello@madronaproduct.com">hello@madronaproduct.com</a>.</p>
  </form>;
}

// ---------------------------------------------------------------- the conversation
function Conversation({ c, m, draft, setDraft, send, page, refine, setRefine }: { c: Concept; m: Mock; draft: string; setDraft: (v: string) => void; send: (q: string) => void; page?: boolean; refine: string | null; setRefine: (r: string | null) => void }) {
  const { phase, n, waiting, stopped } = m;
  const fresh = phase === "empty";
  const streaming = phase === "streaming";
  const question = phase === "askback" ? VAGUE : Q;
  const base = c === "a2" && phase === "expanded" && refine ? REFINED[refine].text : BASE[c];
  const text = streaming ? base.slice(0, n) : base;
  const done = phase === "answered" || phase === "expanded";
  const id = page ? "x-q-page" : "x-q-panel";
  const form = (dock: boolean) => <form className={dock ? "x-dock" : "x-start-form"} onSubmit={e => { e.preventDefault(); send(draft); }}>
    <Field id={id} value={draft} onChange={setDraft} onSend={() => send(draft)} onUp={() => setDraft(question)} busy={streaming} onStop={m.stop} placeholder={dock ? "Ask a follow-up" : "What do you run, and what's on your mind?"} />
    <p className="x-small x-quiet x-disclose">Written by AI, so check anything important. <button type="button" className="x-textlink" onClick={() => m.setPhase("handoff")}>Talk to a person</button></p>
  </form>;

  return <>
    <div className="x-scroll" role="log" aria-label="Conversation" aria-busy={streaming}>
      {fresh && <div className="x-start">
        <p className="x-read x-intro">A straight answer on AI, websites, online stores or a new idea, and the page here that goes deeper.</p>
        {form(false)}
        <ul className="x-starters">{STARTERS.map(q => <li key={q}><button type="button" className="x-read x-ask" onClick={() => send(q)}>{q}</button></li>)}</ul>
      </div>}

      {!fresh && <article className="x-turn">
        <h2 className="x-read x-question"><span className="x-sr">You asked: </span>{question}</h2>

        {phase === "handoff" ? (c === "a2" ? <Brief onBack={() => m.setPhase("answered")} /> : <form className="x-handoff" onSubmit={e => e.preventDefault()}>
          <p className="x-read">Charlie reads every note and replies within two business days. Your question is already in the note.</p>
          <label className="x-label" htmlFor={`${id}-note`}>Your note</label>
          <textarea id={`${id}-note`} className="x-input" rows={3} defaultValue={Q} />
          <label className="x-label" htmlFor={`${id}-email`}>Your email</label>
          <input id={`${id}-email`} className="x-input" type="email" autoComplete="email" placeholder="you@yourbusiness.com" />
          <div className="x-actions"><button type="submit" className="x-btn">Send note</button><button type="button" className="x-textlink" onClick={() => m.setPhase("answered")}>Back</button></div>
        </form>)

        : phase === "error" ? <div className="x-answer" role="alert">
          <p className="x-read">That one didn't come through. Your question is back in the box, so nothing is lost.</p>
          <p className="x-read"><button type="button" className="x-textlink" onClick={() => m.start()}>Try again</button>, or <button type="button" className="x-textlink" onClick={() => m.setPhase("handoff")}>send it to a person</button>.</p>
        </div>

        : phase === "askback" ? <div className="x-answer">
          <p className="x-read x-settle"><strong>It can. Where depends on the work.</strong></p>
          <p className="x-read x-settle">What do you run, and what takes most of your week?</p>
          <ul className="x-starters x-settle">{["A trades or service business", "A shop or an online store", "A nonprofit"].map(q => <li key={q}><button type="button" className="x-read x-ask" onClick={() => send(q)}>{q}</button></li>)}</ul>
        </div>

        : <div className="x-answer">
          {waiting ? <p className="x-small x-quiet x-thinking">Reading the AI and automation guides</p> : <Prose text={text} streaming={streaming} />}
          {stopped && <p className="x-small x-quiet">Stopped, so this answer is incomplete. <button type="button" className="x-textlink" onClick={() => m.start()}>Try again</button></p>}

          {done && !stopped && c === "a1" && <>
            <Demo approved={phase === "expanded"} onApprove={() => m.setPhase("expanded")} />
            <p className="x-small x-quiet x-source">From our invoice-chasing demo. <Link className="x-textlink" to="/tools/invoice-chasing">Open the full demo</Link></p>
          </>}

          {done && !stopped && c === "a2" && <>
            {phase === "expanded" && refine && <p className="x-small x-quiet x-settle">Adjusted for {REFINED[refine].label}. <button type="button" className="x-textlink" onClick={() => { setRefine(null); m.setPhase("answered"); }}>Undo</button></p>}
            <p className="x-small x-quiet x-refine-label">Fit it to you</p>
            <p className="x-read x-refine">{(["nonprofit", "cost", "shorter"] as const).map((k, i) => <span key={k}>{i > 0 && <span className="x-sep" aria-hidden="true"> · </span>}<button type="button" className={`x-textlink ${refine === k && phase === "expanded" ? "is-on" : ""}`} aria-pressed={refine === k && phase === "expanded"} onClick={() => { setRefine(k); m.setPhase("expanded"); }}>{k === "nonprofit" ? "For a nonprofit" : k === "cost" ? "Add the cost" : "Shorter"}</button></span>)}</p>
            <p className="x-small x-quiet x-source">From <Link className="x-textlink" to="/thinking/ai-tools-for-small-business#job-invoices">Can AI chase my overdue invoices?</Link> <button type="button" className="x-textlink x-charlie" onClick={() => m.setPhase("handoff")}>Send this to Charlie</button></p>
          </>}

          {done && !stopped && c === "a3" && <>
            <PlanRows />
            {phase === "expanded" ? <EmailPlan id={id} /> : <p className="x-read x-plan-end"><button type="button" className="x-textlink" onClick={() => m.setPhase("expanded")}>Email me this plan</button>, or <button type="button" className="x-textlink" onClick={() => m.setPhase("handoff")}>send it to Charlie</button>.</p>}
            <p className="x-small x-quiet x-source">Prices from our <Link className="x-textlink" to="/services/ai-operations">AI and automation page</Link>.</p>
          </>}
        </div>}
      </article>}
    </div>
    {!fresh && phase !== "handoff" && form(true)}
  </>;
}

// ---------------------------------------------------------------- the stage
export function StageX({ c, t, view, phase, solo }: { c: Concept; t: TypeSys; view: "panel" | "page"; phase: PhaseX; solo?: boolean }) {
  const m = useMock(phase, c === "a2" && phase === "expanded" ? REFINED.cost.text.length : BASE[c].length);
  const [draft, setDraft] = useState(phase === "error" ? Q : "");
  const [refine, setRefine] = useState<string | null>(phase === "expanded" && c === "a2" ? "cost" : null);
  const [open, setOpen] = useState(true);
  const launcher = useRef<HTMLButtonElement>(null);
  const send = useCallback((q: string) => { if (!q.trim()) return; setDraft(""); setRefine(null); m.start(); }, [m]);
  useEffect(() => {
    if (view !== "panel") return;
    const onKey = (e: globalThis.KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); window.setTimeout(() => launcher.current?.focus(), 0); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [view]);
  const status = m.waiting ? "Writing an answer" : m.phase === "answered" ? (m.stopped ? "Answer stopped" : "Answer ready") : m.phase === "error" ? "The answer did not come through" : "";
  const convo = (page?: boolean) => <Conversation c={c} m={m} draft={draft} setDraft={setDraft} send={send} page={page} refine={refine} setRefine={setRefine} />;
  return <div className={`x-stage x-v-${view} x-p-${m.phase} ${m.phase === "empty" ? "is-fresh" : "is-asked"} ${solo ? "is-solo" : ""}`} data-type={t} data-concept={c}>
    <p className="x-sr" role="status">{status}</p>
    {view === "panel" ? <>
      <div className="x-mock" aria-hidden="true">
        <div className="x-mock-nav"><span>MADRONA</span><span className="x-mock-links"><i>Services</i><i>Apps</i><i>Resources</i><i>About</i><b>Tell us about your project</b></span></div>
        <p className="x-mock-kicker">AI &amp; automation</p>
        <p className="x-mock-h">The invoices, inbox, and follow-up, <span>handled.</span> You just approve.</p>
        <p className="x-mock-p">We set AI up on the tools you already use, in about two weeks. It does the routine work; anything that matters waits for you.</p>
      </div>
      {open ? <>
        <div className="x-scrim" aria-hidden="true" />
        <section className="x-panel" role="dialog" aria-labelledby={`x-title-${c}-${t}`}>
          <header className="x-head">
            <p id={`x-title-${c}-${t}`} className="x-title">Ask Madrona</p>
            <Link className="x-textlink x-small x-full" to="/ask">Full page</Link>
            <button type="button" className="x-close" aria-label="Close Ask Madrona" onClick={() => setOpen(false)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg></button>
          </header>
          {convo()}
        </section>
      </> : <button ref={launcher} type="button" className="x-launch" onClick={() => setOpen(true)}>Ask</button>}
    </> : <div className="x-page">
      <div className="x-page-nav" aria-hidden="true"><span>MADRONA</span><span className="x-mock-links"><i>Services</i><i>Apps</i><i>Resources</i><i>About</i><b>Tell us about your project</b></span></div>
      <div className="x-spread">
        <aside className="x-rail">
          <p className="x-label">Ask Madrona, in beta</p>
          <h1 className="x-h1">Ask about your business, your idea, or AI.</h1>
          <p className="x-standfirst">A straight answer, and the guide or working demo on this site that goes deeper.</p>
        </aside>
        <section className="x-main" aria-label="Ask Madrona">{convo(true)}</section>
      </div>
    </div>}
  </div>;
}

// ---------------------------------------------------------------- specimens
export function Specimen({ t }: { t: TypeSys }) {
  const info = TYPE_INFO[t];
  return <section className="x-spec" data-type={t} aria-label={info.name}>
    <div className="x-spec-rail"><p className="x-label">{info.name}</p><p className="x-small x-quiet">{info.families}. {info.licence}.</p><p className="x-small x-quiet">{info.why}</p></div>
    <div className="x-spec-body">
      <p className="x-h1 x-spec-h">We help you figure out what to build, then build it.</p>
      <p className="x-read">Most owners already know AI matters. The hard part is knowing where to point it. We pick the few jobs worth handing over, set them up on the tools you already use, and <a className="x-link" href="#spec">teach you to run them</a>.</p>
      <p className="x-small x-quiet">Assessment <span className="x-fig">$300</span>, credited toward setup. Setup from <span className="x-fig">$1,500</span>. Live in about <span className="x-fig">2</span> weeks. Invoice <span className="x-fig">1042</span>, <span className="x-fig">31</span> days late.</p>
      <div className="x-actions"><button type="button" className="x-btn">Tell us about your project</button><span className="x-label">Label style</span></div>
    </div>
  </section>;
}
