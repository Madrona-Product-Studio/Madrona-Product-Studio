// One Ask conversation: the turns, and the streaming request that fills in an
// answer. No site imports: the endpoint, the storage key, the analytics
// callback and the wording all come in as options.
//
// The endpoint contract (the site's api/ask.ts):
//   POST { question, history: [{ role, content }], page? }
//     -> text/event-stream of `data: {"type":"text","text":"…"}` lines, then
//        `data: {"type":"done"}` (or `{"type":"error"}`)
//   A 400 or 429 answers JSON `{ error: "plain words" }`, shown as they are.
//
// One conversation per tab, kept in sessionStorage under `storageKey`, so two
// surfaces that share a key (the panel and a full page) carry on from each
// other.
import { useCallback, useEffect, useRef, useState } from "react";

/** `stopped`: the visitor pressed Stop, or the stream ended early; the text so far is kept. `error`: nothing usable came back. */
export type AskTurn = { role: "user" | "assistant"; content: string; error?: boolean; stopped?: boolean };

export type AskEvent = (name: string, data: Record<string, string | number>) => void;

export type AskErrors = { offline: string; network: string; empty: string };

export type AskConversationOptions = {
  /** Where questions are posted. */
  endpoint: string;
  /** Sent with each question so the assistant knows where the visitor is. */
  page?: string;
  /** sessionStorage key. Default "ask-conversation". */
  storageKey?: string;
  /** Analytics: "ask_question" { page } and "ask_answer" { page, outcome, links }. Never carries what was typed or answered. */
  onEvent?: AskEvent;
  /** Labels a finished answer for the "ask_answer" event (for example answered / declined). Default "answered". */
  classify?: (text: string) => string;
  /** Plain wording for the three failures that have no server message. */
  errors?: Partial<AskErrors>;
};

export const ASK_ERRORS: AskErrors = {
  offline: "Ask Madrona isn't answering right now. Your question is still here.",
  network: "Nothing is wrong with your question, and it is still here.",
  empty: "No answer came back. Your question is still here.",
};

const countLinks = (text: string) => (text.match(/\[[^\]]+\]\(\/[^)\s]*\)/g) ?? []).length;

function load(key: string): AskTurn[] {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) || "[]");
    return Array.isArray(saved)
      ? saved.filter(t => t && typeof t.content === "string" && (t.role === "user" || t.role === "assistant")).map(t => ({ role: t.role, content: t.content, stopped: Boolean(t.stopped) }))
      : [];
  } catch { return []; }
}

export function useAskConversation(options: AskConversationOptions) {
  const key = options.storageKey ?? "ask-conversation";
  const [turns, setTurns] = useState<AskTurn[]>(() => load(key));
  const [busy, setBusy] = useState(false);
  const turnsRef = useRef(turns);
  const abort = useRef<AbortController | null>(null);
  const opts = useRef(options);
  useEffect(() => { opts.current = options; });
  useEffect(() => { turnsRef.current = turns; }, [turns]);

  useEffect(() => {
    try { sessionStorage.setItem(key, JSON.stringify(turns.filter(t => !t.error).slice(-12))); } catch { /* private mode */ }
  }, [turns, key]);

  // Ask a question. With `retry`, the last question and its failed or stopped
  // answer are replaced rather than repeated.
  const run = useCallback(async (raw: string, retry = false) => {
    const question = raw.trim();
    if (!question || abort.current) return;
    const { endpoint, page = "", onEvent, classify } = opts.current;
    const errors = { ...ASK_ERRORS, ...opts.current.errors };
    const base = retry ? turnsRef.current.slice(0, -2) : turnsRef.current;
    const history = base.filter(t => !t.error && !t.stopped).slice(-8).map(({ role, content }) => ({ role, content }));
    const controller = new AbortController();
    abort.current = controller;
    setBusy(true);
    const started: AskTurn[] = [...base, { role: "user", content: question }, { role: "assistant", content: "" }];
    turnsRef.current = started;
    setTurns(started);
    onEvent?.("ask_question", { page });
    const setReply = (content: string, flags: { error?: boolean; stopped?: boolean } = {}) => setTurns(t => [...t.slice(0, -1), { role: "assistant", content, ...flags }]);
    let text = "";
    let done = false;
    try {
      const res = await fetch(endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question, history, page }), signal: controller.signal });
      if (!res.ok || !res.body || !(res.headers.get("content-type") ?? "").includes("text/event-stream")) {
        const body = await res.json().catch(() => ({}));
        // The route's own words for limits and too-long questions are plain; anything else gets ours.
        throw new Error((res.status === 429 || res.status === 400) && typeof body.error === "string" ? body.error : errors.offline);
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
          else if (event.type === "error") throw new Error(errors.network);
        }
      }
      if (!text) throw new Error(errors.empty);
      // A stream that ends without "done" was cut off: keep the text, mark it.
      if (!done) setReply(text, { stopped: true });
      // What the answer did, as a label only: no question or answer text.
      // A stream that was cut off counts as an error, not as an answer.
      onEvent?.("ask_answer", { page, outcome: done ? (classify?.(text) ?? "answered") : "error", links: done ? countLinks(text) : 0 });
    } catch (error) {
      // The visitor pressing Stop is their choice, not a failure: no event.
      if (!controller.signal.aborted) onEvent?.("ask_answer", { page, outcome: "error", links: 0 });
      if (text) setReply(text, { stopped: true });
      else if (controller.signal.aborted) setTurns(t => t.slice(0, -1).concat({ role: "assistant", content: "", stopped: true }));
      else setReply(error instanceof Error && error.message ? error.message : errors.network, { error: true });
    } finally {
      abort.current = null;
      setBusy(false);
    }
  }, []);

  const ask = useCallback((q: string) => { void run(q); }, [run]);
  const stop = useCallback(() => { abort.current?.abort(); }, []);
  const retry = useCallback(() => {
    const last = [...turnsRef.current].reverse().find(t => t.role === "user");
    if (last) void run(last.content, true);
  }, [run]);
  const clear = useCallback(() => { abort.current?.abort(); turnsRef.current = []; setTurns([]); }, []);
  const lastQuestion = useCallback(() => [...turnsRef.current].reverse().find(t => t.role === "user")?.content ?? "", []);
  // Pick up what another surface with the same key did since this one last looked.
  const sync = useCallback(() => {
    if (abort.current) return;
    const saved = load(key);
    const mine = turnsRef.current.filter(t => !t.error);
    if (JSON.stringify(saved) !== JSON.stringify(mine.map(t => ({ role: t.role, content: t.content, stopped: Boolean(t.stopped) })))) { turnsRef.current = saved; setTurns(saved); }
  }, [key]);
  return { turns, busy, ask, stop, retry, clear, lastQuestion, sync };
}

export type AskConversation = ReturnType<typeof useAskConversation>;
