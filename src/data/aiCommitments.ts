// "How we use AI, and how we don't" (site audit, 2026-12-21): the ground
// rules, said once and shown in three places (the home page, the AI page, and
// /nonprofits) by src/pages/v3/HowWeUseAi.tsx. They are promises, so the
// wording is Charlie's to confirm before this ships. One list, so the pages
// cannot drift; a page that needs its own wording for one rule passes an
// override keyed by that rule's id (commitmentsFor), never a second copy.
export type Commitment = { id: string; lead: string; body: string };

export const AI_COMMITMENTS: Commitment[] = [
  { id: "week", lead: "We start with your week, not with a tool.", body: "Most ideas for using AI get crossed off. We help you find the few worth doing." },
  { id: "approve", lead: "A person approves anything that matters.", body: "Money and messages to the people you serve wait for a person’s okay." },
  { id: "information", lead: "Your information stays yours.", body: "We set AI up on your own accounts and connect it only to what the job needs. Private records stay out until you have written the rules." },
  { id: "handover", lead: "Your team can run it without us.", body: "We teach it, leave a short written guide, and everything we set up is yours to keep." },
  { id: "people", lead: "We don’t use AI to decide who gets served, hired or funded.", body: "Decisions about people stay with your staff." },
];

// The line the list ends on, set apart from the numbered rules.
export const AI_CLOSER = "If AI is the wrong answer, we say so.";

export type CommitmentOverrides = Record<string, Partial<Omit<Commitment, "id">>>;

export function commitmentsFor(overrides: CommitmentOverrides = {}): Commitment[] {
  return AI_COMMITMENTS.map(c => ({ ...c, ...overrides[c.id] }));
}

// /nonprofits names the records and says what "the rules" are.
export const NONPROFIT_OVERRIDES: CommitmentOverrides = {
  information: { body: "We set AI up on your own accounts and connect it only to what the job needs. Client, donor and case records stay out until you have a one-page AI use policy, which we help you write." },
};
