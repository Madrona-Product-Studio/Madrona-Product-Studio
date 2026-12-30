// The AI opportunity assessment's engine and read links. The flow was
// shortened on 2026-12-30 (flag chips, name the one that costs the most,
// one optional AI question); links made before that must keep rendering.
import test from "node:test";
import assert from "node:assert/strict";
import { buildSequence, computeOpportunityReport, isComplete, summarizeAnswers } from "../src/pages/v3/opportunityEngine.ts";
import { decodeAnswers, encodeAnswers } from "../src/pages/v3/readLink.ts";

test("assessment: a read link made before the shorter flow still decodes and reads the same", () => {
  // Captured from production on 2026-12-29: six chips, hours and evidence per
  // area, all three closers answered.
  const a = decodeAnswers("IJbSSGsYUJA");
  assert.ok(a && isComplete(a));
  assert.equal(a.top, undefined);
  const r = computeOpportunityReport(a);
  assert.equal(r.title, "The back office that runs itself.");
  assert.deepEqual(r.moves.map(m => [m.rank, m.move.chip]), [["Now", "invoices"], ["Next", "questions"], ["Later", "quotes"], ["Also", "scheduling"]]);
  assert.equal(r.heard.length, 6);
});

test("assessment: the shorter flow asks at most two questions", () => {
  assert.deepEqual(buildSequence(["invoices"]).map(q => q.id), ["ai"]);
  const seq = buildSequence(["scheduling", "invoices", "questions"]);
  assert.deepEqual(seq.map(q => q.id), ["top", "ai"]);
  // Options follow the opener's order, not tap order.
  assert.deepEqual(seq[0].chipOptions, ["invoices", "questions", "scheduling"]);
});

test("assessment: the chip that costs the most leads the read", () => {
  const a = { chips: ["invoices", "books", "questions", "scheduling"], top: "scheduling", moneyEvidence: [0, 1], customersEvidence: [0], glueEvidence: [0] };
  assert.ok(isComplete(a));
  const r = computeOpportunityReport(a);
  assert.equal(r.dominantArea, "glue");
  assert.equal(r.nowChip, "scheduling");
  // Every flagged area still earns a move; money (two chips) outranks customers (one).
  assert.deepEqual(r.moves.map(m => m.move.chip), ["scheduling", "invoices", "questions"]);
  assert.match(summarizeAnswers(a), /Costs the most time: Scheduling\./);
});

test("assessment: top inside a two-chip area picks that chip, not the first one", () => {
  const r = computeOpportunityReport({ chips: ["invoices", "books"], top: "books", moneyEvidence: [0, 1] });
  assert.equal(r.nowChip, "books");
  assert.match(r.heard[0], /^Bookkeeping piles up/);
});

test("assessment: one chip is complete without a ranking answer; several are not", () => {
  assert.ok(isComplete({ chips: ["content"] }));
  assert.equal(computeOpportunityReport({ chips: ["content"] }).nowChip, "content");
  assert.equal(isComplete({ chips: ["content", "invoices"] }), false);
  assert.equal(isComplete({ chips: [] }), false);
});

test("assessment: a new read link round-trips, top chip and free text included", () => {
  const a = { chips: ["invoices", "reorders", "orders"], top: "reorders", ai: 2, otherText: "Payroll takes all Friday" };
  const back = decodeAnswers(encodeAnswers(a));
  assert.deepEqual(back.chips, ["invoices", "orders", "reorders"]);
  assert.equal(back.top, "reorders");
  assert.equal(back.ai, 2);
  assert.equal(back.otherText, "Payroll takes all Friday");
  // A top chip that is not flagged is dropped rather than trusted.
  assert.equal(decodeAnswers(encodeAnswers({ chips: ["invoices"], top: "books" })).top, undefined);
});
