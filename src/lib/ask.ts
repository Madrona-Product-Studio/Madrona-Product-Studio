// Open the Ask Madrona panel (src/components/AskMadrona.tsx) from any page.
// With a question, the panel opens and asks it.
export function openAsk(q?: string) {
  window.dispatchEvent(new CustomEvent("madrona:ask", { detail: { q } }));
}
