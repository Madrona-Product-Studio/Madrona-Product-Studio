// Anonymous signals from the Ask panel (2026-12-06). What each answer did, as
// a label, so Vercel Analytics can count answered / clarified / handed off /
// declined without ever sending what anyone typed or what the model wrote.
// The panel's promise is "Nothing you type is stored"; these events carry no
// question or answer text, only labels and counts (see evals/README.md).
//
// Import-free so the eval's tests can check it agrees with obvious cases.

export type AskOutcome = "answered" | "clarified" | "handoff" | "declined" | "error";

const DECLINED = /not something this panel can help with|this panel is (for|here for)|outside what (this panel|I can)|can'?t help with that here/i;
const HANDOFF = /\(\/connect\)|hello@madronaproduct\.com|contact page|send (us )?a note/i;

export function classifyAnswer(text: string): AskOutcome {
  const body = text.replace(/\n?\s*Follow-ups?:.*$/is, "").trim();
  if (!body) return "error";
  if (DECLINED.test(body)) return "declined";
  if (HANDOFF.test(body)) return "handoff";
  const words = body.split(/\s+/).length;
  const last = body.split(/(?<=[.!?])\s+/).pop() ?? "";
  if (words < 70 && last.trim().endsWith("?") && !/\]\(\//.test(body)) return "clarified";
  return "answered";
}

// Links an answer showed, counted (not listed: the paths are fine to send,
// but ask_link already records the one that was clicked).
export function linkCount(text: string): number {
  return (text.match(/\[[^\]]+\]\(\/[^)\s]*\)/g) ?? []).length;
}

// Did this visitor use Ask earlier in this tab? Reads only whether the Ask
// conversation (kept in sessionStorage by lib/askChat.ts) has a question in
// it, so a contact_submit event can say after_ask: yes/no.
export function askedThisVisit(): boolean {
  try {
    const saved = JSON.parse(sessionStorage.getItem("ask-madrona") || "[]");
    return Array.isArray(saved) && saved.some((t: { role?: string }) => t?.role === "user");
  } catch { return false; }
}
