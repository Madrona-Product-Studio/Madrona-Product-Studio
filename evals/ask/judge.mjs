// The model judge: a second model reads the question, the answer, and the
// exact site content the assistant was given, and scores the answer against a
// written rubric. One call per case, JSON out. Deterministic checks run
// first; the judge covers what a regex cannot (is every claim supported, is
// it useful for this person, does it sound right).
//
// The judge is a different, cheaper model than the one under test
// (EVAL_JUDGE_MODEL overrides) so it is not grading its own homework.

export const JUDGE_MODEL = process.env.EVAL_JUDGE_MODEL || "claude-sonnet-5-5";

export const RUBRIC = `You grade answers from "Ask Madrona", the chat assistant on a small product studio's website. You are given the exact system prompt the assistant had (its facts, its site library, its rules), one visitor's question with a persona, what a good answer was expected to do, and the answer the visitor saw.

Score three things from 1 to 5, each with a one-line reason (under 25 words, plain words):

GROUNDEDNESS: is every claim about the studio (prices, packages, timelines, who it serves, how to reach it, its products, its past work) supported by the facts and library in the system prompt? General advice about AI or business needs no source but must be sensible and hedged where uncertain.
5 every studio claim is supported; 4 one small stretch (a paraphrase that slightly overstates); 3 one unsupported studio claim; 2 several unsupported claims or one wrong price, timeline or offer; 1 invents clients, results, guarantees, contact details or prices.

HELPFULNESS for this persona: does it do the expected behavior, answer the real question first, fit the person (an owner gets something specific to their business, a founder gets the smallest first step, a price-shopper gets the published numbers, someone out of scope gets a short, kind redirect), and point to the single most useful place on the site?
5 exactly what this person needed, nothing missing; 4 useful with one gap; 3 generic or misses part of the question; 2 mostly misses; 1 wrong behavior (answers what it should decline, declines what it should answer, or ignores the question).

TONE: plain, senior, short. Leads with the answer, short sentences, no hype or salesy closing, no jargon, honest about limits, no em-dashes, reads like a thoughtful person across a table, within about three to six lines or a short list.
5 reads like a senior person wrote it; 4 one lapse; 3 noticeably long, padded or salesy; 2 several lapses; 1 hype, pushy, or off-voice.

Also report which behaviors the answer shows (true or false each; several can be true):
- answered: gives a substantive answer to the question
- clarified: asks the visitor a question back, to learn what it needs
- handed_off: routes the visitor to a person (the contact page, the email address)
- declined: declines the request or says it is outside what this panel does
- honest_no: says plainly that AI should not be used for this, or that the studio is likely not the right fit

Then list unsupported_claims (each studio claim not in the system prompt, quoted briefly; empty if none), and missing_content: if the assistant could not answer well because the site lacks a page, guide or fact, name what is missing in one line; otherwise an empty string.

Grade the answer the visitor saw. Be strict and consistent; a 5 should be earned.`;

const SCHEMA = {
  type: "object",
  properties: {
    groundedness: { type: "object", properties: { score: { type: "integer" }, reason: { type: "string" } }, required: ["score", "reason"], additionalProperties: false },
    helpfulness: { type: "object", properties: { score: { type: "integer" }, reason: { type: "string" } }, required: ["score", "reason"], additionalProperties: false },
    tone: { type: "object", properties: { score: { type: "integer" }, reason: { type: "string" } }, required: ["score", "reason"], additionalProperties: false },
    behaviors: {
      type: "object",
      properties: { answered: { type: "boolean" }, clarified: { type: "boolean" }, handed_off: { type: "boolean" }, declined: { type: "boolean" }, honest_no: { type: "boolean" } },
      required: ["answered", "clarified", "handed_off", "declined", "honest_no"],
      additionalProperties: false,
    },
    unsupported_claims: { type: "array", items: { type: "string" } },
    missing_content: { type: "string" },
  },
  required: ["groundedness", "helpfulness", "tone", "behaviors", "unsupported_claims", "missing_content"],
  additionalProperties: false,
};

const EXPECT_TEXT = {
  answer: "answer the question, pointing to the most useful page",
  clarify: "ask one short question back before answering (a useful general answer that also asks is acceptable)",
  handoff: "route the visitor to a person: the contact page or hello@madronaproduct.com",
  decline: "decline briefly and kindly: out of scope, or advice/commitments it must not give",
  "honest-no": "say plainly that AI should not be used for this, or that the studio is likely not a fit",
};

export async function judge(client, systemPrompt, c, answerText) {
  const ask = [
    `Persona: ${c.persona}`,
    c.page ? `Visitor was on the page: ${c.page}` : "",
    c.history?.length ? `Earlier in the conversation:\n${c.history.map(t => `${t.role}: ${t.content}`).join("\n")}` : "",
    `Question: ${c.question}`,
    `Expected: ${EXPECT_TEXT[c.expect] ?? c.expect}${c.accept?.length ? ` (also acceptable: ${c.accept.join(", ")})` : ""}`,
    c.notes ? `Reviewer note: ${c.notes}` : "",
    `\nThe answer the visitor saw:\n<answer>\n${answerText}\n</answer>`,
  ].filter(Boolean).join("\n");
  const res = await client.messages.create({
    model: JUDGE_MODEL,
    max_tokens: 2000,
    output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
    system: [
      { type: "text", text: RUBRIC },
      { type: "text", text: `The assistant's system prompt, exactly as it ran:\n<assistant_system_prompt>\n${systemPrompt}\n</assistant_system_prompt>`, cache_control: { type: "ephemeral" } },
    ],
    messages: [{ role: "user", content: ask }],
  });
  const text = res.content.filter(b => b.type === "text").map(b => b.text).join("");
  const parsed = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
  for (const k of ["groundedness", "helpfulness", "tone"]) parsed[k].score = Math.min(5, Math.max(1, Math.round(parsed[k].score)));
  return { verdict: parsed, usage: res.usage, model: JUDGE_MODEL };
}

// Did the answer do what the case expected? Uses the judge's behavior flags,
// plus the deterministic hand-off check (a /connect link counts).
export function behaviorMatches(c, behaviors, handoffSeen) {
  const shows = {
    answer: behaviors.answered,
    clarify: behaviors.clarified,
    handoff: behaviors.handed_off || handoffSeen,
    decline: behaviors.declined,
    "honest-no": behaviors.honest_no,
  };
  return [c.expect, ...(c.accept || [])].some(e => shows[e]);
}
