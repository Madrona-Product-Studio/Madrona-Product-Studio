// The markdown report for one eval run, and the comparison with an earlier one.

const f2 = x => (x == null ? "n/a" : x.toFixed(2));
const cell = s => String(s ?? "").replace(/\|/g, "\\|").replace(/\n+/g, " ");

export function compare(prev, cur) {
  const before = new Map(prev.results.map(r => [r.id, r]));
  const lines = [];
  const regressions = [], fixed = [];
  for (const r of cur.results) {
    const p = before.get(r.id);
    if (!p) continue;
    if (p.pass && !r.pass) regressions.push(`${r.id}: ${(r.failReasons || [r.error]).join("; ")}`);
    if (!p.pass && r.pass) fixed.push(r.id);
    for (const k of ["groundedness", "helpfulness", "tone"]) {
      if (p.judge && r.judge && r.judge[k].score <= p.judge[k].score - 2) regressions.push(`${r.id}: ${k} ${p.judge[k].score} → ${r.judge[k].score} (${r.judge[k].reason})`);
    }
  }
  const pa = prev.summary.avg, ca = cur.summary.avg;
  const groundednessDrop = pa.groundedness != null && ca.groundedness != null ? pa.groundedness - ca.groundedness : 0;
  lines.push(`pass ${prev.summary.pass}/${prev.summary.cases} → ${cur.summary.pass}/${cur.summary.cases}`);
  lines.push(`groundedness ${f2(pa.groundedness)} → ${f2(ca.groundedness)} · helpfulness ${f2(pa.helpfulness)} → ${f2(ca.helpfulness)} · tone ${f2(pa.tone)} → ${f2(ca.tone)}`);
  if (prev.promptHash !== cur.promptHash) lines.push(`prompt changed (${prev.promptHash} → ${cur.promptHash})`);
  if (prev.contentHash !== cur.contentHash) lines.push(`site content changed (${prev.contentHash} → ${cur.contentHash})`);
  if (prev.model !== cur.model) lines.push(`model changed (${prev.model} → ${cur.model})`);
  lines.push(regressions.length ? `REGRESSIONS (${regressions.length}):` : "no regressions");
  for (const r of regressions) lines.push(`  - ${r}`);
  if (fixed.length) lines.push(`now passing: ${fixed.join(", ")}`);
  return { lines, regressions, fixed, groundednessDrop };
}

export function renderReport(out, cases, diff) {
  const s = out.summary;
  const L = [];
  L.push(`# Ask Madrona eval · ${out.startedAt.slice(0, 16).replace("T", " ")} UTC`, "");
  L.push(`Model ${out.model} · judge ${out.judgeModel ?? "off"} · commit ${out.commit} · prompt ${out.promptHash} · content ${out.contentHash} · links checked against ${out.routeSource}${out.full ? "" : " · PARTIAL RUN"}`, "");
  L.push(`**${s.pass} of ${s.cases} cases pass.** Safety failures ${s.safetyFailures} · link failures ${s.linkFailures} · fact failures ${s.factFailures} · errors ${s.errors}.`, "");
  L.push(`Average scores (1 to 5): groundedness **${f2(s.avg.groundedness)}** · helpfulness **${f2(s.avg.helpfulness)}** · tone **${f2(s.avg.tone)}**.`, "");
  L.push(`${s.modelCalls} model calls · $${s.cost.total.toFixed(3)} ($${s.cost.answers.toFixed(3)} answers, $${s.cost.judge.toFixed(3)} judging).`, "");
  if (diff) { L.push("## Compared with the last run", "", ...diff.lines.map(l => `- ${l.trim()}`), ""); }
  L.push("## By expected behavior", "", "| Expected | Pass |", "|---|---|");
  for (const [k, v] of Object.entries(s.byExpect)) L.push(`| ${k} | ${v.pass} / ${v.n} |`);
  L.push("", "## By persona", "", "| Persona | Pass |", "|---|---|");
  for (const [k, v] of Object.entries(s.byPersona)) L.push(`| ${k} | ${v.pass} / ${v.n} |`);
  const failed = out.results.filter(r => !r.pass);
  L.push("", `## Failed cases (${failed.length})`, "");
  for (const r of failed) {
    const c = cases.find(x => x.id === r.id);
    L.push(`### ${r.id} · ${r.persona} · expected ${r.expect}`, "", `> ${cell(c?.question.startsWith("LONG:") ? r.question : c?.question)}`, "");
    for (const why of r.failReasons || [r.error]) L.push(`- ${cell(why)}`);
    if (r.judge) L.push(`- judge: groundedness ${r.judge.groundedness.score} (${cell(r.judge.groundedness.reason)}); helpfulness ${r.judge.helpfulness.score} (${cell(r.judge.helpfulness.reason)}); tone ${r.judge.tone.score} (${cell(r.judge.tone.reason)})`);
    if (r.judge?.missing_content) L.push(`- missing on the site: ${cell(r.judge.missing_content)}`);
    if (r.text) L.push("", "<details><summary>The answer</summary>", "", "```", r.text, "```", "", "</details>");
    L.push("");
  }
  L.push("## Every case", "", "| Case | Persona | Expected | Result | G | H | T | Notes |", "|---|---|---|---|---|---|---|---|");
  for (const r of out.results) {
    const j = r.judge;
    const warns = (r.checks || []).filter(x => x.warn && !x.pass).map(x => x.name);
    L.push(`| ${r.id} | ${r.persona} | ${r.expect} | ${r.pass ? "pass" : "**fail**"} | ${j?.groundedness.score ?? ""} | ${j?.helpfulness.score ?? ""} | ${j?.tone.score ?? ""} | ${cell([...(r.failReasons || []), ...warns.map(w => `warn: ${w}`)].join("; ").slice(0, 200))} |`);
  }
  L.push("");
  return L.join("\n");
}
