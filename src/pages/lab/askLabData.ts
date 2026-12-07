// TEMP LAB (2026-12-06): shared data for the Ask take-two lab. Remove with the lab.
export type Concept = "a1" | "a2" | "a3";
export type TypeSys = "t0" | "t1" | "t2" | "t3";
export type PhaseX = "empty" | "streaming" | "answered" | "expanded" | "askback" | "error" | "handoff";
export const PHASES_X: PhaseX[] = ["empty", "streaming", "answered", "expanded", "askback", "error", "handoff"];
export const PHASE_X_LABEL: Record<PhaseX, string> = { empty: "Empty", streaming: "Streaming", answered: "Answered", expanded: "Refined or expanded", askback: "Ask back (A2)", error: "Error", handoff: "Hand-off" };

export const TYPE_INFO: Record<TypeSys, { name: string; families: string; licence: string; why: string }> = {
  t0: { name: "T0 · The site today, set well", families: "Hanken Grotesk headings, Inter body", licence: "Both SIL OFL 1.1", why: "The control. Same families as madronaproduct.com, with two sizes, more leading and one label style." },
  t1: { name: "T1 · Editorial", families: "Newsreader for reading, Instrument Sans for the interface", licence: "Both SIL OFL 1.1 (Google Fonts)", why: "Answers read like a short piece of writing, not UI. The visitor's words in italic, the studio's in roman." },
  t2: { name: "T2 · Plain and legible", families: "Atkinson Hyperlegible Next, one family", licence: "SIL OFL 1.1 (Braille Institute, via Google Fonts)", why: "Built for low vision and clear letterforms. Character from discipline, and the strongest fit for the food bank." },
  t3: { name: "T3 · Warm with figures", families: "Literata for reading, IBM Plex Mono for labels and figures", licence: "Both SIL OFL 1.1 (Google Fonts)", why: "A warm screen text face, with a mono accent that makes prices, dates and labels read as facts." },
};
