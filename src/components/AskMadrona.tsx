// "Ask Madrona": a small button in the corner that opens a chat panel
// (2026-11-22, Charlie). The conversation itself (asking, streaming, the
// checked links, cards and follow-ups) is shared with the full /ask page:
// lib/askChat.ts and components/AskThread.tsx (2026-11-28).
//
// Any page can open it with openAsk() from src/lib/ask.ts, which asks a
// question too if one is given. On /ask the page owns the conversation and
// this panel stays out of the way.
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { STARTERS, scrollToLatestQuestion, useAskChat } from "../lib/askChat";
import { track } from "../lib/analytics";
import { AskThread, type Go } from "./AskThread";
import "./ask-madrona.css";

export default function AskMadrona() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const onAskPage = pathname === "/ask";
  const hidden = onAskPage || pathname.startsWith("/lab") || pathname === "/pitch-kit";
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const { turns, busy, ask, clear } = useAskChat(pathname);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const fab = useRef<HTMLButtonElement>(null);

  // Follow a link from an answer: go there (and to its section). On a phone
  // the panel closes so the page can be read; on a wider screen it stays.
  const go = useCallback<Go>((href) => {
    track("ask_link", { to: href, page: pathname });
    if (window.matchMedia("(max-width: 600px)").matches) setOpen(false);
    navigate(href);
  }, [navigate, pathname]);

  const send = useCallback((q: string) => { setDraft(""); void ask(q); }, [ask]);

  // A new question moves to the top once; the answer then fills in below it
  // without the view following the text. Opening the panel shows the latest.
  const questions = turns.filter(t => t.role === "user").length;
  useEffect(() => { if (open) scrollToLatestQuestion(log.current); }, [questions, open]);
  useEffect(() => { if (open) input.current?.focus(); }, [open]);
  useEffect(() => { if (!busy && open) input.current?.focus(); }, [busy, open]);

  // Any page can open the panel, with or without a question (not on /ask,
  // where the page listens instead).
  useEffect(() => {
    if (onAskPage) return;
    const onAsk = (event: Event) => {
      setOpen(true);
      const q = (event as CustomEvent<{ q?: string }>).detail?.q;
      if (q) send(q);
    };
    window.addEventListener("madrona:ask", onAsk);
    return () => window.removeEventListener("madrona:ask", onAsk);
  }, [send, onAskPage]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: globalThis.KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); fab.current?.focus(); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (hidden) return null;

  const submit = (event: FormEvent) => { event.preventDefault(); send(draft); };
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); send(draft); }
  };
  const toggle = () => { setOpen(o => { if (!o) track("ask_open", { page: pathname }); return !o; }); };

  return <div className={`ask ${open ? "is-open" : ""}`}>
    <aside id="ask-panel" className="ask-panel" aria-label="Ask Madrona" hidden={!open}>
      <header className="ask-head">
        <div>
          <p className="ask-title">Ask Madrona <span className="ask-beta">Beta</span></p>
          <p className="ask-sub">Ask about AI, your website or store, or an idea. Answers point you to the guides and working demos on this site. <Link to="/ask" onClick={() => { track("ask_full_page", { page: pathname }); setOpen(false); }}>Open the full page</Link></p>
        </div>
        <button type="button" className="ask-close" onClick={() => { setOpen(false); fab.current?.focus(); }} aria-label="Close">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg>
        </button>
      </header>
      <div className="ask-log" ref={log} aria-live="polite">
        {turns.length === 0 && <div className="ask-starters">
          <p>Try one</p>
          {STARTERS.map(q => <button type="button" key={q} onClick={() => { track("ask_starter", { page: pathname }); send(q); }}>{q}</button>)}
        </div>}
        <AskThread turns={turns} busy={busy} ask={send} go={go} pathname={pathname} />
      </div>
      <form className="ask-form" onSubmit={submit}>
        <label className="ask-sr" htmlFor="ask-input">Your question</label>
        <textarea id="ask-input" ref={input} rows={2} maxLength={1000} placeholder="I run a… and I'm wondering…" value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={onKeyDown} />
        <div className="ask-actions">
          <p>Answers are written by AI and can be wrong. <Link to="/connect" onClick={() => setOpen(false)}>Talk to a person</Link></p>
          {turns.length > 0 && <button type="button" className="ask-clear" onClick={clear} disabled={busy}>Clear</button>}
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
