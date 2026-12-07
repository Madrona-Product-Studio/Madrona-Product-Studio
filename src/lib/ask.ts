// Open the Ask Madrona panel (src/components/AskMadrona.tsx) from any page.
// With a question, the panel opens and asks it.
export function openAsk(q?: string) {
  window.dispatchEvent(new CustomEvent("madrona:ask", { detail: { q } }));
}

export const ASK_INTRO = "A second opinion from a small studio that builds this for a living. Ask about AI, your website or your store.";
export const ASK_PROMPT = "What do you run, and what's slowing you down?";
// True to what happens (api/ask.ts, lib/analytics.ts): the words go to the AI
// provider to write the answer; the studio keeps no copy; the tab keeps the
// conversation until it is closed or cleared.
export const ASK_DISCLOSURE = "Written by AI, so check anything important. What you type goes to our AI provider to write the answer. We don't keep a copy.";

// The face for the Ask surfaces only, fetched when Ask is about to be used.
export function warmAskFont() {
  try { void document.fonts?.load('400 17px "Atkinson Hyperlegible Next"'); } catch { /* old browsers */ }
}
