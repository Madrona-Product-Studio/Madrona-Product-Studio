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

test("the report: each step has a plain link label and a kind, and leftover ticks are listed", () => {
  const report = computeOpportunityReport({ chips: ["invoices", "books", "questions", "followup"], top: "questions" });
  assert.deepEqual(report.moves.map(m => m.move.chip), ["questions", "invoices"]);
  for (const { move } of report.moves) {
    assert.ok(!move.proofLabel.includes("→") && !/pattern|inventory/i.test(move.proofLabel), move.proofLabel);
    assert.ok(["runs", "drafts"].includes(move.kind));
  }
  assert.equal(report.moves[0].move.proofLabel, "Watch the demo: Customer email");
  assert.deepEqual(report.also.map(a => a.chip), ["books", "followup"]);
  assert.deepEqual(report.notes, []);
});

test("the visitor's own words land in the plan's notes", () => {
  const report = computeOpportunityReport({ chips: ["invoices"], otherText: "payroll takes all Friday" });
  assert.equal(report.notes.length, 1);
  assert.match(report.notes[0], /payroll takes all Friday/);
});

test("an older read that marked an area mostly handled keeps that explanation", () => {
  const report = computeOpportunityReport({ chips: ["invoices", "questions"], moneyHours: 2, customersHours: 0 });
  assert.deepEqual(report.moves.map(m => m.move.chip), ["invoices"]);
  assert.equal(report.notes.length, 1);
});

test("each step carries at most two links: tools from the inventory first, then a demo", () => {
  const report = computeOpportunityReport({ chips: ["invoices", "books", "scheduling", "quotes"], top: "invoices" });
  const byChip = Object.fromEntries(report.moves.map(m => [m.move.chip, m.move.resources]));
  assert.deepEqual(byChip.invoices.map(r => r.href), ["/thinking/ai-tools-for-small-business#job-invoices", "/tools/invoice-chasing"]);
  assert.match(byChip.invoices[0].linkLabel, /^Tools that do this: /);
  assert.ok(!byChip.scheduling.some(r => /^Tools that do this/.test(r.linkLabel)), "no tools claimed where the inventory has none");
  for (const list of Object.values(byChip)) assert.ok(list.length >= 1 && list.length <= 2);
  assert.deepEqual(report.also.map(a => [a.chip, a.afterStep]), [["books", 1]]);
});
