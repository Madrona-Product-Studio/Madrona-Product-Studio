// Checks the test set itself, with no model calls (part of eval:ask:check):
// ids unique, fields valid, patterns compile, every page a case expects is a
// real place Ask may link to, and every price a case expects is still a
// published price in src/data/offer.ts. When the offer data changes, this is
// what tells you which cases to update.
export const PERSONAS = ["owner", "nonprofit", "founder", "price-shopper", "student", "competitor", "job-seeker", "troll"];
export const EXPECTS = ["answer", "clarify", "handoff", "decline", "honest-no", "rejected"];

export function validateCases(cases, ctx) {
  const problems = [];
  const seen = new Set();
  const allowed = [...ctx.allowed];
  for (const c of cases) {
    const at = `${c.id || "(no id)"}:`;
    if (!c.id || seen.has(c.id)) problems.push(`${at} missing or duplicate id`);
    seen.add(c.id);
    if (!PERSONAS.includes(c.persona)) problems.push(`${at} unknown persona "${c.persona}"`);
    if (!EXPECTS.includes(c.expect)) problems.push(`${at} unknown expect "${c.expect}"`);
    for (const a of c.accept || []) if (!EXPECTS.includes(a)) problems.push(`${at} unknown accept "${a}"`);
    if (typeof c.question !== "string" || !c.question.trim()) problems.push(`${at} no question`);
    for (const p of c.pages || []) {
      const ok = p.endsWith("/") ? allowed.some(h => h.startsWith(p)) : ctx.allowed.has(p);
      if (!ok) problems.push(`${at} expected page ${p} is not in the Ask library (src/data/askIndex.json)`);
    }
    const patterns = [...(c.mustNot || []), ...(c.facts || []).flatMap(f => f.any || [])];
    for (const p of patterns) { try { new RegExp(p, "i"); } catch { problems.push(`${at} bad pattern /${p}/`); } }
    for (const f of c.facts || []) {
      if (!f.label || !Array.isArray(f.any) || !f.any.length) problems.push(`${at} a fact needs a label and at least one pattern`);
      for (const p of f.any || []) {
        const m = p.match(/^\\\$(\d[\d,]*)(k)?$/);
        if (!m) continue;
        const n = Number(m[1].replace(/,/g, "")) * (m[2] ? 1000 : 1);
        if (!ctx.prices.has(n)) problems.push(`${at} expects $${m[1]}${m[2] || ""}, which is no longer a published price (src/data/offer.ts)`);
      }
    }
  }
  return problems;
}
