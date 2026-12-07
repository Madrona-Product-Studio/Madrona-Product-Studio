// /ask: Ask Madrona as a page you can send people to (Charlie, 2026-11-28;
// R2 design 2026-12-06). The same assistant and the same conversation as the
// corner panel (lib/askChat.ts, components/AskThread.tsx), as a labeled
// spread on the page's own sky, with the library it can point to underneath.
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import LabMeta from "../lab/LabMeta";
import M2Nav from "../lab/M2Nav";
import SiteFooter from "../lab/SiteFooter";
import { AskStatus, AskThread, Composer, MoreBelow, Starters, type Go } from "../../components/AskThread";
import { ENTRIES, KIND, STARTER_GROUPS, handOff, scrollToLatestQuestion, useAskChat } from "../../lib/askChat";
import { ASK_DISCLOSURE, ASK_PROMPT, warmAskFont } from "../../lib/ask";
import { track } from "../../lib/analytics";
import "../lab/madrona-v2.css";
import "./v3.css";
import "../../components/ask-madrona.css";
import "./ask-page.css";

const ORDER = ["tool", "guide", "service", "page"] as const;
const GROUP: Record<string, string> = { tool: "Working demos and tools", guide: "Guides", service: "Services", page: "About the studio" };
const SKIP_IN_LIBRARY = new Set(["/", "/connect"]);

export default function AskPage() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { turns, busy, ask, stop, retry, clear, lastQuestion } = useAskChat(pathname);
  const [draft, setDraft] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLDivElement>(null);

  useEffect(() => { warmAskFont(); }, []);
  const go = useCallback<Go>((href) => { track("ask_link", { to: href, page: pathname }); navigate(href); }, [navigate, pathname]);
  const refocus = useRef(false);
  const send = useCallback((q: string) => { if (!q.trim()) return; refocus.current = document.activeElement?.tagName === "TEXTAREA"; setDraft(""); ask(q); }, [ask]);
  const pageArea = useCallback(() => document.scrollingElement as HTMLElement | null, []);
  const dockEl = useCallback(() => document.querySelector<HTMLElement>(".askp-dock"), []);
  const person = useCallback(() => { handOff(turns); track("cta_click", { label: "Talk to a person", to: "/connect", source: "ask-page" }); navigate("/connect?from=ask"); }, [turns, navigate]);

  // A new question moves to the top of the window once (below the nav); the
  // answer fills in below it.
  const questions = turns.filter(t => t.role === "user").length;
  useEffect(() => {
    if (!questions) return;
    scrollToLatestQuestion(log.current, 96);
    if (refocus.current) { refocus.current = false; document.querySelector<HTMLTextAreaElement>(".askp-dock textarea")?.focus({ preventScroll: true }); }
  }, [questions]);
  // openAsk() from anywhere on this page asks here.
  useEffect(() => {
    const onAsk = (event: Event) => { const q = (event as CustomEvent<{ q?: string }>).detail?.q; if (q) send(q); else input.current?.querySelector("textarea")?.focus(); };
    window.addEventListener("madrona:ask", onAsk);
    return () => window.removeEventListener("madrona:ask", onAsk);
  }, [send]);

  const fresh = turns.length === 0;
  const submit = (event: FormEvent) => { event.preventDefault(); send(draft); };
  const groups = ORDER.map(kind => ({ kind, items: ENTRIES.filter(e => e.kind === kind && !SKIP_IN_LIBRARY.has(e.path)) })).filter(g => g.items.length);

  return <div className="m2 v3 askp">
    <LabMeta title="Ask Madrona · Madrona Product Studio" />
    <M2Nav />
    <main id="main">
      <section className="v3-section v3-shell askp-top" aria-labelledby="askp-h">
        <div className="askp-rail">
          <img className="askp-frond" src="/brand/madrona-frond-mark.svg" alt="" width={40} height={40} />
          <p className="askp-kicker">Ask Madrona, in beta</p>
          <h1 id="askp-h">Ask about your business, your idea, or AI.</h1>
          <p className="askp-lede">A straight answer from a small studio that builds this for a living, and the guide or working demo on this site that goes deeper.</p>
          <p className="askp-fine">{ASK_DISCLOSURE} This tab keeps the conversation until you close it or start over. <button type="button" className="ask-textbtn" onClick={person}>Talk to a person</button></p>
        </div>

        <div className="askp-ask" aria-label="Ask Madrona">
          <AskStatus turns={turns} busy={busy} />
          <div className="askp-log" ref={log} aria-label="Conversation">
            {fresh && <form className="askp-start" onSubmit={submit}>
              <div ref={input}><Composer id="askp-input" label="Your question" value={draft} onChange={setDraft} onSend={() => send(draft)} onUp={() => setDraft(lastQuestion())} busy={busy} onStop={stop} placeholder={ASK_PROMPT} /></div>
            </form>}
            {fresh && <div className="askp-starters">
              {STARTER_GROUPS.map(g => <div key={g.door} className="askp-group">
                <p className="ask-small">{g.door}</p>
                <Starters questions={g.questions} label={`${g.door} questions`} onPick={q => { track("ask_starter", { door: g.door, page: pathname }); send(q); }} />
              </div>)}
            </div>}
            <AskThread turns={turns} busy={busy} ask={send} retry={retry} person={person} go={go} pathname={pathname} />
          </div>
          {!fresh && <MoreBelow area={pageArea} dock={dockEl} />}
          {!fresh && <form className="askp-dock" onSubmit={submit}>
            <div ref={input}><Composer id="askp-input" label="Ask a follow-up" value={draft} onChange={setDraft} onSend={() => send(draft)} onUp={() => setDraft(lastQuestion())} busy={busy} onStop={stop} placeholder={turns[turns.length - 1]?.error ? "Ask again" : "Ask a follow-up"} /></div>
            <p className="ask-small ask-dock-row"><button type="button" className="ask-textbtn" onClick={person}>Talk to a person</button><button type="button" className="ask-textbtn" onClick={clear} disabled={busy}>Start over</button></p>
          </form>}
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
