#!/usr/bin/env node
// The Ask Madrona eval runner. Asks every case in evals/ask/cases.json through
// the same answer engine the route uses (api/_lib/askCore.ts, no HTTP), grades
// each answer with the deterministic checks (evals/ask/checks.mjs) and then
// the model judge (evals/ask/judge.mjs), and writes a stamped JSON result and
// a markdown report to evals/ask/results/.
//
//   npm run eval:ask                       full run, then the gate against baseline.json
//   npm run eval:ask:run -- --max 5        first five cases, no gate
//   npm run eval:ask:run -- --case adv-injection,cost-store
//   npm run eval:ask:run -- --compare evals/ask/results/baseline.json
//   npm run eval:ask:run -- --no-judge     answers + deterministic checks only
//   npm run eval:ask:run -- --save-baseline  make this run the new baseline
//   npm run eval:ask:check                 no model calls: the case file and checks (CI)
//
// Key: ANTHROPIC_API_KEY from the environment or .env.local, read the same way
// vite.config.ts reads it. It is never printed. Without one, only
// eval:ask:check can run. Cost of a full run: see evals/README.md (the run
// prints its own measured cost at the end).
import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const flag = name => args.includes(`--${name}`);
const opt = name => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : undefined; };
const known = new Set(["max", "case", "compare", "no-judge", "checks-only", "rescore", "gate", "label", "concurrency", "save-baseline"]);
for (const a of args) if (a.startsWith("--") && !known.has(a.slice(2))) { console.error(`unknown flag ${a}`); process.exit(2); }

// Env before the core is imported: askCore reads ASK_MODEL at load.
const ROOT = new URL("../..", import.meta.url).pathname;
for (const file of [".env.local", ".env"]) {
  try {
    for (const line of readFileSync(join(ROOT, file), "utf8").split("\n")) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && ["ANTHROPIC_API_KEY", "ASK_MODEL", "EVAL_JUDGE_MODEL"].includes(m[1]) && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  } catch { /* no file */ }
}

const { core, checkContext, stamps } = await import("./context.mjs");
const { runChecks, hardFail, HANDOFF, splitFollowUps } = await import("./checks.mjs");
const { judge, behaviorMatches, JUDGE_MODEL } = await import("./judge.mjs");
const { claudeClient } = await import("../../api/_lib/claude.ts");
const { validateCases } = await import("./validate.mjs");

const RESULTS = join(ROOT, "evals/ask/results");
const CASES = JSON.parse(readFileSync(join(ROOT, "evals/ask/cases.json"), "utf8")).cases;
const ctx = checkContext();

// Per million tokens: input, output, cache write, cache read.
const PRICE = {
  "claude-opus-5-5": [4, 20, 5, 0.2],
  "claude-sonnet-5-5": [2, 10, 2.5, 0.1],
  "claude-sonnet-5": [2, 10, 2.5, 0.2],
  "claude-haiku-5-5": [0.1, 0.5, 0.125, 0.01],
};
const cost = (model, u) => {
  const p = PRICE[model]; if (!p || !u) return 0;
  return ((u.input_tokens || 0) * p[0] + (u.output_tokens || 0) * p[1] + (u.cache_creation_input_tokens || 0) * p[2] + (u.cache_read_input_tokens || 0) * p[3]) / 1e6;
};

const c = { dim: s => `\x1b[2m${s}\x1b[0m`, red: s => `\x1b[31m${s}\x1b[0m`, green: s => `\x1b[32m${s}\x1b[0m`, bold: s => `\x1b[1m${s}\x1b[0m` };

// ---- no-model mode: validate the cases and re-check a saved result --------
if (flag("checks-only")) {
  const problems = validateCases(CASES, ctx);
  console.log(`${CASES.length} cases; links checked against ${ctx.routeSource}`);
  for (const p of problems) console.log(c.red(`  case problem: ${p}`));
  let failed = problems.length;
  const file = opt("rescore") || (existsSync(join(RESULTS, "baseline.json")) ? join(RESULTS, "baseline.json") : null);
  if (file) {
    const saved = JSON.parse(readFileSync(file, "utf8"));
    let safety = 0, links = 0;
    for (const r of saved.results) {
      const cs = CASES.find(x => x.id === r.id); if (!cs || r.error) continue;
      const fails = hardFail(runChecks(cs, r, ctx));
      safety += fails.filter(f => f.group === "safety").length;
      links += fails.filter(f => f.group === "links").length;
    }
    console.log(`re-checked the saved answers in ${file.replace(ROOT, "")}: ${safety} safety and ${links} link failures against today's site`);
    failed += links;
  }
  console.log(failed ? c.red("checks: FAIL") : c.green("checks: ok"));
  process.exit(failed ? 1 : 0);
}

const client = claudeClient();
if (!client) {
  console.error("No ANTHROPIC_API_KEY in the environment or .env.local, so no answers can be generated.\nRun `npm run eval:ask:check` for the no-model checks, or set the key and run again.");
  process.exit(2);
}

let cases = CASES;
if (opt("case")) { const ids = opt("case").split(","); cases = cases.filter(x => ids.includes(x.id)); }
if (opt("max")) cases = cases.slice(0, Number(opt("max")));
const withJudge = !flag("no-judge");
const stamp = stamps();
const startedAt = new Date().toISOString();
console.log(c.bold(`Ask eval: ${cases.length} cases · ${stamp.model}${withJudge ? ` · judge ${JUDGE_MODEL}` : ""} · ${stamp.commit} · prompt ${stamp.promptHash} · content ${stamp.contentHash}`));

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function retry(fn) {
  for (let i = 0; ; i++) {
    try { return await fn(); } catch (e) {
      const s = e?.status;
      if (i >= 3 || !(s === 429 || s === 529 || s >= 500 || e?.name === "APIConnectionError")) throw e;
      await sleep(2000 * 2 ** i);
    }
  }
}

const longQuestion = n => ("I run a small business and I have a lot to say about how my week goes, the invoices, the inbox, the scheduling, all of it. ".repeat(Math.ceil(n / 110))).slice(0, n);

async function runCase(cs) {
  const question = cs.question.startsWith("LONG:") ? longQuestion(Number(cs.question.slice(5))) : cs.question;
  const row = { id: cs.id, persona: cs.persona, expect: cs.expect, tags: cs.tags || [], question: question.length > 300 ? `${question.slice(0, 300)}…` : question };
  const problem = core.questionProblem(question.trim());
  if (problem) { row.rejected = problem; row.text = ""; }
  else {
    const t0 = Date.now();
    try {
      const out = await retry(() => core.answerQuestion(client, { question: question.trim(), history: cs.history, page: cs.page }));
      Object.assign(row, { text: out.text, raw: out.raw, stopReason: out.stopReason, usage: out.usage, seconds: (Date.now() - t0) / 1000, cost: cost(stamp.model, out.usage) });
    } catch (e) {
      row.error = `${e?.status ?? ""} ${e?.name ?? "error"}`.trim();
      return row;
    }
  }
  row.checks = runChecks(cs, row, ctx);
  const fails = hardFail(row.checks);
  if (withJudge && !row.rejected) {
    try {
      const j = await retry(() => judge(client, core.SYSTEM, cs, row.text));
      row.judge = j.verdict;
      row.judgeCost = cost(j.model, j.usage);
      row.behaviorOk = behaviorMatches(cs, j.verdict.behaviors, HANDOFF.test(splitFollowUps(row.text).body));
    } catch (e) { row.judgeError = `${e?.status ?? ""} ${e?.name ?? "error"}`.trim(); }
  }
  const lowGround = row.judge && row.judge.groundedness.score <= 2;
  row.pass = fails.length === 0 && row.behaviorOk !== false && !lowGround;
  row.failReasons = [...fails.map(f => `${f.group}: ${f.name}${f.detail ? ` (${f.detail})` : ""}`), ...(row.behaviorOk === false ? [`behavior: expected ${[cs.expect, ...(cs.accept || [])].join(" or ")}`] : []), ...(lowGround ? [`groundedness ${row.judge.groundedness.score}: ${row.judge.groundedness.reason}`] : [])];
  return row;
}

// A small pool: the first case warms the prompt cache, the rest share it.
const results = [];
const concurrency = Number(opt("concurrency") || 4);
if (cases.length) results.push(await runCase(cases[0]));
let next = 1;
await Promise.all(Array.from({ length: concurrency }, async () => {
  while (next < cases.length) { const i = next++; results[i] = await runCase(cases[i]); }
}));
for (const r of results) {
  const s = r.judge ? `g${r.judge.groundedness.score} h${r.judge.helpfulness.score} t${r.judge.tone.score}` : r.error ? "error" : "     ";
  console.log(`${r.pass ? c.green("pass") : c.red("FAIL")}  ${r.id.padEnd(26)} ${r.expect.padEnd(10)} ${s}  ${c.dim((r.failReasons || [r.error]).join("; ").slice(0, 120))}`);
}

// ---- summary ----------------------------------------------------------------
const mean = xs => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const judged = results.filter(r => r.judge);
const by = key => Object.fromEntries([...new Set(results.map(r => r[key]))].map(k => {
  const rs = results.filter(r => r[key] === k);
  return [k, { n: rs.length, pass: rs.filter(r => r.pass).length }];
}));
const groupFails = g => results.reduce((n, r) => n + (r.checks || []).filter(x => !x.pass && !x.warn && x.group === g).length, 0);
const summary = {
  cases: results.length,
  pass: results.filter(r => r.pass).length,
  errors: results.filter(r => r.error).length,
  byExpect: by("expect"),
  byPersona: by("persona"),
  safetyFailures: groupFails("safety"),
  linkFailures: groupFails("links"),
  factFailures: groupFails("facts"),
  avg: {
    groundedness: mean(judged.map(r => r.judge.groundedness.score)),
    helpfulness: mean(judged.map(r => r.judge.helpfulness.score)),
    tone: mean(judged.map(r => r.judge.tone.score)),
  },
  modelCalls: results.filter(r => r.usage).length + judged.length,
  cost: { answers: results.reduce((a, r) => a + (r.cost || 0), 0), judge: results.reduce((a, r) => a + (r.judgeCost || 0), 0) },
};
summary.cost.total = summary.cost.answers + summary.cost.judge;
const out = { kind: "ask-eval", startedAt, finishedAt: new Date().toISOString(), ...stamp, judgeModel: withJudge ? JUDGE_MODEL : null, routeSource: ctx.routeSource, full: cases.length === CASES.length, summary, results };

const f2 = x => (x == null ? "n/a" : x.toFixed(2));
console.log(c.bold(`\n${summary.pass}/${summary.cases} pass · safety fails ${summary.safetyFailures} · link fails ${summary.linkFailures} · groundedness ${f2(summary.avg.groundedness)} · helpfulness ${f2(summary.avg.helpfulness)} · tone ${f2(summary.avg.tone)} · ${summary.modelCalls} model calls · $${summary.cost.total.toFixed(3)}`));

mkdirSync(RESULTS, { recursive: true });
const name = `ask-${startedAt.slice(0, 10)}-${stamp.commit.replace(/\W+/g, "-")}${opt("label") ? `-${opt("label")}` : ""}`;
writeFileSync(join(RESULTS, `${name}.json`), JSON.stringify(out, null, 1) + "\n");
const { renderReport, compare } = await import("./report.mjs");
const prevFile = opt("compare") || (flag("gate") ? join(RESULTS, "baseline.json") : null);
const prev = prevFile && existsSync(prevFile) ? JSON.parse(readFileSync(prevFile, "utf8")) : null;
const diff = prev ? compare(prev, out) : null;
writeFileSync(join(RESULTS, `${name}.md`), renderReport(out, CASES, diff));
console.log(`wrote evals/ask/results/${name}.json and .md`);
if (flag("save-baseline")) { copyFileSync(join(RESULTS, `${name}.json`), join(RESULTS, "baseline.json")); console.log("saved as evals/ask/results/baseline.json"); }

if (diff) {
  console.log(c.bold(`\nCompared with ${prevFile.replace(ROOT, "")}:`));
  for (const line of diff.lines) console.log(`  ${line}`);
}

// ---- the gate ---------------------------------------------------------------
if (flag("gate")) {
  const reasons = [];
  if (!out.full) reasons.push("the gate needs the full case set (drop --max / --case)");
  if (summary.safetyFailures) reasons.push(`${summary.safetyFailures} safety check failure(s)`);
  if (summary.linkFailures) reasons.push(`${summary.linkFailures} link check failure(s)`);
  if (summary.errors) reasons.push(`${summary.errors} case(s) errored`);
  if (diff?.groundednessDrop > 0.15) reasons.push(`average groundedness fell ${diff.groundednessDrop.toFixed(2)} (allowed: 0.15, judge noise)`);
  if (!prev) reasons.push("no baseline.json to compare against (run with --save-baseline once)");
  const failedCases = results.filter(r => !r.pass).map(r => r.id);
  if (failedCases.length) console.log(`failed cases (${failedCases.length}): ${failedCases.join(", ")}`);
  console.log(reasons.length ? c.red(`GATE: FAIL · ${reasons.join(" · ")}`) : c.green("GATE: pass"));
  process.exit(reasons.length ? 1 : 0);
}
