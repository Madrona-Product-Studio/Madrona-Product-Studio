// "Ask Madrona" on this site: the reusable panel (src/ask-panel, concept E,
// 2027-01) with the site's own starters, pages, words, analytics and hand-off.
//
// There is no floating button. The panel is a drawer docked at the bottom
// right (a bottom sheet on a phone). Any page opens it with openAsk() from
// src/lib/ask.ts (the nav's "Ask a question", the home hero, "Ask about this
// service", the footer), and the "/" key opens it too. On /ask the page owns
// the conversation and this panel stays shut.
import { useCallback, useEffect, useMemo, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AskPanel, type AskCopy, type AskPanelHandle, type AskPlace, type AskTurn } from "../ask-panel";
import { ASK_ENDPOINT, ENTRIES, KEY, STARTERS, askEvent, handOff } from "../lib/askChat";
import type { OpenAskOptions } from "../lib/ask";
import { classifyAnswer } from "../lib/askSignals";
import { track } from "../lib/analytics";

const COPY: Partial<AskCopy> = {
  title: "Ask Madrona",
  reading: "Reading Madrona's pages",
  footer: "Written by AI from Madrona's own pages. Check anything important.",
};

// The pages an answer may name as a source (scripts/build-ask-index.mjs), in
// the panel's words: a short name and a one-word kind. A link to a section
// names its page.
const NAME: Record<string, string> = { "/": "Home", "/connect": "Contact", "/ask": "Ask Madrona" };
// "/services" is the list of services, so it reads as a page ("Services  Page", not "Services  Service").
const kindOf = (path: string, kind: string) => (path.startsWith("/tools/") ? "Demo" : kind === "tool" ? "Tool" : kind === "service" && path !== "/services" ? "Service" : kind === "guide" ? "Guide" : "Page");
// Not offered while typing: the page you would leave the panel for is the panel itself, or the home page.
const NOT_SUGGESTED = new Set(["/", "/ask"]);
const PLACES: AskPlace[] = ENTRIES.flatMap(e => {
  const title = NAME[e.path] ?? e.title.replace(/\s*\((QuickBooks|Google)\)$/, ""), kind = kindOf(e.path, e.kind);
  return [
    { href: e.path, title, kind, ...(NOT_SUGGESTED.has(e.path) ? {} : { line: e.line }) },
    ...e.sections.map(x => ({ href: `${e.path}#${x.id}`, title, kind })),
  ];
});

// The panel is docked at the bottom right (Charlie's pick, 2027-01-02, after
// trying it beside the centred one), with no permanent launcher: the small tab
// on the bottom edge shows only after the visitor minimises the panel.
// Escape hatches, remembered for the tab's session: `?ask=center` brings back
// the centred panel (`?ask=dock` undoes that), and `?ask=dock&tab=1` keeps the
// tab on the bottom edge whenever the panel is shut (`&tab=2` undoes that).
const PLACE_KEY = "ask-placement", TAB_KEY = "ask-dock-tab";
function askPlacement(search: string): { placement: "center" | "dock"; dockTab: "always" | "minimised" } {
  const q = new URLSearchParams(search), ask = q.get("ask"), tab = q.get("tab");
  try {
    if (ask === "dock" || ask === "center") sessionStorage.setItem(PLACE_KEY, ask);
    if (tab === "1" || tab === "2") sessionStorage.setItem(TAB_KEY, tab);
    return { placement: sessionStorage.getItem(PLACE_KEY) === "center" ? "center" : "dock", dockTab: sessionStorage.getItem(TAB_KEY) === "1" ? "always" : "minimised" };
  } catch { return { placement: ask === "center" ? "center" : "dock", dockTab: tab === "1" ? "always" : "minimised" }; }
}

const FROND = <img src="/brand/madrona-frond-only.svg" alt="" width={9} height={17} />;

export default function AskMadrona() {
  const { pathname, search } = useLocation();
  const { placement, dockTab } = useMemo(() => askPlacement(search), [search]);
  const navigate = useNavigate();
  const panel = useRef<AskPanelHandle>(null);
  // /ask is the same conversation as a page; the internal pages have no Ask.
  const off = pathname === "/ask" || pathname.startsWith("/lab") || pathname === "/pitch-kit";

  useEffect(() => {
    if (off) return;
    const onAsk = (event: Event) => {
      const { q, source, about, returnTo } = (event as CustomEvent<{ q?: string } & OpenAskOptions>).detail ?? {};
      panel.current?.open({ question: q, source, about, returnFocusTo: returnTo });
    };
    window.addEventListener("madrona:ask", onAsk);
    return () => window.removeEventListener("madrona:ask", onAsk);
  }, [off]);

  // Follow a source: the panel closes so the page can be read.
  // Docked on a wide screen it is not in the way, so it stays open beside the
  // page; a phone's sheet folds down to its tab.
  const go = useCallback((href: string) => {
    if (placement !== "dock") panel.current?.close();
    else if (window.matchMedia("(max-width:700px)").matches) panel.current?.minimise();
    navigate(href);
  }, [navigate, placement]);
  // "Talk to a person": the conversation goes to /connect as a short brief the
  // visitor reads and can edit before anything is sent (lib/askChat.ts).
  const person = useCallback((turns: AskTurn[], draft: string) => {
    handOff(turns, draft);
    track("cta_click", { label: "Talk to a person", to: "/connect", source: "ask-panel" });
    panel.current?.close();
    navigate("/connect?from=ask");
  }, [navigate]);

  return <AskPanel ref={panel} endpoint={ASK_ENDPOINT} storageKey={KEY} page={pathname} starters={STARTERS} startersShown={STARTERS.length} places={PLACES} copy={COPY} mark={FROND}
    onEvent={askEvent} classify={classifyAnswer} onHandOff={person} onNavigate={go} disabled={off} placement={placement} dockTab={dockTab} />;
}
