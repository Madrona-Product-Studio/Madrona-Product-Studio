// The Ask conversation as elements: answers with checked site links, the
// Read-more cards, and the suggested next questions. Shared by the corner
// panel and the /ask page (2026-11-28). Never renders HTML from the model.
import { useState, type ReactNode } from "react";
import { KIND, PLACES, placesIn, splitFollowUps, type Turn } from "../lib/askChat";
import { track } from "../lib/analytics";
import { classifyAnswer } from "../lib/askSignals";

export type Go = (href: string) => void;

// Bold (**like this**) and site links ([label](/path#anchor)), as elements.
function inline(text: string, go: Go): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g).filter(Boolean).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const m = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (m) return PLACES.has(m[2]) ? <a key={i} className="ask-link" href={m[2]} onClick={e => { e.preventDefault(); go(m[2]); }}>{m[1]}</a> : m[1];
    return part;
  });
}

// Paragraphs, bullets, bold and links.
function Rendered({ text, go }: { text: string; go: Go }) {
  const inl = (t: string) => inline(t, go);
  return <>{text.trim().split(/\n{2,}/).map((block, i) => {
    const lines = block.split("\n").filter(Boolean);
    const isItem = (l: string) => /^\s*(-|\*|\d+\.)\s+/.test(l);
    const item = (l: string) => inl(l.replace(/^\s*(-|\*|\d+\.)\s+/, ""));
    if (lines.length && lines.every(isItem)) return <ul key={i}>{lines.map((l, j) => <li key={j}>{item(l)}</li>)}</ul>;
    const intro = lines.findIndex(isItem);
    if (intro > 0 && lines.slice(intro).every(isItem)) return <div key={i}><p>{inl(lines.slice(0, intro).join(" "))}</p><ul>{lines.slice(intro).map((l, j) => <li key={j}>{item(l)}</li>)}</ul></div>;
    return <p key={i}>{inl(lines.join(" "))}</p>;
  })}</>;
}

// "Read more": the places an answer pointed to, as cards under it.
function Cards({ text, go }: { text: string; go: Go }) {
  const places = placesIn(text);
  if (!places.length) return null;
  return <div className="ask-cards"><p className="ask-cards-label">Read more on the site</p>
    {places.map(p => <a key={p.href} className="ask-card" href={p.href} onClick={e => { e.preventDefault(); go(p.href); }}>
      <span className="ask-card-kind">{KIND[p.kind] ?? "Page"}</span>
      <span className="ask-card-title">{p.title}</span>
      {p.parent ? <span className="ask-card-line">In {p.parent}</span> : <span className="ask-card-line">{p.line}</span>}
      <i aria-hidden="true">→</i>
    </a>)}
  </div>;
}

// Was this answer useful? One tap, sent as an anonymous label with the
// answer's outcome (lib/askSignals.ts); no text leaves the page.
function Feedback({ text, pathname }: { text: string; pathname: string }) {
  const [sent, setSent] = useState<"up" | "down" | null>(null);
  const send = (value: "up" | "down") => { setSent(value); track("ask_feedback", { value, outcome: classifyAnswer(text), page: pathname }); };
  if (sent) return <div className="ask-feedback" role="status">Thanks. That helps us make Ask better.</div>;
  return <div className="ask-feedback"><span>Useful?</span>
    <button type="button" onClick={() => send("up")} aria-label="Yes, this answer was useful">Yes</button>
    <button type="button" onClick={() => send("down")} aria-label="No, this answer was not useful">No</button>
  </div>;
}

export function AskThread({ turns, busy, ask, go, pathname }: { turns: Turn[]; busy: boolean; ask: (q: string) => void; go: Go; pathname: string }) {
  return <>{turns.map((turn, i) => <div key={i} className={`ask-msg ask-msg-${turn.role} ${turn.error ? "is-error" : ""}`}>
    {turn.role === "user" ? turn.content : !turn.content ? <span className="ask-thinking" aria-label="Thinking"><i /><i /><i /></span> : (() => {
      const { body, next } = splitFollowUps(turn.content);
      const settled = !(busy && i === turns.length - 1) && !turn.error;
      const last = i === turns.length - 1;
      return <>
        <Rendered text={body} go={go} />
        {settled && <Cards text={body} go={go} />}
        {settled && last && <Feedback key={turn.content.length} text={turn.content} pathname={pathname} />}
        {settled && last && next.length > 0 && <div className="ask-next"><p className="ask-cards-label">Ask next</p>
          {next.map(q => <button type="button" key={q} onClick={() => { track("ask_followup", { page: pathname }); ask(q); }}>{q}</button>)}</div>}
      </>;
    })()}
  </div>)}</>;
}
