import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import LabMeta from "../lab/LabMeta";
import MadronaLogo from "../lab/MadronaLogo";
import { SETUP_SPRINT } from "../../data/offer";
import { track } from "../../lib/analytics";
import {
  openerChips,
  chipShort,
  buildSequence,
  computeOpportunityReport,
  presetEvidence,
  pruneAnswers,
  isComplete,
  type AreaId,
  type ChipId,
  type OpportunityAnswers,
  type OpportunityReportData,
  type OppQuestion,
} from "./opportunityEngine";
import { encodeAnswers, decodeAnswers } from "./readLink";
import { suggestChips, type ChipSuggestion, type AssistStatus } from "../../assessment-ai/client";
import { OpportunityReport, CopyLink } from "./OpportunityReport";
import "../lab/signal-assessment.css";
import "./v3.css";
import "./where-to-start.css";
import "./opportunity-report.css";

// AI Opportunity Assessment (docs/redesign-2026-08/ai-opportunity-spec.md).
// The conversational frame; the engine (opportunityEngine.ts) owns every
// verdict. The result stage is addressable: `?r=` carries the answers, so a
// refresh or a pasted link lands on the same read (readLink.ts).
type Stage = { kind: "opener" } | { kind: "question"; index: number } | { kind: "result" };

const RAIL_PHASES = ["Your week", "Quick questions", "Your read"];
const COUNT_WORDS: Record<number, string> = { 2: "Two", 3: "Three", 4: "Four", 5: "Five", 6: "Six", 7: "Seven", 8: "Eight", 9: "Nine", 10: "Ten", 11: "Eleven", 12: "Twelve", 13: "Thirteen", 14: "Fourteen" };
const VALID_CHIPS: readonly ChipId[] = openerChips.map(c => c.chip);

// The opener lists the chips in four plain-language groups (2026-12-30: one
// flat list of fourteen read as a wall). Owner words, not the engine's
// module names. The digit keys follow this visual order.
const OPENER_GROUPS: { area: AreaId; label: string }[] = [
  { area: "money", label: "Money" },
  { area: "customers", label: "Customers" },
  { area: "words", label: "Writing and paperwork" },
  { area: "glue", label: "Everything in between" },
];
const OPENER_ORDER = OPENER_GROUPS.flatMap(g => openerChips.filter(c => c.area === g.area));
// A single-choice answer advances on its own after this beat, long enough to
// see the pick land.
const AUTO_ADVANCE_MS = 260;

// Merge a new chip set into the answers: keep what's answered, drop the
// areas that are no longer flagged, and pre-check the evidence rows the
// newly flagged chips already answer (an area with one chip never gets the
// evidence question, so the preset is its answer).
function mergeChips(prev: OpportunityAnswers, chips: ChipId[], otherText: string | undefined): OpportunityAnswers {
  const next = pruneAnswers({ ...prev, chips, otherText });
  const added = chips.filter(c => !prev.chips.includes(c));
  const presetAll = presetEvidence(chips) as Record<string, number[]>;
  const presetNew = presetEvidence(added) as Record<string, number[]>;
  const rec = next as unknown as Record<string, number[] | undefined>;
  for (const key of Object.keys(presetAll)) {
    const current = rec[key];
    if (current === undefined) rec[key] = presetAll[key];
    else if (presetNew[key]) rec[key] = Array.from(new Set([...current, ...presetNew[key]])).sort((x, y) => x - y);
  }
  return next;
}

function connectHref(report: OpportunityReportData, answers: OpportunityAnswers): string {
  const q = new URLSearchParams({ from: "ai-opportunities", read: report.title, chips: answers.chips.join(",") });
  if (report.nowChip) q.set("now", report.moves[0].move.headline);
  if (answers.otherText?.trim()) q.set("notes", answers.otherText.trim());
  return `/connect?${q.toString()}`;
}

export default function WhereToStart() {
  const [searchParams, setSearchParams] = useSearchParams();
  // A pasted or refreshed permalink restores the read at the result stage;
  // a partial code just prefills the opener.
  const restored = useRef(decodeAnswers(searchParams.get("r")));
  const restoredComplete = !!restored.current && isComplete(restored.current);
  const [stage, setStage] = useState<Stage>(restoredComplete ? { kind: "result" } : { kind: "opener" });
  const [chips, setChips] = useState<ChipId[]>(restored.current?.chips ?? []);
  const [answers, setAnswers] = useState<OpportunityAnswers>(restored.current ?? { chips: [] });
  const [otherText, setOtherText] = useState(restored.current?.otherText ?? "");
  const [assist, setAssist] = useState<{ status: AssistStatus | "pending" | "idle"; suggestions: ChipSuggestion[] }>({ status: "idle", suggestions: [] });
  const headingRef = useRef<HTMLHeadingElement>(null);
  const advanceTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(advanceTimer.current), []);

  // The sequence follows answers.chips, so history and sequence can't diverge.
  const sequence = useMemo(() => buildSequence(answers.chips), [answers.chips]);
  const showResult = stage.kind === "result";
  const question: OppQuestion | null = stage.kind === "question" ? sequence[stage.index] ?? null : null;

  // The report is computed once per answer set and shared by the card and
  // the rail. The permalink is the same answers, packed.
  const report = useMemo(() => (showResult ? computeOpportunityReport(answers) : null), [showResult, answers]);
  const code = useMemo(() => (showResult ? encodeAnswers(answers) : null), [showResult, answers]);
  const permalink = code ? `${window.location.origin}/ai-opportunities?r=${code}` : null;

  // Keep the URL honest: the result carries ?r=, every other stage doesn't.
  // replace, not push, so Back leaves the flow rather than stepping through it.
  useEffect(() => {
    const current = searchParams.get("r");
    if (code && current !== code) setSearchParams({ r: code }, { replace: true });
    else if (!code && current !== null) setSearchParams({}, { replace: true });
  }, [code, searchParams, setSearchParams]);

  const firstStage = useRef(true);
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    // Every screen opens at its top. Without this a phone stays wherever the
    // last screen left it, which is the foot of a longer page.
    if (firstStage.current) { firstStage.current = false; return; }
    window.scrollTo(0, 0);
  }, [stage]);

  const toggleChip = (id: ChipId) =>
    setChips((current) =>
      current.includes(id) ? current.filter((c) => c !== id) : [...current, id],
    );

  const begin = useCallback(() => {
    const text = otherText.trim() || undefined;
    setAnswers((a) => {
      const next = mergeChips(a, chips, text);
      // One chip needs no ranking question: it is the top chip.
      if (chips.length === 1) next.top = chips[0];
      return next;
    });
    setStage({ kind: "question", index: 0 });
    track("wts_start", { threads: chips.join(",") });
    // The free text becomes chip suggestions, never chips: the call runs in
    // the background and the visitor decides at the first question.
    if (text && assist.status === "idle") {
      setAssist({ status: "pending", suggestions: [] });
      suggestChips(text, chips, VALID_CHIPS).then(({ status, suggestions }) => {
        setAssist({ status, suggestions });
        track("wts_ai_assist", { mode: "chips", status, count: suggestions.length });
      });
    }
  }, [chips, otherText, assist.status]);

  // Adding a suggested chip mid-flow: it joins answers.chips (the sequence
  // follows), with its evidence row pre-checked like any other chip.
  const addSuggestedChip = useCallback((chip: ChipId) => {
    setChips((current) => (current.includes(chip) ? current : [...current, chip]));
    setAnswers((a) => (a.chips.includes(chip) ? a : mergeChips(a, [...a.chips, chip], a.otherText)));
    setAssist((s) => ({ ...s, suggestions: s.suggestions.filter((x) => x.chip !== chip) }));
    track("wts_ai_assist", { mode: "chips", status: "added", chip });
  }, []);

  const answered = (q: OppQuestion | null): boolean =>
    !!q && (q.chipOptions
      ? !!answers.top && q.chipOptions.includes(answers.top)
      : q.multi
      ? ((answers[q.id] as number[] | undefined)?.length ?? 0) > 0
      : answers[q.id] !== undefined);

  const goNext = useCallback((skipped: boolean, current: OpportunityAnswers = answers) => {
    if (stage.kind !== "question") return;
    const q = sequence[stage.index];
    track("wts_question", { question: stage.index + 1, question_id: q.id, skipped });
    if (stage.index === sequence.length - 1) {
      const r = computeOpportunityReport(current);
      setStage({ kind: "result" });
      track("wts_complete", { threads: current.chips.join(","), title: r.title, area: r.dominantArea, now: r.nowChip ?? "none" });
    } else {
      setStage({ kind: "question", index: stage.index + 1 });
    }
  }, [stage, sequence, answers]);

  // Multi questions toggle an index in an array (an exclusive option clears
  // the others and vice versa). Single questions store the pick and move on
  // by themselves: one tap per answer, no separate Continue.
  const pick = useCallback((q: OppQuestion, i: number) => {
    if (q.multi) {
      setAnswers((a) => {
        const current = (a[q.id] as number[] | undefined) ?? [];
        let next: number[];
        if (current.includes(i)) next = current.filter((n) => n !== i);
        else if (q.exclusive === i) next = [i];
        else next = [...current.filter((n) => n !== q.exclusive), i];
        return { ...a, [q.id]: next.length ? next : undefined };
      });
      return;
    }
    const next: OpportunityAnswers = { ...answers, [q.id]: q.chipOptions ? q.chipOptions[i] : i };
    setAnswers(next);
    window.clearTimeout(advanceTimer.current);
    advanceTimer.current = window.setTimeout(() => goNext(false, next), AUTO_ADVANCE_MS);
  }, [answers, goNext]);

  const advance = useCallback(() => {
    if (stage.kind !== "question" || !answered(sequence[stage.index])) return;
    window.clearTimeout(advanceTimer.current);
    goNext(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, sequence, answers, goNext]);

  // The closers can be skipped: the answer clears (so a stale pick from an
  // earlier pass can't linger) and the read simply says less.
  const skip = useCallback(() => {
    if (!question?.skippable) return;
    window.clearTimeout(advanceTimer.current);
    setAnswers((a) => ({ ...a, [question.id]: undefined }));
    goNext(true);
  }, [question, goNext]);

  const back = useCallback(() => {
    if (stage.kind !== "question") return;
    window.clearTimeout(advanceTimer.current);
    if (stage.index === 0) setStage({ kind: "opener" });
    else setStage({ kind: "question", index: stage.index - 1 });
  }, [stage]);

  const retake = useCallback(() => {
    setChips([]);
    setAnswers({ chips: [] });
    setOtherText("");
    setAssist({ status: "idle", suggestions: [] });
    setStage({ kind: "opener" });
    track("wts_retake");
  }, []);

  // Keyboard: digits pick, Enter continues; stays out of the way of typing,
  // of modifier chords, and of buttons (Enter on a focused button is a click).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        if (e.key === "Enter" && e.target.type !== "email") {
          e.preventDefault();
          if (stage.kind === "opener") { if (chips.length) begin(); }
          else advance();
        }
        return;
      }
      if (e.key === "Enter" && e.target instanceof HTMLButtonElement) return;
      const digit = /^[1-9]$/.test(e.key) ? Number(e.key) : 0;
      if (stage.kind === "opener") {
        if (digit && digit <= OPENER_ORDER.length) toggleChip(OPENER_ORDER[digit - 1].chip);
        if (e.key === "Enter" && chips.length) begin();
        return;
      }
      if (stage.kind === "question" && question) {
        if (digit && digit <= question.options.length) pick(question, digit - 1);
        if (e.key === "Enter") { e.preventDefault(); advance(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stage, question, chips, begin, advance, pick]);

  const activePhase = stage.kind === "opener" ? 0 : stage.kind === "question" ? 1 : 2;
  const pendingSuggestions = stage.kind === "question" && stage.index === 0
    ? assist.suggestions.filter((s) => !answers.chips.includes(s.chip))
    : [];

  return <div className={`sa wts-sa${showResult ? " sa--result" : ""}${stage.kind === "opener" ? " sa--intro" : ""}`}>
    <LabMeta title="AI Opportunity Assessment · a free 2-minute read · Madrona Product Studio" />
    <div className="sa-shell">
      <header className="sa-top">
        <a className="m2-skip" href="#main">Skip to content</a>
        <span className="sa-top-title-wrap">
          <Link to="/" className="sa-wordmark" aria-label="Madrona Product Studio home">
            <MadronaLogo variant="horizontal-reversed" decorative />
          </Link>
          <span className="sa-top-title">AI opportunity assessment</span>
        </span>
        {showResult ? (
          <p className="sa-complete">
            <i aria-hidden="true"><svg viewBox="0 0 10 10"><path d="M2 5.2 4.2 7.4 8 3" /></svg></i>
            Read complete
          </p>
        ) : (
          <nav className="sa-phases" aria-label="Progress">
            {RAIL_PHASES.map((title, i) => {
              const done = i < activePhase;
              const active = i === activePhase;
              return <span key={title} className={`sa-phase${active ? " is-active" : ""}${done ? " is-done" : ""}`} aria-current={active ? "step" : undefined}>
                <i aria-hidden="true">{done && <svg viewBox="0 0 10 10"><path d="M2 5.2 4.2 7.4 8 3" /></svg>}</i>
                <span className="sa-phase-title">{title}<span className="sr-only">{done ? ", done" : active ? ", current" : ""}</span></span>
              </span>;
            })}
            {/* Phones collapse the phases to dots; this names the current one. */}
            <span className="sa-phase-now" aria-hidden="true">{activePhase + 1} of {RAIL_PHASES.length} · {RAIL_PHASES[activePhase]}</span>
          </nav>
        )}
      </header>

      <div className="sa-body">
        <main id="main" className="sa-work wts-work">
          {stage.kind === "opener" && (
            <section className="sa-question sa-enter wts-island" aria-labelledby="wts-q">
              <p className="sa-count"><em>AI opportunity assessment</em><span aria-hidden="true"> · </span>Beta</p>
              <h1 id="wts-q" ref={headingRef} tabIndex={-1}>Where does your week actually go?</h1>
              <p className="sa-support">Tick everything that eats real time. A couple of quick questions follow, then you get a short plan for where AI can help. Free, about two minutes, no email.</p>
              <div className="sa-answers" role="group" aria-labelledby="wts-q">
                {OPENER_GROUPS.map((group) => <Fragment key={group.area}>
                  <span className="wts-or wts-group">{group.label}</span>
                  {openerChips.filter((item) => item.area === group.area).map((item) => {
                    const selected = chips.includes(item.chip);
                    return <button key={item.chip} type="button" role="checkbox" aria-checked={selected} className={`sa-answer${selected ? " is-selected" : ""}`} onClick={() => toggleChip(item.chip)}>
                      <span className="wts-ctl wts-ctl--check" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M2.5 6.4 5 8.9 9.6 3.4" /></svg></span>
                      <span className="sa-answer-label">{item.label}</span>
                    </button>;
                  })}
                </Fragment>)}
              </div>
              <label className="wts-freetext">
                <span>Anything else? (optional)</span>
                <input
                  type="text"
                  maxLength={200}
                  placeholder="Something that eats your week and isn't listed"
                  value={otherText}
                  onChange={(e) => setOtherText(e.target.value)}
                />
              </label>
              <div className="sa-nav">
                <p className="sa-meta" aria-live="polite">{chips.length ? `${chips.length} ticked` : "Tick at least one to continue."}</p>
                <button className="sa-primary" disabled={!chips.length} onClick={begin}>Continue <span aria-hidden="true">→</span></button>
              </div>
            </section>
          )}

          {question && stage.kind === "question" && (
            <section key={`${question.id}-${stage.index}`} className="sa-question sa-enter wts-island" aria-labelledby="wts-q">
              <p className="sa-count"><em>Question {stage.index + 1} of {sequence.length}</em>{question.skippable && <span className="wts-optional"> · optional</span>}</p>
              <h1 id="wts-q" ref={headingRef} tabIndex={-1}>{question.question}</h1>
              {question.support && <p className="sa-support">{question.support}</p>}
              {(assist.status === "pending" || pendingSuggestions.length > 0) && stage.index === 0 && (
                <div className="wts-assist" aria-live="polite">
                  {assist.status === "pending" && !pendingSuggestions.length
                    ? <p className="wts-assist-line"><span className="wts-assist-dot" aria-hidden="true" /> Reading what you wrote…</p>
                    : pendingSuggestions.map((s) => (
                      <p key={s.chip} className="wts-assist-line">
                        <span>Sounds like: <b>{chipShort[s.chip]}</b>. Add it?</span>
                        <button type="button" className="wts-assist-add" onClick={() => addSuggestedChip(s.chip)}>Add</button>
                      </p>
                    ))}
                </div>
              )}
              <div className="sa-answers" role="group" aria-labelledby="wts-q">
                {question.options.map((option, i) => {
                  const selected = question.chipOptions
                    ? answers.top === question.chipOptions[i]
                    : question.multi
                    ? ((answers[question.id] as number[] | undefined) ?? []).includes(i)
                    : answers[question.id] === i;
                  // Honest controls: multi rows are checkboxes; single
                  // rows are toggle buttons (aria-pressed), each a tab
                  // stop, no arrow-key contract to fake.
                  return <Fragment key={option}>
                    {question.exclusive === i && <span className="wts-or" aria-hidden="true">or</span>}
                    {question.multi
                      ? <button type="button" role="checkbox" aria-checked={selected} className={`sa-answer${selected ? " is-selected" : ""}`} onClick={() => pick(question, i)}>
                        <span className="wts-ctl wts-ctl--check" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M2.5 6.4 5 8.9 9.6 3.4" /></svg></span>
                        <span className="sa-answer-label">{option}</span>
                      </button>
                      : <button type="button" aria-pressed={selected} className={`sa-answer${selected ? " is-selected" : ""}`} onClick={() => pick(question, i)}>
                        <span className="wts-ctl wts-ctl--radio" aria-hidden="true" />
                        <span className="sa-answer-label">{option}</span>
                      </button>}
                  </Fragment>;
                })}
              </div>
              <div className="sa-nav">
                <button className="sa-back" onClick={back}>← Back</button>
                <span className="wts-nav-right">
                  {question.skippable && <button className="sa-back wts-skip" onClick={skip}>{stage.index === sequence.length - 1 ? "Skip to my read" : "Skip"}</button>}
                  {/* Single-choice answers advance on the tap; Continue is
                      for multi-select, and for a question you came back to. */}
                  {(question.multi || answered(question)) && <button className="sa-primary" disabled={!answered(question)} onClick={advance}>{stage.index === sequence.length - 1 ? "See my read" : "Continue"} <span aria-hidden="true">→</span></button>}
                </span>
              </div>
            </section>
          )}

          {showResult && report && permalink && code && (
            <ResultStage report={report} answers={answers} code={code} permalink={permalink} onRetake={retake} />
          )}
        </main>
      </div>

      <footer className="sa-site-foot">
        <p>A free read from Madrona Product Studio, PNW, USA</p>
        <nav aria-label="Madrona site">
          <Link to="/">madronaproduct.com</Link>
          <Link to="/services">How we help</Link>
          <Link to="/connect">Tell us about your project</Link>
        </nav>
      </footer>
    </div>
  </div>;
}

function ResultStage({ report, answers, code, permalink, onRetake }: {
  report: OpportunityReportData;
  answers: OpportunityAnswers;
  code: string;
  permalink: string;
  onRetake: () => void;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  // "Email me this read": optional, once, nothing else. The server rebuilds
  // the read from the permalink code, so the form only carries an address.
  const [email, setEmail] = useState("");
  const [mail, setMail] = useState<{ state: "idle" | "sending" | "sent" | "error"; note?: string }>({ state: "idle" });
  const honeypot = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const sendRead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mail.state === "sending") return;
    setMail({ state: "sending" });
    try {
      const res = await fetch("/api/read", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: email.trim(), r: code, company: honeypot.current?.value ?? "" }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok && body.ok) {
        setMail({ state: "sent" });
        track("wts_email_read", { status: "sent" });
      } else {
        setMail({ state: "error", note: typeof body.error === "string" ? body.error : "Something went wrong. Use Copy link to keep this read." });
        track("wts_email_read", { status: "error", code: res.status });
      }
    } catch {
      setMail({ state: "error", note: "Couldn't reach the server. Use Copy link to keep this read." });
      track("wts_email_read", { status: "error", code: 0 });
    }
  };

  // One column (2026-12-30): a headline, the plan, then the two things a
  // person can do with it. The earlier page split the read across a rail and
  // a card and said most of it twice.
  const count = report.moves.length;
  const ticked = count + report.also.length;
  const say = (n: number) => COUNT_WORDS[n] ?? String(n);
  const headline = count > 1
    ? `${say(count)} things to hand to AI, in order.`
    : count === 1 ? "One thing to hand to AI." : report.title;
  const sub = !count
    ? report.overall.note
    : ticked > count
    ? `You ticked ${say(ticked).toLowerCase()} things that eat your week. These ${say(count).toLowerCase()} come first, one for each part of the business, starting with the one that costs you the most time.`
    : count > 1
    ? `You ticked ${say(count).toLowerCase()} things that eat your week. This is the order we'd take them in, starting with the one that costs you the most time.`
    : "You ticked one thing that eats your week. Here is how AI takes it on.";
  return <section className="sa-result sa-enter wts-result" aria-labelledby="wts-r">
    {/* The document's toolbar: what you can do with the report, above it. */}
    <div className="wts-docbar">
      <p><b>Your report is ready.</b> Save it, or send it to yourself.</p>
      <div className="wts-docbar-actions">
        <button type="button" className="wts-docbar-primary" onClick={() => { track("wts_keep"); window.print(); }}>Save as PDF <span aria-hidden="true">↓</span></button>
        <button type="button" onClick={() => { emailRef.current?.scrollIntoView({ block: "center" }); emailRef.current?.focus({ preventScroll: true }); }}>Email it to me</button>
        <CopyLink permalink={permalink} />
      </div>
    </div>
    <div className="v3 wts-card"><OpportunityReport data={report} permalink={permalink} headline={headline} summary={sub} headingRef={headingRef} /></div>

    <div className="wts-next">
      <div className="wts-next-col">
        <p className="wts-rail-label">Send it to us</p>
        <p className="wts-next-line">Send us this report with a short note and we reply within two business days.{count > 0 && <> The {SETUP_SPRINT.name} gets step 1 running in four to six weeks, at a fixed price.</>}</p>
        <Link className="sa-primary" to={connectHref(report, answers)} onClick={() => track("wts_cta_click", { read: report.title, to: "/connect" })}>
          Send us this report <span aria-hidden="true">→</span>
        </Link>
        <Link className="wts-next-quiet" to={SETUP_SPRINT.href} onClick={() => track("wts_cta_click", { read: report.title, to: SETUP_SPRINT.href })}>See what the sprint includes <span aria-hidden="true">→</span></Link>
      </div>
      <div className="wts-next-col">
        <p className="wts-rail-label">Keep this report</p>
        {mail.state === "sent" ? (
          <p className="wts-mail-done" role="status">Sent. Check your inbox for the report and its link.</p>
        ) : (
          <form className="wts-mail" onSubmit={sendRead}>
            <label className="wts-mail-field">
              <span>Email it to me</span>
              <input ref={emailRef} type="email" name="email" autoComplete="email" required maxLength={200} placeholder="you@yourbusiness.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <input ref={honeypot} name="company" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="wts-hp" />
            <button type="submit" className="wts-mail-send" disabled={mail.state === "sending" || !email.trim()}>{mail.state === "sending" ? "Sending…" : "Send"}</button>
            <small role="status" className={mail.state === "error" ? "is-error" : undefined}>{mail.state === "error" ? mail.note : "Sent once. Nothing else, ever."}</small>
          </form>
        )}
        <p className="wts-mail-alt">Or use Copy link above. It opens this page again any time.</p>
      </div>
    </div>

    <div className="sa-retake-links wts-retake">
      <button className="sa-back" onClick={onRetake}>Start over</button>
    </div>
  </section>;
}
