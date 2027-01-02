// The Ask conversation as elements, for the /ask page (2026-11-28; R2 design
// 2026-12-06). The site-wide panel has its own reading layout now
// (src/ask-panel, 2027-01); both read the same stream. Never renders HTML
// from the model.
//
// Each exchange is the question, a line, and the answer: the answer's first
// paragraph a step larger (not bold), then the rest as reading text, a quiet
// line of the site pages it pointed to, and the suggested next questions as
// plain lines. While the answer is written, the line between question and
// answer is a single contour that draws itself; at rest it is a hairline.
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { placesIn, splitCosts, splitFollowUps, type Turn } from "../lib/askChat";
import { track } from "../lib/analytics";
import { classifyAnswer } from "../lib/askSignals";

export type Go = (href: string) => void;

// Bold (**like this**) as elements; site links ([label](/path)) read as their
// words here, and are listed once under the answer (Sources).
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g).filter(Boolean).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const m = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (m) return m[1];
    return part;
  });
}

// Paragraphs and lists. The first paragraph is the answer's opening line.
// Hold back an unfinished link or bold run (a stopped stream can end inside one).
function settle(text: string) {
  let t = text;
  const open = t.lastIndexOf("[");
  if (open >= 0 && !/\]\([^)]*\)/.test(t.slice(open))) t = t.slice(0, open);
  if ((t.match(/\*\*/g) ?? []).length % 2) t = t.replace(/\*\*(?!.*\*\*)/s, "");
  return t;
}
const LEAD_MAX = 160;

function Rendered({ text, writing }: { text: string; writing: boolean }) {
  const inl = (t: string) => inline(t);
  const blocks = settle(text).trim().split(/\n{2,}/).filter(Boolean);
  const isItem = (l: string) => /^\s*(-|\*|\d+\.)\s+/.test(l);
  const item = (l: string) => inl(l.replace(/^\s*(-|\*|\d+\.)\s+/, ""));
  return <>{blocks.map((block, i) => {
    const lines = block.split("\n").filter(Boolean);
    const caret = writing && i === blocks.length - 1 ? <span className="ask-caret" aria-hidden="true" /> : null;
    const ordered = lines.length > 0 && /^\s*\d+\./.test(lines[0]);
    const List = ordered ? "ol" : "ul";
    if (lines.length && lines.every(isItem)) return <List key={i}>{lines.map((l, j) => <li key={j}>{item(l)}{j === lines.length - 1 && caret}</li>)}</List>;
    const intro = lines.findIndex(isItem);
    if (intro > 0 && lines.slice(intro).every(isItem)) return <div key={i}><p>{inl(lines.slice(0, intro).join(" "))}</p><List>{lines.slice(intro).map((l, j) => <li key={j}>{item(l)}{j === lines.length - intro - 1 && caret}</li>)}</List></div>;
    if (i === 0) {
      // The opening sentence, a step larger and never bold; the rest of the
      // paragraph follows as reading text.
      // A long opening sentence stays reading size: a step up only reads as a
      // lead when it is short.
      const para = lines.join(" ");
      const m = para.match(/^(.{20,}?[.?!])(\*\*)?(?:\s+(.+))?$/s);
      const first = (m ? m[1] + (m[2] ?? "") : para).replace(/\*\*/g, "");
      const rest = m?.[3] ?? "";
      if (first.length > LEAD_MAX) return <p key={i}>{inl(para)}{caret}</p>;
      return <div key={i} className="ask-open"><p className="ask-lead">{inl(first)}{!rest && caret}</p>{rest && <p>{inl(rest.replace(/^\*\*\s*/, ""))}{caret}</p>}</div>;
    }
    return <p key={i}>{inl(lines.join(" "))}{caret}</p>;
  })}</>;
}

// The pages an answer pointed to, as one quiet line of links.
// Each page appears once per answer, here: the answer's text names the pages
// in plain words and this line carries the links (2026-12-06).
function Sources({ text, go }: { text: string; go: Go }) {
  const places = placesIn(text);
  if (!places.length) return null;
  return <p className="ask-sources">Read more: {places.map((p, i) => <span key={p.href}>
    {i > 0 && (i === places.length - 1 ? " and " : ", ")}
    <a className="ask-link" href={p.href} onClick={e => { e.preventDefault(); go(p.href); }}>{p.title}</a>
  </span>)}</p>;
}

// The single contour line (the site's topographic motif). It draws while an
// answer is being written; under reduced motion it is a still hairline.
export function Contour({ drawing }: { drawing: boolean }) {
  if (!drawing) return <hr className="ask-rule" />;
  return <svg className="ask-contour" viewBox="0 0 400 14" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 8 C 34 3, 62 3, 96 7 S 160 13, 204 9 S 270 2, 318 6 S 376 11, 400 7" pathLength={1} />
  </svg>;
}

// Was this answer useful? One tap, sent as an anonymous label with the
// answer's outcome (lib/askSignals.ts); no text leaves the page.
function Feedback({ text, pathname }: { text: string; pathname: string }) {
  const [sent, setSent] = useState<"up" | "down" | null>(null);
  const send = (value: "up" | "down") => { setSent(value); track("ask_feedback", { value, outcome: classifyAnswer(text), page: pathname }); };
  if (sent) return <p className="ask-feedback" role="status">Thanks. That helps us make Ask better.</p>;
  return <p className="ask-feedback"><span>Useful?</span>
    <button type="button" className="ask-textbtn" onClick={() => send("up")} aria-label="Yes, this answer was useful">Yes</button>
    <button type="button" className="ask-textbtn" onClick={() => send("down")} aria-label="No, this answer was not useful">No</button>
  </p>;
}

type ThreadProps = { turns: Turn[]; busy: boolean; ask: (q: string) => void; retry: () => void; person: () => void; go: Go; pathname: string };

export function AskThread({ turns, busy, ask, retry, person, go, pathname }: ThreadProps) {
  const pairs: { q: Turn; a?: Turn; index: number }[] = [];
  turns.forEach((t, i) => { if (t.role === "user") pairs.push({ q: t, a: turns[i + 1]?.role === "assistant" ? turns[i + 1] : undefined, index: i }); });
  return <>{pairs.map(({ q, a, index }, n) => {
    const last = n === pairs.length - 1;
    const writing = busy && last;
    const content = a?.content ?? "";
    const { body: withCosts, next } = splitFollowUps(content);
    // "Costs: name = price | …" (api/_lib/askCore.ts) is a line for the panel's cost block; here it is a short list.
    const { body, rows } = splitCosts(withCosts);
    const settled = !writing && a && !a.error && !a.stopped && content;
    return <article key={index} className={`ask-turn ${last ? "is-latest" : "is-earlier"}`} aria-label={`Question ${n + 1}`}>
      <p className="ask-who" aria-hidden="true">You</p>
      <h3 className="ask-q"><span className="ask-sr">You asked: </span>{q.content}</h3>
      <Contour drawing={writing} />
      <p className="ask-who" aria-hidden="true">Ask Madrona</p>
      <div className="ask-a">
        {writing && !content && <p className="ask-writing">Writing</p>}
        {a?.error ? <div className="ask-error" role="alert">
          <p>{content}</p>
          {last && <p className="ask-recover"><button type="button" className="ask-textbtn" onClick={retry}>Try again</button>, or <button type="button" className="ask-textbtn" onClick={person}>send it to a person</button>.</p>}
        </div> : content ? <Rendered text={body} writing={writing} /> : null}
        {!a?.error && !writing && rows.length > 0 && <ul className="ask-costs">{rows.map(r => <li key={r.name}>{r.name}: <strong>{r.price}</strong>{r.note && `, ${r.note.charAt(0).toLowerCase()}${r.note.slice(1)}`}</li>)}</ul>}
        {a?.stopped && <p className="ask-stopped">{content ? "Stopped, so this answer is incomplete." : "Stopped."} {last && <button type="button" className="ask-textbtn" onClick={retry}>Try again</button>}</p>}
        {settled && <div className="ask-after">
          <Sources text={body} go={go} />
          {last && <Feedback key={content.length} text={content} pathname={pathname} />}
          {last && next.length > 0 && <div className="ask-next">
            <p className="ask-small">You could also ask</p>
            <ul>{next.map(q2 => <li key={q2}><button type="button" onClick={() => { track("ask_followup", { page: pathname }); ask(q2); }}>{q2}</button></li>)}</ul>
          </div>}
        </div>}
      </div>
    </article>;
  })}</>;
}

// The question field: one ruled line that grows as you type. Enter asks,
// Shift+Enter is a new line, the up arrow in an empty field brings back the
// last question, and while an answer is written the button stops it.
type ComposerProps = { id: string; value: string; onChange: (v: string) => void; onSend: () => void; onUp: () => void; busy: boolean; onStop: () => void; placeholder: string; label: string };
export function Composer({ id, value, onChange, onSend, onUp, busy, onStop, placeholder, label }: ComposerProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  // Grow with the text; while empty, fit the whole prompt (it wraps on a phone).
  useEffect(() => {
    const fit = () => {
      const el = ref.current; if (!el) return;
      el.style.height = "auto";
      if (!value) el.value = placeholder;
      const h = el.scrollHeight;
      if (!value) el.value = "";
      el.style.height = `${Math.min(124, h)}px`;
    };
    fit();
    // Again once the Ask face has loaded (it sets wider than the fallback),
    // and whenever the field's width changes, including the moment a hidden
    // panel opens and the field first has a width at all.
    let live = true;
    document.fonts?.ready.then(() => { if (live) fit(); }).catch(() => {});
    let width = ref.current?.clientWidth ?? 0;
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => {
      const w = ref.current?.clientWidth ?? 0;
      if (w !== width) { width = w; fit(); }
    });
    if (ref.current) ro?.observe(ref.current);
    return () => { live = false; ro?.disconnect(); };
  }, [value, placeholder]);
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); onSend(); }
    if (e.key === "ArrowUp" && !value) { e.preventDefault(); onUp(); }
  };
  return <div className="ask-field">
    <label className="ask-sr" htmlFor={id}>{label}</label>
    <textarea id={id} ref={ref} rows={1} maxLength={1000} placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)} onKeyDown={onKey} />
    {busy
      ? <button type="button" className="ask-send" onClick={onStop} aria-label="Stop the answer"><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="5" y="5" width="6" height="6" rx="1" /></svg></button>
      : <button type="submit" className="ask-send" disabled={!value.trim()} aria-label="Ask"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8h9M8.5 4l4 4-4 4" /></svg></button>}
  </div>;
}

// The starters, as plain lines.
export function Starters({ questions, onPick, label = "Questions other owners ask" }: { questions: string[]; onPick: (q: string) => void; label?: string }) {
  return <ul className="ask-starters" aria-label={label}>{questions.map(q => <li key={q}><button type="button" onClick={() => onPick(q)}>{q}</button></li>)}</ul>;
}

// One line for screen readers: writing, ready, stopped or not through. The
// conversation itself is not a live region, so the stream is never read out.
export function AskStatus({ turns, busy }: { turns: Turn[]; busy: boolean }) {
  const last = turns[turns.length - 1];
  // The finished answer is read once, as plain words; never the stream.
  const plain = (t: string) => splitCosts(splitFollowUps(t).body).body.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\*\*/g, "").replace(/^\s*(-|\*|\d+\.)\s+/gm, "").replace(/\s+/g, " ").trim();
  const msg = busy ? "Writing an answer" : !last || last.role !== "assistant" ? "" : last.error ? `The answer did not come through. ${last.content}` : last.stopped ? "Answer stopped" : `Answer: ${plain(last.content)}`;
  return <p className="ask-sr" role="status" aria-atomic="true">{msg}</p>;
}

// "More below": when the answer runs past the bottom of the view, one quiet
// control that moves down a screen. It never moves anything by itself.
export function MoreBelow({ area, dock }: { area: () => HTMLElement | null; dock?: () => HTMLElement | null }) {
  const [below, setBelow] = useState(false);
  useEffect(() => {
    const el = area();
    if (!el) return;
    const win = el === document.scrollingElement;
    let raf = 0;
    const check = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const answer = el.querySelector<HTMLElement>(".ask-turn:last-of-type .ask-a");
        const end = answer?.lastElementChild as HTMLElement | null;
        if (!end) { setBelow(false); return; }
        const bottom = win ? window.innerHeight - (dock?.()?.offsetHeight ?? 0) : el.getBoundingClientRect().bottom;
        setBelow(end.getBoundingClientRect().bottom - bottom > 24);
      });
    };
    const target: HTMLElement | Window = win ? window : el;
    target.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    const mo = new MutationObserver(check);
    mo.observe(el, { subtree: true, childList: true, characterData: true });
    check();
    return () => { cancelAnimationFrame(raf); target.removeEventListener("scroll", check); window.removeEventListener("resize", check); mo.disconnect(); };
  }, [area, dock]);
  if (!below) return null;
  const go = () => {
    const el = area(); if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const step = (el === document.scrollingElement ? window.innerHeight : el.clientHeight) * 0.7;
    (el === document.scrollingElement ? window : el).scrollBy({ top: step, behavior: still ? "auto" : "smooth" });
  };
  return <button type="button" className="ask-more" onClick={go}>More below <span aria-hidden="true">↓</span></button>;
}
