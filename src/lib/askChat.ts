// The Ask conversation on this site, shared by the panel
// (components/AskMadrona.tsx, on the reusable src/ask-panel) and the full page
// (/ask, pages/v3/AskPage.tsx). One conversation per tab, kept in
// sessionStorage, so starting in the panel and opening /ask carries on where
// you were.
//
// The streaming request itself lives in src/ask-panel/useAskConversation.ts
// (2027-01: moved there so the panel can be lifted into the shared engine);
// this file supplies what is the site's own: the starters, the pages an answer
// may cite, the analytics sink and the hand-off brief.
import askIndex from "../data/askIndex.json";
import { track } from "./analytics";
import { classifyAnswer } from "./askSignals";
import { splitCosts, splitFollowUps } from "../ask-panel/parseAnswer";
import { useAskConversation, type AskTurn } from "../ask-panel/useAskConversation";

export { splitCosts, splitFollowUps };
// `stopped`: the visitor pressed Stop, or the stream ended early; the text so
// far is kept and marked incomplete. `error`: nothing usable came back.
export type Turn = AskTurn;

export const KEY = "ask-madrona";
export const BRIEF_KEY = "ask-brief";

// The panel's example questions (Charlie's pick and order, 2027-01-01). The
// first three show in the empty panel; all six are suggested while typing.
// /ask keeps its own grouped starters below.
export const STARTERS = [
  "What is Madrona?",
  "How do I get started with AI?",
  "Where could AI help a small service business?",
  "What should I not use AI for?",
  "I have an idea for an app. What should I build first?",
  "How does working with Madrona start?",
];
export const STARTER_GROUPS: { door: string; questions: string[] }[] = [
  { door: "AI & automation", questions: ["I spend Friday nights chasing invoices. Can AI do that?", "What should I not use AI for?"] },
  { door: "Branding & web design", questions: ["Our website is five years old. Is it worth redoing?", "Do I need a new brand or just a new site?"] },
  { door: "Ecommerce & loyalty", questions: ["Why not just use a website builder for my store?", "How do I get customers to come back?"] },
  { door: "App & product development", questions: ["I have an app idea and no developer. Where do I start?", "How do I test an idea before building it?"] },
];

// The places an answer may link to (scripts/build-ask-index.mjs). A link the
// model writes is shown only if it is here; anything else renders as text.
export type Entry = { path: string; title: string; kind: string; line: string; sections: { id: string; heading: string }[] };
export type Place = { href: string; title: string; parent?: string; kind: string; line: string };
export const ENTRIES = (askIndex as { entries: Entry[] }).entries;
export const KIND: Record<string, string> = { service: "Service", guide: "Guide", tool: "Tool", page: "Page" };
export const PLACES = new Map<string, Place>();
for (const e of ENTRIES) {
  PLACES.set(e.path, { href: e.path, title: e.title, kind: e.kind, line: e.line });
  for (const x of e.sections) PLACES.set(`${e.path}#${x.id}`, { href: `${e.path}#${x.id}`, title: x.heading.replace(/\.$/, ""), parent: e.title, kind: e.kind, line: e.line });
}
const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;
export function placesIn(text: string): Place[] {
  const out: Place[] = [];
  // Each page once: a section and its page (or two sections of one page) count as one.
  const pageOf = (href: string) => href.split("#")[0];
  for (const m of text.matchAll(LINK)) { const p = PLACES.get(m[2]); if (p && !out.some(o => pageOf(o.href) === pageOf(p.href))) out.push(p); }
  return out.slice(0, 3);
}

// Plain wording for every failure; never setup or provider language.
export const ASK_PAGE_ERRORS = {
  offline: "Ask Madrona isn't answering right now. Your question is saved.",
  network: "That one didn't come through. Your question is saved.",
  empty: "No answer came back. Your question is saved.",
};
export const ASK_ENDPOINT = "/api/ask";
// Analytics for both surfaces: labels and counts only (lib/askSignals.ts).
export const askEvent = (name: string, data: Record<string, string | number>) => track(name, data);

// The /ask page's conversation (the panel makes its own with the same key).
export function useAskChat(pathname: string) {
  return useAskConversation({ endpoint: ASK_ENDPOINT, page: pathname, storageKey: KEY, onEvent: askEvent, classify: classifyAnswer, errors: ASK_PAGE_ERRORS });
}

// "Talk to a person": the conversation as a short brief the visitor reads and
// can edit on /connect before anything is sent. Kept in this tab only
// (sessionStorage), so none of it travels in a URL.
export function handOff(turns: Turn[], draft = "") {
  const questions = turns.filter(t => t.role === "user").map(t => t.content.trim()).slice(-4);
  // Nothing asked yet, but something typed: carry that instead.
  if (!questions.length && draft.trim()) questions.push(draft.trim().slice(0, 600));
  const lastAnswer = [...turns].reverse().find(t => t.role === "assistant" && !t.error && t.content)?.content ?? "";
  const gist = splitCosts(splitFollowUps(lastAnswer).body).body.replace(LINK, "$1").replace(/\*\*/g, "").split(/\n+/).map(s => s.replace(/^\s*(-|\*|\d+\.)\s+/, "").trim()).find(Boolean) ?? "";
  const brief = [
    questions.length ? `From my Ask Madrona conversation:\n${questions.map(q => `- ${q}`).join("\n")}` : "",
    gist ? `The answer began: "${gist.length > 280 ? `${gist.slice(0, 280).trimEnd()}…` : gist}"` : "",
  ].filter(Boolean).join("\n\n").slice(0, 1500);
  try { if (brief) sessionStorage.setItem(BRIEF_KEY, brief); else sessionStorage.removeItem(BRIEF_KEY); } catch { /* private mode */ }
}

// When a question is asked, bring it to the top of the conversation once and
// leave it there while the answer streams in below, so the answer is read from
// its first line (Charlie, 2026-11-28: following the text down was confusing).
// `log` is the panel's scrolling list; the /ask page scrolls the window.
export function scrollToLatestQuestion(log: HTMLElement | null, windowOffset?: number) {
  if (!log) return;
  const questions = log.querySelectorAll<HTMLElement>(".ask-turn");
  const last = questions[questions.length - 1];
  if (!last) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (windowOffset !== undefined) {
    // The page: reserve room under the newest question so it can reach the
    // top of the window before its answer has filled in, then scroll once.
    log.querySelectorAll<HTMLElement>(".ask-a").forEach(m => { m.style.minHeight = ""; });
    const answer = last.querySelector<HTMLElement>(".ask-a");
    const head = answer ? answer.getBoundingClientRect().top - last.getBoundingClientRect().top : 0;
    const dock = document.querySelector<HTMLElement>(".askp-dock")?.offsetHeight ?? 120;
    if (answer) answer.style.minHeight = `${Math.max(0, window.innerHeight - windowOffset - head - dock - 24)}px`;
    window.scrollTo({ top: Math.max(0, last.getBoundingClientRect().top + window.scrollY - windowOffset), behavior: still ? "auto" : "smooth" });
    return;
  }
  // Room under the newest question, so it can reach the top even before its
  // answer has filled in (earlier answers give theirs back).
  log.querySelectorAll<HTMLElement>(".ask-a").forEach(m => { m.style.minHeight = ""; });
  const answer = last.querySelector<HTMLElement>(".ask-a");
  const head = answer ? answer.getBoundingClientRect().top - last.getBoundingClientRect().top : 0;
  if (answer) answer.style.minHeight = `${Math.max(0, log.clientHeight - head - 64)}px`;
  const top = last.getBoundingClientRect().top - log.getBoundingClientRect().top + log.scrollTop - 16;
  log.scrollTo({ top: Math.max(0, top), behavior: still ? "auto" : "smooth" });
}
