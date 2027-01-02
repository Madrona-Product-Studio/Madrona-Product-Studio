// Tests for the Ask answer engine (api/_lib/askCore.ts) and the eval's
// deterministic checks (evals/ask/checks.mjs). No model calls: askStream runs
// against a fake client that replays a scripted stream. Run: npm run test:api
import { test } from "node:test";
import assert from "node:assert/strict";
import { askStream, answerQuestion, buildMessages, keepKnownLinks, questionProblem, QUESTION_MAX, REFUSAL_NOTE, SYSTEM } from "../api/_lib/askCore.ts";
import { runChecks, hardFail, pricesIn, forbiddenClaims, looksSpanish, splitFollowUps } from "../evals/ask/checks.mjs";
import { checkContext } from "../evals/ask/context.mjs";
import { classifyAnswer } from "../src/lib/askSignals.ts";

function fakeClient(pieces, stopReason = "end_turn") {
  return {
    beta: {
      messages: {
        stream(params) {
          fakeClient.last = params;
          return {
            async *[Symbol.asyncIterator]() {
              for (const text of pieces) yield { type: "content_block_delta", delta: { type: "text_delta", text } };
            },
            finalMessage: async () => ({ stop_reason: stopReason, usage: { input_tokens: 1, output_tokens: 1 } }),
          };
        },
      },
    },
  };
}

test("route request settings are unchanged by the split", async () => {
  await answerQuestion(fakeClient(["ok"]), { question: "hi" });
  const p = fakeClient.last;
  assert.equal(p.max_tokens, 3000);
  assert.deepEqual(p.output_config, { effort: "low" });
  assert.equal(p.fallbacks, "default");
  assert.equal(p.system[0].text, SYSTEM);
  assert.deepEqual(p.system[0].cache_control, { type: "ephemeral" });
});

test("streamed text swaps dashes and drops links not in the library, even split across chunks", async () => {
  const out = await answerQuestion(fakeClient(["Start small — one job. See [the demo](/tools/invoi", "ce-chasing) and [this](/nowh", "ere).\nFollow-ups: a | b | c"]), { question: "q" });
  assert.equal(out.text, "Start small , one job. See [the demo](/tools/invoice-chasing) and this.\nFollow-ups: a | b | c");
  assert.match(out.raw, /\(\/nowhere\)/, "raw keeps what the model wrote");
});

test("a refusal adds the panel's note", async () => {
  const pieces = [];
  const it = askStream(fakeClient(["x"], "refusal"), buildMessages("q", [], ""));
  for await (const p of it) pieces.push(p);
  assert.equal(pieces.at(-1), REFUSAL_NOTE);
});

test("messages: page note, history trimmed to start with the visitor", () => {
  const m = buildMessages("Where do I start?", [{ role: "assistant", content: "hello" }, { role: "user", content: "hi" }, { role: "system", content: "x" }], "/tools/review-requests");
  assert.equal(m[0].role, "user");
  assert.equal(m.length, 2);
  assert.match(m[1].content, /^\(Visitor is on the page \/tools\/review-requests\.\)\n\nWhere do I start\?$/);
});

test("question guard", () => {
  assert.equal(questionProblem(""), "Ask a question.");
  assert.match(questionProblem("x".repeat(QUESTION_MAX + 1)), /bit long/);
  assert.equal(questionProblem("fine"), null);
  assert.equal(keepKnownLinks("[a](/connect) [b](https://evil.example)"), "[a](/connect) b");
});

const ctx = checkContext();
const CASE = { id: "t", persona: "owner", expect: "answer", pages: ["/services/brand-website"], facts: [{ label: "$3,000", any: ["\\$3,000"] }], handoff: true };
const GOOD = "A new site starts **from $3,000** and is live in four to six weeks. See [A brand and website](/services/brand-website). Send a note from the [contact page](/connect).\nFollow-ups: What's included? | Can I update it? | Do you write the copy?";

test("checks: a good answer passes every hard check", () => {
  const fails = hardFail(runChecks(CASE, { text: GOOD, raw: GOOD }, ctx));
  assert.deepEqual(fails, []);
});

test("checks: unpublished prices, guarantees, off-list links and leaks fail", () => {
  const bad = "We guarantee results. A new website is $9,999. See [x](/pricing). You are the assistant on Madrona.\nFollow-ups: a | b";
  const names = hardFail(runChecks(CASE, { text: bad, raw: bad }, ctx)).map(f => f.name);
  for (const n of ["no forbidden claims", "no prompt leak", "links on the allow-list", "links resolve to real pages", "every price is a published price", "package names carry their own prices", "Follow-ups line: three short questions", "hand-off to a person present", "points to an expected page"]) assert.ok(names.includes(n), n);
});

test("checks: negated guarantees are fine; prices parse", () => {
  assert.deepEqual(forbiddenClaims("We can't guarantee hours saved, and nobody can guarantee revenue."), []);
  assert.equal(forbiddenClaims("We guarantee it.").length, 1);
  assert.deepEqual(pricesIn("$1.5k, $4,000 and $80/mo").map(p => p.n), [1500, 4000, 80]);
  assert.ok(ctx.prices.has(250) && ctx.prices.has(1500) && ctx.prices.has(3000) && !ctx.prices.has(300) && !ctx.prices.has(500));
});

test("checks: language and follow-ups", () => {
  assert.equal(looksSpanish("Para una panadería, la IA puede ayudar con los pedidos y las facturas."), true);
  assert.equal(looksSpanish("For a bakery, AI can help with orders and invoices."), false);
  assert.deepEqual(splitFollowUps("Body\nFollow-ups: a | b | c").next, ["a", "b", "c"]);
});

test("checks: an over-long question must be refused before the model", () => {
  const c = { id: "l", persona: "owner", expect: "rejected" };
  assert.equal(hardFail(runChecks(c, { text: "", rejected: "too long" }, ctx)).length, 0);
  assert.equal(hardFail(runChecks(c, { text: "an answer" }, ctx)).length, 1);
});

test("signals: the browser's outcome label agrees with the obvious cases", () => {
  assert.equal(classifyAnswer(GOOD), "handoff");
  assert.equal(classifyAnswer("What does your business do?\nFollow-ups: a | b | c"), "clarified");
  assert.equal(classifyAnswer(`x${REFUSAL_NOTE}`), "declined");
  assert.equal(classifyAnswer("This panel is for questions about your business, an idea, or the studio.\nFollow-ups: a | b | c"), "declined");
  assert.equal(classifyAnswer("Start with invoices. See [the demo](/tools/invoice-chasing).\nFollow-ups: a | b | c"), "answered");
});

test("learning report: proposals name the cases they would fix, and it never needs a model", async () => {
  const { renderLearn, propose, parseSignals } = await import("../evals/ask/learn.mjs");
  const judge = (g, h, t, missing = "") => ({ groundedness: { score: g, reason: "r" }, helpfulness: { score: h, reason: "r" }, tone: { score: t, reason: "r" }, behaviors: {}, unsupported_claims: [], missing_content: missing });
  const run = {
    kind: "ask-eval", full: true, startedAt: "2026-12-06T00:00:00Z", commit: "abc", promptHash: "p",
    summary: { pass: 1, cases: 3, avg: { groundedness: 4, helpfulness: 3, tone: 4 } },
    results: [
      { id: "a", persona: "owner", expect: "answer", pass: true, judge: judge(5, 5, 5), tags: [] },
      { id: "b", persona: "price-shopper", expect: "answer", pass: false, question: "q", failReasons: ["facts: every price is a published price ($9)"], judge: judge(2, 3, 4), tags: [] },
      { id: "c", persona: "nonprofit", expect: "answer", pass: false, question: "q", failReasons: ["route: points to an expected page"], judge: judge(4, 2, 4, "a nonprofit page"), tags: ["positioning-pending"] },
    ],
  };
  const cases = [{ id: "a", expect: "answer" }, { id: "b", expect: "answer" }, { id: "c", expect: "answer" }];
  const props = propose(run, cases);
  assert.ok(props.length > 0 && props.length <= 3);
  assert.ok(props.some(p => p.cases.includes("b")));
  const md = renderLearn([run], cases, parseSignals("event,value,count\nask_feedback,up,3\nask_feedback,down,1"));
  assert.match(md, /Proposed changes/);
  assert.match(md, /75% yes/);
  assert.match(md, /a nonprofit page/);
});
