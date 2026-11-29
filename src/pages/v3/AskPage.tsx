// /ask: Ask Madrona as a page you can send people to (Charlie, 2026-11-28).
// The same assistant and the same conversation as the corner panel
// (lib/askChat.ts, components/AskThread.tsx), full size, with starters for
// the four doors and the whole library it can point to underneath.
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import LabMeta from "../lab/LabMeta";
import M2Nav from "../lab/M2Nav";
import SiteFooter from "../lab/SiteFooter";
import { AskThread, type Go } from "../../components/AskThread";
import { ENTRIES, KIND, STARTER_GROUPS, scrollToLatestQuestion, useAskChat } from "../../lib/askChat";
import { track } from "../../lib/analytics";
import "../lab/madrona-v2.css";
import "./v3.css";
import "./ask-page.css";

const ORDER = ["tool", "guide", "service", "page"] as const;
const GROUP: Record<string, string> = { tool: "Working demos and tools", guide: "Guides", service: "Services", page: "About the studio" };
const SKIP_IN_LIBRARY = new Set(["/", "/connect"]);

export default function AskPage() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { turns, busy, ask, clear } = useAskChat(pathname);
  const [draft, setDraft] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);

  const go = useCallback<Go>((href) => { track("ask_link", { to: href, page: pathname }); navigate(href); }, [navigate, pathname]);
  const send = useCallback((q: string) => { setDraft(""); void ask(q); }, [ask]);

  // A new question moves to the top once; the answer fills in below it.
  const questions = turns.filter(t => t.role === "user").length;
  useEffect(() => { if (questions) scrollToLatestQuestion(log.current); }, [questions]);
  useEffect(() => { if (!busy) input.current?.focus({ preventScroll: true }); }, [busy]);
  // openAsk() from anywhere on this page asks here.
  useEffect(() => {
    const onAsk = (event: Event) => { const q = (event as CustomEvent<{ q?: string }>).detail?.q; if (q) send(q); else input.current?.focus(); };
    window.addEventListener("madrona:ask", onAsk);
    return () => window.removeEventListener("madrona:ask", onAsk);
  }, [send]);

  const submit = (event: FormEvent) => { event.preventDefault(); send(draft); };
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); send(draft); } };

  const groups = ORDER.map(kind => ({ kind, items: ENTRIES.filter(e => e.kind === kind && !SKIP_IN_LIBRARY.has(e.path)) })).filter(g => g.items.length);
  const count = (kind: string) => ENTRIES.filter(e => e.kind === kind).length;
  const sections = ENTRIES.reduce((n, e) => n + e.sections.length, 0);

  return <div className="m2 v3 askp">
    <LabMeta title="Ask Madrona · Madrona Product Studio" />
    <M2Nav />
    <main id="main">
      <section className="v3-section v3-shell askp-top" aria-labelledby="askp-h">
        <div className="askp-rail">
          <p className="v3-kicker">Ask Madrona <span className="askp-beta">Beta</span></p>
          <h1 id="askp-h">Ask about your business, your idea, or AI.</h1>
          <p className="askp-lede">Short, honest answers, and a pointer to the guide, working demo or service on this site that goes deeper.</p>
          <ul className="askp-knows" aria-label="What Ask can point you to">
            <li><b>{count("tool")}</b> working demos and tools</li>
            <li><b>{count("guide")}</b> guides</li>
            <li><b>{count("service")}</b> services</li>
            <li><b>{sections}</b> sections it can link to directly</li>
          </ul>
          <p className="askp-fine">Answers are written by AI and can be wrong. Nothing you type is stored. <Link to="/connect" onClick={() => track("cta_click", { label: "Talk to a person", to: "/connect", source: "ask-page" })}>Talk to a person</Link></p>
        </div>

        <div className="askp-chat" aria-label="Ask Madrona">
          <div className="askp-log" ref={log} aria-live="polite">
            {turns.length === 0 && <div className="askp-starters">
              {STARTER_GROUPS.map(g => <div key={g.door} className="askp-group">
                <p className="askp-group-door">{g.door}</p>
                {g.questions.map(q => <button type="button" key={q} onClick={() => { track("ask_starter", { door: g.door, page: pathname }); send(q); }}>{q}</button>)}
              </div>)}
            </div>}
            <AskThread turns={turns} busy={busy} ask={send} go={go} pathname={pathname} />
          </div>
          <form className="ask-form askp-form" onSubmit={submit}>
            <label className="ask-sr" htmlFor="askp-input">Your question</label>
            <textarea id="askp-input" ref={input} rows={2} maxLength={1000} placeholder="I run a… and I'm wondering…" value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={onKeyDown} />
            <div className="ask-actions">
              <p>Enter to ask, Shift+Enter for a new line.</p>
              {turns.length > 0 && <button type="button" className="ask-clear" onClick={clear} disabled={busy}>Start over</button>}
              <button type="submit" className="ask-send" disabled={busy || !draft.trim()}>Ask</button>
            </div>
          </form>
        </div>
      </section>

      <section className="v3-section v3-shell askp-lib" aria-labelledby="askp-lib-h">
        <div className="askp-lib-rail">
          <p className="v3-kicker">The library</p>
          <h2 id="askp-lib-h">Everything Ask can point you to.</h2>
        </div>
        <div className="askp-lib-groups">
          {groups.map(g => <div key={g.kind} className="askp-lib-group">
            <p className="askp-group-door">{GROUP[g.kind]}</p>
            <ul>{g.items.map(e => <li key={e.path}><Link to={e.path} onClick={() => track("ask_library", { to: e.path })}>
              <span className="askp-lib-kind">{KIND[e.kind]}</span>
              <span className="askp-lib-title">{e.title}</span>
              <span className="askp-lib-line">{e.line}</span>
            </Link></li>)}</ul>
          </div>)}
        </div>
      </section>
    </main>
    <SiteFooter />
  </div>;
}
