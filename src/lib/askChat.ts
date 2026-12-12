// The Ask conversation, shared by the corner panel (components/AskMadrona.tsx)
// and the full page (/ask, pages/v3/AskPage.tsx), 2026-11-28. One
// conversation per tab, kept in sessionStorage, so starting in the panel and
// opening /ask carries on where you were.
//
// 2026-12-06 (R2): Stop and Try again; a stream counts as finished only when
// the server sends "done"; plain error wording; and the short brief that
// "Talk to a person" carries to /connect.
import { useCallback, useEffect, useRef, useState } from "react";
import askIndex from "../data/askIndex.json";
import { track } from "./analytics";
import { classifyAnswer, linkCount } from "./askSignals";

// `stopped`: the visitor pressed Stop, or the stream ended early; the text so
// far is kept and marked incomplete. `error`: nothing usable came back.
export type Turn = { role: "user" | "assistant"; content: string; error?: boolean; stopped?: boolean };

const KEY = "ask-madrona";
export const BRIEF_KEY = "ask-brief";

// Owners' own words (2026-12-06). The panel shows three; /ask shows two per door.
export const STARTERS = [
  "I spend Friday nights chasing invoices. Can AI do that?",
  "Our website is five years old. Is it worth redoing?",
  "I have an app idea and no developer. Where do I start?",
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

// The model ends each answer with "Follow-ups: a | b | c" (api/ask.ts). Split it
// off; while streaming, hide any partial start of that line too.
export function splitFollowUps(text: string): { body: string; next: string[] } {
  const m = text.match(/\n?\s*Follow-ups?:\s*(.*)$/i);
  if (m) return { body: text.slice(0, m.index).trimEnd(), next: m[1].split("|").map(q => q.trim().replace(/^["“]|["”]$/g, "")).filter(q => q.length > 2 && q.length < 90).slice(0, 3) };
  const partial = text.match(/\n\s*F(o(l(l(o(w(-(u(p(s)?)?)?)?)?)?)?)?)?$/i);
  return { body: partial ? text.slice(0, partial.index).trimEnd() : text, next: [] };
}

// Plain wording for every failure; never setup or provider language.
const ERR = {
  offline: "Ask isn't answering right now. Your question is saved.",
  network: "That one didn't come through. Your question is saved.",
  empty: "No answer came back. Your question is saved.",
};

function load(): Turn[] {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) || "[]");
    return Array.isArray(saved)
      ? saved.filter(t => t && typeof t.content === "string" && (t.role === "user" || t.role === "assistant")).map(t => ({ role: t.role, content: t.content, stopped: Boolean(t.stopped) }))
      : [];
  } catch { return []; }
}

export function useAskChat(pathname: string) {
  const [turns, setTurns] = useState<Turn[]>(load);
  const [busy, setBusy] = useState(false);
  const turnsRef = useRef(turns);
  const abort = useRef<AbortController | null>(null);
  useEffect(() => { turnsRef.current = turns; }, [turns]);

  useEffect(() => {
    try { sessionStorage.setItem(KEY, JSON.stringify(turns.filter(t => !t.error).slice(-12))); } catch { /* private mode */ }
  }, [turns]);

  // Ask a question. With `retry`, the last question and its failed or stopped
  // answer are replaced rather than repeated.
  const run = useCallback(async (raw: string, retry = false) => {
    const question = raw.trim();
    if (!question || abort.current) return;
    const base = retry ? turnsRef.current.slice(0, -2) : turnsRef.current;
    const history = base.filter(t => !t.error && !t.stopped).slice(-8).map(({ role, content }) => ({ role, content }));
    const controller = new AbortController();
    abort.current = controller;
    setBusy(true);
    setTurns([...base, { role: "user", content: question }, { role: "assistant", content: "" }]);
    track("ask_question", { page: pathname });
    const setReply = (content: string, flags: { error?: boolean; stopped?: boolean } = {}) => setTurns(t => [...t.slice(0, -1), { role: "assistant", content, ...flags }]);
    let text = "";
    let done = false;
    try {
      const res = await fetch("/api/ask", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question, history, page: pathname }), signal: controller.signal });
      if (!res.ok || !res.body || !(res.headers.get("content-type") ?? "").includes("text/event-stream")) {
        const body = await res.json().catch(() => ({}));
        // The route's own words for limits and too-long questions are plain; anything else gets ours.
        throw new Error((res.status === 429 || res.status === 400) && typeof body.error === "string" ? body.error : ERR.offline);
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { value, done: end } = await reader.read();
        if (end) break;
        buffer += decoder.decode(value, { stream: true });
        let cut: number;
        while ((cut = buffer.indexOf("\n\n")) >= 0) {
          const line = buffer.slice(0, cut).trim();
          buffer = buffer.slice(cut + 2);
          if (!line.startsWith("data: ")) continue;
          const event = JSON.parse(line.slice(6));
          if (event.type === "text") { text += event.text; setReply(text); }
          else if (event.type === "done") done = true;
          else if (event.type === "error") throw new Error(ERR.network);
        }
      }
      if (!text) throw new Error(ERR.empty);
      // A stream that ends without "done" was cut off: keep the text, mark it.
      if (!done) setReply(text, { stopped: true });
      // What the answer did, as a label only: no question or answer text.
      // A stream that was cut off counts as an error, not as an answer.
      track("ask_answer", { page: pathname, outcome: done ? classifyAnswer(text) : "error", links: done ? linkCount(text) : 0 });
    } catch (error) {
      // The visitor pressing Stop is their choice, not a failure: no event.
      if (!controller.signal.aborted) track("ask_answer", { page: pathname, outcome: "error", links: 0 });
      if (text) setReply(text, { stopped: true });
      else if (controller.signal.aborted) setTurns(t => t.slice(0, -1).concat({ role: "assistant", content: "", stopped: true }));
      else setReply(error instanceof Error && error.message ? error.message : ERR.network, { error: true });
    } finally {
      abort.current = null;
      setBusy(false);
    }
  }, [pathname]);

  const ask = useCallback((q: string) => { void run(q); }, [run]);
  const stop = useCallback(() => { abort.current?.abort(); }, []);
  const retry = useCallback(() => {
    const last = [...turnsRef.current].reverse().find(t => t.role === "user");
    if (last) void run(last.content, true);
  }, [run]);
  const clear = useCallback(() => setTurns([]), []);
  const lastQuestion = useCallback(() => [...turnsRef.current].reverse().find(t => t.role === "user")?.content ?? "", []);
  return { turns, busy, ask, stop, retry, clear, lastQuestion };
}

// "Talk to a person": the conversation as a short brief the visitor reads and
// can edit on /connect before anything is sent. Kept in this tab only
// (sessionStorage), so none of it travels in a URL.
export function handOff(turns: Turn[]) {
  const questions = turns.filter(t => t.role === "user").map(t => t.content.trim()).slice(-4);
  const lastAnswer = [...turns].reverse().find(t => t.role === "assistant" && !t.error && t.content)?.content ?? "";
  const gist = splitFollowUps(lastAnswer).body.replace(LINK, "$1").replace(/\*\*/g, "").split(/\n+/).map(s => s.replace(/^\s*(-|\*|\d+\.)\s+/, "").trim()).find(Boolean) ?? "";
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
