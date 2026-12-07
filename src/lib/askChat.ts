// The Ask conversation, shared by the corner panel (components/AskMadrona.tsx)
// and the full page (/ask, pages/v3/AskPage.tsx), 2026-11-28. One
// conversation per tab, kept in sessionStorage, so starting in the panel and
// opening /ask carries on where you were.
import { useCallback, useEffect, useRef, useState } from "react";
import askIndex from "../data/askIndex.json";
import { track } from "./analytics";
import { classifyAnswer, linkCount } from "./askSignals";

export type Turn = { role: "user" | "assistant"; content: string; error?: boolean };

const KEY = "ask-madrona";

// Starters for the four doors, plus a couple that show what Ask can point to.
export const STARTER_GROUPS: { door: string; questions: string[] }[] = [
  { door: "AI & automation", questions: ["Can AI chase my overdue invoices?", "Show me an AI agent that actually works", "What should I not use AI for?"] },
  { door: "Branding & web design", questions: ["What does a new website cost, and how long does it take?", "Do I need a new brand or just a new site?"] },
  { door: "Ecommerce & loyalty", questions: ["Why not just use a website builder for my store?", "How do I get customers to come back?"] },
  { door: "App & product development", questions: ["I have an idea for an app. Where do I start?", "How do I test an idea before building it?"] },
];
export const STARTERS = ["Can AI chase my overdue invoices?", "Show me an AI agent that actually works", "What does a new website cost, and how long does it take?", "I have an idea for an app. Where do I start?", "What should I not use AI for?"];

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
  for (const m of text.matchAll(LINK)) { const p = PLACES.get(m[2]); if (p && !out.some(o => o.href === p.href)) out.push(p); }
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

function load(): Turn[] {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) || "[]");
    return Array.isArray(saved) ? saved.filter(t => t && typeof t.content === "string" && (t.role === "user" || t.role === "assistant")) : [];
  } catch { return []; }
}

export function useAskChat(pathname: string) {
  const [turns, setTurns] = useState<Turn[]>(load);
  const [busy, setBusy] = useState(false);
  const turnsRef = useRef(turns);
  useEffect(() => { turnsRef.current = turns; }, [turns]);

  useEffect(() => {
    try { sessionStorage.setItem(KEY, JSON.stringify(turns.filter(t => !t.error).slice(-12))); } catch { /* private mode */ }
  }, [turns]);

  const ask = useCallback(async (raw: string) => {
    const question = raw.trim();
    if (!question || busy) return;
    const history = turnsRef.current.filter(t => !t.error).slice(-8).map(({ role, content }) => ({ role, content }));
    setBusy(true);
    setTurns(t => [...t, { role: "user", content: question }, { role: "assistant", content: "" }]);
    track("ask_question", { page: pathname });
    const setReply = (content: string, error = false) => setTurns(t => [...t.slice(0, -1), { role: "assistant", content, error }]);
    let text = "";
    try {
      const res = await fetch("/api/ask", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question, history, page: pathname }) });
      if (!res.ok || !res.body || !(res.headers.get("content-type") ?? "").includes("text/event-stream")) {
        const body = await res.json().catch(() => ({}));
        throw new Error(typeof body.error === "string" ? body.error : "The assistant isn't available right now. Tell us about your project and a person will answer.");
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
      if (!text) throw new Error("No answer came back. Try again, or start a conversation with a person.");
      // What the answer did, as a label only: no question or answer text.
      track("ask_answer", { page: pathname, outcome: classifyAnswer(text), links: linkCount(text) });
    } catch (error) {
      track("ask_answer", { page: pathname, outcome: "error", links: 0 });
      const message = error instanceof Error && error.message ? error.message : "Something went wrong. Try again, or start a conversation with a person.";
      setReply(text ? `${text}\n\n${message}` : message, true);
    } finally {
      setBusy(false);
    }
  }, [busy, pathname]);

  const clear = useCallback(() => setTurns([]), []);
  return { turns, busy, ask, clear };
}

// When a question is asked, bring it to the top of the conversation once and
// leave it there while the answer streams in below, so the answer is read from
// its first line (Charlie, 2026-11-28: following the text down was confusing).
export function scrollToLatestQuestion(log: HTMLElement | null) {
  if (!log) return;
  const questions = log.querySelectorAll<HTMLElement>(".ask-msg-user");
  const last = questions[questions.length - 1];
  if (!last) return;
  // Room under the newest question, so it can reach the top even before its
  // answer has filled in (earlier answers give theirs back).
  log.querySelectorAll<HTMLElement>(".ask-msg-assistant").forEach(m => { m.style.minHeight = ""; });
  const answer = last.nextElementSibling as HTMLElement | null;
  if (answer) answer.style.minHeight = `${Math.max(0, log.clientHeight - last.offsetHeight - 48)}px`;
  const top = last.getBoundingClientRect().top - log.getBoundingClientRect().top + log.scrollTop - 12;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  log.scrollTo({ top: Math.max(0, top), behavior: still ? "auto" : "smooth" });
}

