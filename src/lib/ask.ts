// Open the Ask Madrona panel (src/components/AskMadrona.tsx) from any page.
// With a question, the panel opens and asks it. There is no floating button:
// every way in is a control on the page that calls this (the nav's "Ask a
// question", the home hero, "Ask about this service", the footer).
//   source    where the open came from, for the ask_open event
//   about     what the page is about ("AI & automation"); the panel shows it
//             under the field until the visitor dismisses it
//   returnTo  the control that gets focus back when the panel closes
//             (default: whatever had focus when this was called)
export type OpenAskOptions = { source?: string; about?: string; returnTo?: HTMLElement | null };
export function openAsk(q?: string, options: OpenAskOptions = {}) {
  window.dispatchEvent(new CustomEvent("madrona:ask", { detail: { q, ...options } }));
}

// The /ask page's own field and note (the panel's words live in AskMadrona.tsx).
export const ASK_PROMPT = "What do you run, and what's slowing you down?";
// True to what happens (api/ask.ts, lib/analytics.ts): the words go to the AI
// provider to write the answer; the studio keeps no copy; the tab keeps the
// conversation until it is closed or cleared.
export const ASK_DISCLOSURE = "Written by AI, so check anything important. What you type goes to our AI provider to write the answer. We don't keep a copy.";

// The face for the /ask page only, fetched when the page opens.
export function warmAskFont() {
  try { void document.fonts?.load('400 17px "Atkinson Hyperlegible Next"'); } catch { /* old browsers */ }
}
