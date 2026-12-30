// The prompt behind /api/read-assist, with its honesty constraints.
//
// Why they exist: the assessment's whole promise is that every line derives
// from what the visitor said. The model is never asked to judge the business
// or invent a recommendation. It may only pick from the fixed chip taxonomy
// (so a suggestion is always something the deterministic engine already
// knows how to handle), and the visitor still has to tap to add it.

import { openerChips, type ChipId } from "../pages/v3/opportunityEngine.js";

export const CHIP_IDS: ChipId[] = openerChips.map(c => c.chip);

// Model: a small, fast one; the task is classification, and the client
// gives up after 3.5 s regardless.
export const ASSIST_MODEL = "claude-haiku-4-5";

export const CHIP_SYSTEM = [
  "You read one sentence a small-business owner wrote about what eats their week and match it to a fixed list of twelve jobs.",
  "Return up to three job ids from the list, most likely first, each with a one-line reason in plain words that quotes or closely paraphrases what they wrote.",
  "Only suggest a job the text actually points at. If nothing matches, return an empty list. Never invent a job outside the list, never suggest one already flagged, and never add advice.",
  "Reasons: under fifteen words, no numbers, no dashes, no exclamation marks, no marketing language.",
  "",
  "The twelve jobs (id: what it means):",
  ...openerChips.map(c => `${c.chip}: ${c.label}`),
].join("\n");

export const CHIP_SCHEMA = {
  type: "object",
  properties: {
    suggestions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          chip: { type: "string", enum: CHIP_IDS },
          reason: { type: "string" },
        },
        required: ["chip", "reason"],
        additionalProperties: false,
      },
    },
  },
  required: ["suggestions"],
  additionalProperties: false,
} as const;
