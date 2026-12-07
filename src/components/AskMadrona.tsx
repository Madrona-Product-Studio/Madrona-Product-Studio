// "Ask Madrona": a small button in the corner that opens the Ask panel
// (2026-11-22; R2 design 2026-12-06). The conversation itself is shared with
// the full /ask page: lib/askChat.ts and components/AskThread.tsx.
//
// Any page can open it with openAsk() from src/lib/ask.ts, which asks a
// question too if one is given. On /ask the page owns the conversation and
// this panel stays out of the way.
//
// Desktop: a panel beside the page (not modal); Esc closes it and focus goes
// back to the button. Phone: a sheet over the page, modal, with focus held
// inside it (reached from the menu, since the corner button covered content).
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { STARTERS, handOff, scrollToLatestQuestion, useAskChat } from "../lib/askChat";
import { track } from "../lib/analytics";
import { useFocusTrap } from "../pages/lab/useFocusTrap";
import { ASK_DISCLOSURE, ASK_INTRO, ASK_PROMPT, warmAskFont } from "../lib/ask";
import { AskStatus, AskThread, Composer, MoreBelow, Starters, type Go } from "./AskThread";
import "./ask-madrona.css";

const phone = () => window.matchMedia("(max-width: 600px)").matches;

export default function AskMadrona() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const onAskPage = pathname === "/ask";
  // Not on /connect either: the hand-off lands there, and the button covered the form.
  const hidden = onAskPage || pathname.startsWith("/lab") || pathname === "/pitch-kit" || pathname === "/connect";
  const [open, setOpen] = useState(false);
  const [modal, setModal] = useState(false);
  const [draft, setDraft] = useState("");
  const { turns, busy, ask, stop, retry, clear, lastQuestion } = useAskChat(pathname);
  const panel = useRef<HTMLElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const fab = useRef<HTMLButtonElement>(null);
  useFocusTrap(panel, open && modal, { initial: ".ask-head-title", returnTo: fab });

  const show = useCallback(() => { warmAskFont(); setModal(phone()); setOpen(true); }, []);
  const hide = useCallback(() => setOpen(false), []);

  // Follow a link from an answer: go there (and to its section). On a phone
  // the sheet closes so the page can be read; on a wider screen it stays.
  const go = useCallback<Go>((href) => {
    track("ask_link", { to: href, page: pathname });
    if (phone()) setOpen(false);
    navigate(href);
  }, [navigate, pathname]);

  // After sending, the field keeps the focus (the first field gives way to
  // the docked one, so focus moves across to it).
  const refocus = useRef(false);
  const send = useCallback((q: string) => { if (!q.trim()) return; refocus.current = document.activeElement?.tagName === "TEXTAREA"; setDraft(""); ask(q); }, [ask]);
  const person = useCallback(() => { handOff(turns); track("cta_click", { label: "Talk to a person", to: "/connect", source: "ask-panel" }); setOpen(false); navigate("/connect?from=ask"); }, [turns, navigate]);

  // A new question moves to the top once; the answer then fills in below it.
  const questions = turns.filter(t => t.role === "user").length;
  useEffect(() => {
    if (!open) return;
    scrollToLatestQuestion(log.current);
    if (refocus.current) { refocus.current = false; panel.current?.querySelector<HTMLTextAreaElement>(".ask-dock textarea")?.focus({ preventScroll: true }); }
  }, [questions, open]);
  // Phones: keep the sheet above the on-screen keyboard (the visual viewport
  // shrinks; the layout viewport does not).
  useEffect(() => {
    const vv = window.visualViewport;
    const el = panel.current;
    if (!open || !modal || !vv || !el) return;
    const fit = () => el.style.setProperty("--ask-kb", `${Math.max(0, window.innerHeight - vv.height - vv.offsetTop)}px`);
    fit();
    vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit);
    return () => { vv.removeEventListener("resize", fit); vv.removeEventListener("scroll", fit); el.style.removeProperty("--ask-kb"); };
  }, [open, modal]);
  const logArea = useCallback(() => log.current, []);
  // Desktop: the field is ready to type in. Phone: focus lands on the title
  // (useFocusTrap), so the keyboard does not cover the sheet on opening.
  useEffect(() => { if (open && !modal) panel.current?.querySelector<HTMLTextAreaElement>("textarea")?.focus({ preventScroll: true }); }, [open, modal]);
  // On closing, focus goes back to the button (hidden while the panel is open,
  // so the panel's own close is the only one on screen).
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !open && !modal) fab.current?.focus();
    wasOpen.current = open;
  }, [open, modal]);
  // The page behind a phone sheet does not scroll.
  useEffect(() => {
    if (!open || !modal) return;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = before; };
  }, [open, modal]);

  // Any page can open the panel, with or without a question (not on /ask,
  // where the page listens instead).
  useEffect(() => {
    if (onAskPage) return;
    const onAsk = (event: Event) => {
      show();
      const q = (event as CustomEvent<{ q?: string }>).detail?.q;
      if (q) send(q);
    };
    window.addEventListener("madrona:ask", onAsk);
    return () => window.removeEventListener("madrona:ask", onAsk);
  }, [send, onAskPage, show]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: globalThis.KeyboardEvent) => { if (event.key === "Escape") hide(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, hide]);

  if (hidden) return null;

  const fresh = turns.length === 0;
  const submit = (event: FormEvent) => { event.preventDefault(); send(draft); };
  const toggle = () => { if (open) hide(); else { track("ask_open", { page: pathname }); show(); } };

  return <div className={`ask ${open ? "is-open" : ""}`}>
    {open && modal && <div className="ask-scrim" aria-hidden="true" onClick={hide} />}
    <section ref={panel} id="ask-panel" className={`ask-panel ${fresh ? "is-fresh" : "is-asked"} ${busy ? "is-busy" : ""}`} role="dialog" aria-modal={modal || undefined} aria-labelledby="ask-title" hidden={!open}>
      <header className="ask-head">
        <img className="ask-frond" src="/brand/madrona-frond-mark.svg" alt="" width={26} height={26} />
        <h2 id="ask-title" className="ask-head-title" tabIndex={-1}>Ask Madrona</h2>
        <Link className="ask-full" to="/ask" onClick={() => { track("ask_full_page", { page: pathname }); setOpen(false); }}>Full page</Link>
        <button type="button" className="ask-close" onClick={hide} aria-label="Close Ask Madrona">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" /></svg>
        </button>
      </header>
      <AskStatus turns={turns} busy={busy} />
      <div className="ask-log" ref={log} aria-label="Conversation">
        {fresh && <div className="ask-start">
          <p className="ask-intro">{ASK_INTRO}</p>
          <form className="ask-start-form" onSubmit={submit}>
            <Composer id="ask-input" label="Your question" value={draft} onChange={setDraft} onSend={() => send(draft)} onUp={() => setDraft(lastQuestion())} busy={busy} onStop={stop} placeholder={ASK_PROMPT} />
            <p className="ask-small ask-disclose">{ASK_DISCLOSURE} <button type="button" className="ask-textbtn" onClick={person}>Talk to a person</button></p>
          </form>
          <Starters questions={STARTERS} onPick={q => { track("ask_starter", { page: pathname }); send(q); }} />
        </div>}
        <AskThread turns={turns} busy={busy} ask={send} retry={retry} person={person} go={go} pathname={pathname} />
      </div>
      {!fresh && open && <MoreBelow area={logArea} />}
      {!fresh && <form className="ask-dock" onSubmit={submit}>
        <Composer id="ask-input" label="Ask a follow-up" value={draft} onChange={setDraft} onSend={() => send(draft)} onUp={() => setDraft(lastQuestion())} busy={busy} onStop={stop} placeholder={turns[turns.length - 1]?.error ? "Ask again" : "Ask a follow-up"} />
        <p className="ask-small ask-dock-row"><button type="button" className="ask-textbtn" onClick={person}>Talk to a person</button><button type="button" className="ask-textbtn" onClick={clear} disabled={busy}>Start over</button></p>
      </form>}
    </section>
    <button type="button" ref={fab} className="ask-fab" onClick={toggle} onPointerEnter={warmAskFont} onFocus={warmAskFont} aria-controls="ask-panel" aria-expanded={open} aria-label={open ? "Close Ask Madrona" : "Ask Madrona a question"}>
      <svg className="ask-fab-open" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5h-6.2L8.5 20v-3.5H5A1.5 1.5 0 0 1 3.5 15V7A1.5 1.5 0 0 1 5 5.5z" /><circle className="ask-fab-dot" cx="12" cy="11" r="1.6" /></svg>
      <svg className="ask-fab-shut" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" /></svg>
      <span className="ask-fab-label">Ask</span>
    </button>
  </div>;
}
