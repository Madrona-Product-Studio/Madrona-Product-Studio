// "How we use AI, and how we don't" (site audit, 2026-12-21): the five
// commitments, said once and shown in three places (the home page, the AI
// page, and /nonprofits) by src/pages/v3/HowWeUseAi.tsx. Each restates
// something the site already says (the AI page's FAQ, "yours to keep, no
// lock-in"). They are promises, so the wording is Charlie's to confirm before
// this ships. One list, so the pages cannot drift.
export const AI_COMMITMENTS: { lead: string; body?: string }[] = [
  { lead: "We start with your week, not with a tool.", body: "Most ideas for using AI get crossed off. We help you find the few worth doing." },
  { lead: "A person approves anything that matters.", body: "Money, messages to the people you serve, and decisions about people stay with your staff." },
  { lead: "Your information stays yours.", body: "We set AI up on your own accounts and connect it only to what the job needs. Private records stay out until you have written the rules." },
  { lead: "Your team can run it without us.", body: "We teach it, leave a short written guide, and everything we set up is yours to keep." },
  { lead: "If AI is the wrong answer, we say so." },
];
