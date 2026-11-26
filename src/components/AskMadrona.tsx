// "Ask Madrona": a small button in the corner that opens a chat panel
// (2026-11-22, Charlie). Started from the Ask panel on the food bank hub:
// same shape, a quiet button, a panel, a conversation that lives in this tab
// only. A visitor says what their business or idea is and gets a short read
// on where AI would help and what to skip (api/ask.ts).
//
// Any page can open it with openAsk() from src/lib/ask.ts, which asks a
// question too if one is given.
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { track } from "../lib/analytics";
import "./ask-madrona.css";

type Turn = { role: "user" | "assistant"; content: string; error?: boolean };

const KEY = "ask-madrona";
const STARTERS = [
  "Where could AI help a small service business?",
  "I have an idea for an app. What should I build first?",
  "What should I not use AI for?",
  "How does working with Madrona start?",
];

function load(): Turn[] {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) || "[]");
    return Array.isArray(saved) ? saved.filter(t => t && typeof t.content === "string" && (t.role === "user" || t.role === "assistant")) : [];
  } catch { return []; }
}

// Bold only: **like this**.
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : part);
}

// Paragraphs, bullets, and bold. Built as elements, never as HTML.
function Rendered({ text }: { text: string }) {
  return <>{text.trim().split(/\n{2,}/).map((block, i) => {
    const lines = block.split("\n").filter(Boolean);
    const isItem = (l: string) => /^\s*(-|\*|\d+\.)\s+/.test(l);
    if (lines.length && lines.every(isItem)) return <ul key={i}>{lines.map((l, j) => <li key={j}>{inline(l.replace(/^\s*(-|\*|\d+\.)\s+/, ""))}</li>)}</ul>;
    const intro = lines.findIndex(isItem);
    if (intro > 0 && lines.slice(intro).every(isItem)) return <div key={i}><p>{inline(lines.slice(0, intro).join(" "))}</p><ul>{lines.slice(intro).map((l, j) => <li key={j}>{inline(l.replace(/^\s*(-|\*|\d+\.)\s+/, ""))}</li>)}</ul></div>;
    return <p key={i}>{inline(lines.join(" "))}</p>;
  })}</>;
}

export default function AskMadrona() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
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
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [turns]);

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
          <p className="ask-sub">Tell us about your business or your idea. We'll say where AI could help, and what to skip.</p>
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
          {turn.role === "assistant" && !turn.content ? <span className="ask-thinking" aria-label="Thinking"><i /><i /><i /></span> : turn.role === "assistant" ? <Rendered text={turn.content} /> : turn.content}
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
