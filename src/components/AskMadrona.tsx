// "Ask Madrona": a small button in the corner that opens a chat panel
// (2026-11-22, Charlie). Started from the Ask panel on the food bank hub:
// same shape, a quiet button, a panel, a conversation that lives in this tab
// only. A visitor says what their business or idea is and gets a short read
// on where AI would help and what to skip (api/ask.ts).
//
// Any page can open it with openAsk() from src/lib/ask.ts, which asks a
// question too if one is given.
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import askIndex from "../data/askIndex.json";
import { track } from "../lib/analytics";
import "./ask-madrona.css";

type Turn = { role: "user" | "assistant"; content: string; error?: boolean };

const KEY = "ask-madrona";
// Starters cover the four doors and show what Ask can point to (2026-11-28).
const STARTERS = [
  "Can AI chase my overdue invoices?",
  "Show me an AI agent that actually works",
  "What does a new website cost, and how long does it take?",
  "I have an idea for an app. Where do I start?",
  "What should I not use AI for?",
];

// The places an answer may link to (scripts/build-ask-index.mjs). A link the
// model writes is shown only if it is here; anything else renders as text.
type Entry = { path: string; title: string; kind: string; line: string; sections: { id: string; heading: string }[] };
type Place = { href: string; title: string; parent?: string; kind: string; line: string };
const KIND: Record<string, string> = { service: "Service", guide: "Guide", tool: "Tool", page: "Page" };
const PLACES = new Map<string, Place>();
for (const e of (askIndex as { entries: Entry[] }).entries) {
  PLACES.set(e.path, { href: e.path, title: e.title, kind: e.kind, line: e.line });
  for (const x of e.sections) PLACES.set(`${e.path}#${x.id}`, { href: `${e.path}#${x.id}`, title: x.heading.replace(/\.$/, ""), parent: e.title, kind: e.kind, line: e.line });
}
const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;
function placesIn(text: string): Place[] {
  const out: Place[] = [];
  for (const m of text.matchAll(LINK)) { const p = PLACES.get(m[2]); if (p && !out.some(o => o.href === p.href)) out.push(p); }
  return out.slice(0, 3);
}
type Go = (href: string) => void;

// The model ends each answer with "Follow-ups: a | b | c" (api/ask.ts). Split it
// off; while streaming, hide any partial start of that line too.
function splitFollowUps(text: string): { body: string; next: string[] } {
  const m = text.match(/\n?\s*Follow-ups?:\s*(.*)$/i);
  if (m) return { body: text.slice(0, m.index).trimEnd(), next: m[1].split("|").map(q => q.trim().replace(/^["“]|["”]$/g, "")).filter(q => q.length > 2 && q.length < 90).slice(0, 3) };
  const partial = text.match(/\n\s*F(o(l(l(o(w(-(u(p(s)?)?)?)?)?)?)?)?)?$/i);
  return { body: partial ? text.slice(0, partial.index).trimEnd() : text, next: [] };
}

function load(): Turn[] {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) || "[]");
    return Array.isArray(saved) ? saved.filter(t => t && typeof t.content === "string" && (t.role === "user" || t.role === "assistant")) : [];
  } catch { return []; }
}

// Bold (**like this**) and site links ([label](/path#anchor)), as elements.
function inline(text: string, go: Go): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g).filter(Boolean).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const m = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (m) return PLACES.has(m[2]) ? <a key={i} className="ask-link" href={m[2]} onClick={e => { e.preventDefault(); go(m[2]); }}>{m[1]}</a> : m[1];
    return part;
  });
}

// Paragraphs, bullets, and bold. Built as elements, never as HTML.
function Rendered({ text, go }: { text: string; go: Go }) {
  const inline_ = (t: string) => inline(t, go);
  return <>{text.trim().split(/\n{2,}/).map((block, i) => {
    const lines = block.split("\n").filter(Boolean);
    const isItem = (l: string) => /^\s*(-|\*|\d+\.)\s+/.test(l);
    if (lines.length && lines.every(isItem)) return <ul key={i}>{lines.map((l, j) => <li key={j}>{inline_(l.replace(/^\s*(-|\*|\d+\.)\s+/, ""))}</li>)}</ul>;
    const intro = lines.findIndex(isItem);
    if (intro > 0 && lines.slice(intro).every(isItem)) return <div key={i}><p>{inline_(lines.slice(0, intro).join(" "))}</p><ul>{lines.slice(intro).map((l, j) => <li key={j}>{inline_(l.replace(/^\s*(-|\*|\d+\.)\s+/, ""))}</li>)}</ul></div>;
    return <p key={i}>{inline_(lines.join(" "))}</p>;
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

export default function AskMadrona() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  // Follow a link from an answer: go there (and to its section). On a phone
  // the panel closes so the page can be read; on a wider screen it stays.
  const go = useCallback<Go>((href) => {
    track("ask_link", { to: href, page: pathname });
    if (window.matchMedia("(max-width: 600px)").matches) setOpen(false);
    navigate(href);
  }, [navigate, pathname]);
  const [turns, setTurns] = useState<Turn[]>(load);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const fab = useRef<HTMLButtonElement>(null);
  const turnsRef = useRef(turns);
  turnsRef.current = turns;

  useEffect(() => {
    try { sessionStorage.setItem(KEY, JSON.stringify(turns.filter(t => !t.error).slice(-12))); } catch { /* private mode */ }
  }, [turns]);

  // Keep the newest words in view while an answer streams, and again when it
  // finishes (the Read-more cards appear only then).
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [turns, busy]);

  useEffect(() => { if (open) input.current?.focus(); }, [open]);

  const ask = useCallback(async (raw: string) => {
    const question = raw.trim();
    if (!question || busy) return;
    const history = turnsRef.current.filter(t => !t.error).slice(-8).map(({ role, content }) => ({ role, content }));
    setDraft("");
    setBusy(true);
    setTurns(t => [...t, { role: "user", content: question }, { role: "assistant", content: "" }]);
    track("ask_question", { page: pathname });
    const setReply = (content: string, error = false) => setTurns(t => [...t.slice(0, -1), { role: "assistant", content, error }]);
    let text = "";
    try {
      const res = await fetch("/api/ask", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question, history, page: pathname }) });
      if (!res.ok || !res.body || !(res.headers.get("content-type") ?? "").includes("text/event-stream")) {
        const body = await res.json().catch(() => ({}));
        throw new Error(typeof body.error === "string" ? body.error : "The assistant isn't available right now. Send us a note and a person will answer.");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let cut: number;
        while ((cut = buffer.indexOf("\n\n")) >= 0) {
          const line = buffer.slice(0, cut).trim();
          buffer = buffer.slice(cut + 2);
          if (!line.startsWith("data: ")) continue;
          const event = JSON.parse(line.slice(6));
          if (event.type === "text") { text += event.text; setReply(text); }
          else if (event.type === "error") throw new Error(event.message);
        }
      }
      if (!text) throw new Error("No answer came back. Try again, or send us a note.");
    } catch (error) {
      const message = error instanceof Error && error.message ? error.message : "Something went wrong. Try again, or send us a note.";
      setReply(text ? `${text}\n\n${message}` : message, true);
    } finally {
      setBusy(false);
      input.current?.focus();
    }
  }, [busy, pathname]);

  // Any page can open the panel, with or without a question.
  useEffect(() => {
    const onAsk = (event: Event) => {
      setOpen(true);
      const q = (event as CustomEvent<{ q?: string }>).detail?.q;
      if (q) void ask(q);
    };
    window.addEventListener("madrona:ask", onAsk);
    return () => window.removeEventListener("madrona:ask", onAsk);
  }, [ask]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: globalThis.KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); fab.current?.focus(); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // Internal working pages keep their corner clear.
  if (pathname.startsWith("/lab") || pathname === "/pitch-kit") return null;

  const submit = (event: FormEvent) => { event.preventDefault(); void ask(draft); };
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void ask(draft); }
  };
  const toggle = () => { setOpen(o => { if (!o) track("ask_open", { page: pathname }); return !o; }); };

  return <div className={`ask ${open ? "is-open" : ""}`}>
    <aside id="ask-panel" className="ask-panel" aria-label="Ask Madrona" hidden={!open}>
      <header className="ask-head">
        <div>
          <p className="ask-title">Ask Madrona <span className="ask-beta">Beta</span></p>
          <p className="ask-sub">Ask about AI, your website or store, or an idea. Answers point you to the guides and working demos on this site.</p>
        </div>
        <button type="button" className="ask-close" onClick={() => { setOpen(false); fab.current?.focus(); }} aria-label="Close">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg>
        </button>
      </header>
      <div className="ask-log" ref={log} aria-live="polite">
        {turns.length === 0 && <div className="ask-starters">
          <p>Try one</p>
          {STARTERS.map(q => <button type="button" key={q} onClick={() => void ask(q)}>{q}</button>)}
        </div>}
        {turns.map((turn, i) => <div key={i} className={`ask-msg ask-msg-${turn.role} ${turn.error ? "is-error" : ""}`}>
          {turn.role === "assistant" && !turn.content ? <span className="ask-thinking" aria-label="Thinking"><i /><i /><i /></span> : turn.role === "assistant" ? (() => {
            const { body, next } = splitFollowUps(turn.content);
            const settled = !(busy && i === turns.length - 1) && !turn.error;
            const last = i === turns.length - 1;
            return <>
              <Rendered text={body} go={go} />
              {settled && <Cards text={body} go={go} />}
              {settled && last && next.length > 0 && <div className="ask-next"><p className="ask-cards-label">Ask next</p>
                {next.map(q => <button type="button" key={q} onClick={() => { track("ask_followup", { page: pathname }); void ask(q); }}>{q}</button>)}</div>}
            </>;
          })() : turn.content}
        </div>)}
      </div>
      <form className="ask-form" onSubmit={submit}>
        <label className="ask-sr" htmlFor="ask-input">Your question</label>
        <textarea id="ask-input" ref={input} rows={2} maxLength={1000} placeholder="I run a… and I'm wondering…" value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={onKeyDown} />
        <div className="ask-actions">
          <p>Answers are written by AI and can be wrong. <Link to="/connect" onClick={() => setOpen(false)}>Talk to a person</Link></p>
          {turns.length > 0 && <button type="button" className="ask-clear" onClick={() => setTurns([])} disabled={busy}>Clear</button>}
          <button type="submit" className="ask-send" disabled={busy || !draft.trim()}>Ask</button>
        </div>
      </form>
    </aside>
    <button type="button" ref={fab} className="ask-fab" onClick={toggle} aria-controls="ask-panel" aria-expanded={open} aria-label={open ? "Close Ask Madrona" : "Ask Madrona a question"}>
      <svg className="ask-fab-open" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5h-6.2L8.5 20v-3.5H5A1.5 1.5 0 0 1 3.5 15V7A1.5 1.5 0 0 1 5 5.5z" /><circle className="ask-fab-dot" cx="12" cy="11" r="1.6" /></svg>
      <svg className="ask-fab-shut" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" /></svg>
      <span className="ask-fab-label">Ask</span>
    </button>
  </div>;
}
