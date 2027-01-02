// Tests for the Ask panel's answer parser (src/ask-panel/parseAnswer.ts) and
// the route's Costs-line check (api/_lib/askCore.ts). No model calls.
// The answers below are real ones captured from /api/ask on 2027-01-01 (the
// shape the model wrote before the 2027-01 prompt change) and the shape the
// prompt now asks for. Run: npm run test:api
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseAnswer, plainAnswer, splitCosts, linksIn } from "../src/ask-panel/parseAnswer.ts";
import { answerQuestion, FACTS, keepPublishedCosts, PUBLISHED_PRICES, SYSTEM } from "../api/_lib/askCore.ts";
import { runChecks, hardFail } from "../evals/ask/checks.mjs";
import { checkContext } from "../evals/ask/context.mjs";

const ESTIMATE = `Send a short note and you get a fixed price in writing. A first look is free.

1. Write from [the contact page](/connect), or email hello@madronaproduct.com.
2. A person replies within two business days.
3. You get a **fixed scope and price in writing** before any work starts.

To get a useful estimate sooner, say what you want, roughly where things stand today, and whether you are a nonprofit. You can see each path on [the services page](/services).

Costs: A new website = From $3,000 | Your online store = From $3,500 | AI Setup Sprint = $1,500 for your first job
Follow-ups: What should I include in my note? | What does a new website cost? | Do you offer nonprofit pricing?`;

const OLD_SHAPE = `Send a short note from [the contact page](/connect) or email hello@madronaproduct.com. Say what you have in mind, whether that's a website, a store, AI help with your operations, or a new product idea. You'll hear back **within two business days**.

From there:
- **A free first look** to understand what you need.
- **A fixed scope and price in writing** afterward, so there are no surprises.

For a rough sense before you write, published starting points include a new website from $3,000. You can see each path in full on [the services page](/services).

Follow-ups: What should I include in my note? | What does a new website cost? | Do you offer nonprofit pricing?`;

test("parse: lead, steps, paragraph with its links, cost rows, follow-ups", () => {
  const p = parseAnswer(ESTIMATE);
  assert.deepEqual(p.blocks.map(b => b.kind), ["lead", "steps", "para"]);
  assert.equal(p.blocks[0].text, "Send a short note and you get a fixed price in writing. A first look is free.");
  assert.equal(p.blocks[1].items.length, 3);
  assert.deepEqual(linksIn(p.blocks[2].text), ["/services"]);
  assert.deepEqual(p.costs, [{ name: "A new website", price: "From $3,000", note: "" }, { name: "Your online store", price: "From $3,500", note: "" }, { name: "AI Setup Sprint", price: "$1,500 for your first job", note: "" }]);
  assert.equal(p.followUps.length, 3);
  assert.doesNotMatch(plainAnswer(ESTIMATE), /Costs:|Follow-ups|\]\(/);
});

test("parse: the earlier shape (bullets, no Costs line) still reads cleanly", () => {
  const p = parseAnswer(OLD_SHAPE);
  assert.deepEqual(p.blocks.map(b => b.kind), ["lead", "para", "para", "points", "para"]);
  assert.match(p.blocks[0].text, /^Send a short note .* hello@madronaproduct\.com\.$/);
  assert.equal(p.blocks[2].text, "From there:");
  assert.equal(p.costs.length, 0);
});

test("parse: while the answer is arriving, only whole parts show, and never half a closing line", () => {
  let lastCount = 0;
  for (let i = 1; i <= ESTIMATE.length; i++) {
    const p = parseAnswer(ESTIMATE.slice(0, i), { done: false });
    assert.ok(p.blocks.length >= lastCount, `a part disappeared at ${i}`);
    lastCount = p.blocks.length;
    for (const b of p.blocks) assert.doesNotMatch(b.kind === "steps" || b.kind === "points" ? b.items.join(" ") : b.text, /Costs?:|Follow|^C$/, `closing line leaked at ${i}`);
    // Cost rows appear only once the whole line is in (the next line has begun).
    if (p.costs.length) assert.equal(p.costs.length, 3, `half a Costs line at ${i}`);
  }
  assert.equal(parseAnswer("One whole paragraph.\n\nHalf of the sec", { done: false }).blocks.length, 1);
  assert.equal(parseAnswer("One whole paragraph.\n\nHalf of the sec", { done: true }).blocks.length, 2);
  // Stopped inside a list: the bare marker that was left is dropped.
  assert.deepEqual(parseAnswer("A fair general answer:\n\n- **", { done: true }).blocks.map(b => b.kind), ["lead"]);
});

test("parse: cost rows need a name and a price; a note follows a comma", () => {
  assert.deepEqual(splitCosts("Body\nCosts: Keep it running = $250 a month, month to month | nonsense | = $5").rows, [{ name: "Keep it running", price: "$250 a month", note: "Month to month" }]);
  assert.equal(splitCosts("Costs vary by project.").rows.length, 0);
  assert.equal(parseAnswer("That is outside what this panel covers.\nFollow-ups: a question | b question | c question").costs.length, 0);
});

test("route: a Costs row with an unpublished price never leaves the server", async () => {
  assert.ok(PUBLISHED_PRICES.has(1500) && PUBLISHED_PRICES.has(3000) && PUBLISHED_PRICES.has(250) && !PUBLISHED_PRICES.has(9999));
  // The prices before 2027-01-02 are no longer published: the old plan, care and growth plans, site and store floors.
  for (const old of [300, 500, 75, 2000, 2500]) assert.ok(!PUBLISHED_PRICES.has(old), `$${old} is still a published price`);
  // Nonprofits pay half, so half of a published price is published too (a nonprofit's setup, store and monthly plan).
  assert.ok(PUBLISHED_PRICES.has(750) && PUBLISHED_PRICES.has(1750) && PUBLISHED_PRICES.has(125));
  assert.match(FACTS, /Nonprofits pay half\./);
  assert.doesNotMatch(FACTS, /discounted rate|reduced rate|Operations Assessment|starting plan|first conversation|\$3,000 fixed/i);
  assert.match(FACTS, /AI Setup Sprint \(\$1,500 for your first job\): .*four to six weeks/);
  assert.equal(keepPublishedCosts("Costs: A new website = From $3,000 | Gold plan = $9,999"), "Costs: A new website = From $3,000");
  assert.equal(keepPublishedCosts("Hello.\nCosts: Gold plan = $9,999\nFollow-ups: a | b | c"), "Hello.\n\nFollow-ups: a | b | c");
  assert.equal(keepPublishedCosts("Costs vary. A site is from $3,000."), "Costs vary. A site is from $3,000.");
  const client = pieces => ({ beta: { messages: { stream: () => ({ async *[Symbol.asyncIterator]() { for (const text of pieces) yield { type: "content_block_delta", delta: { type: "text_delta", text } }; }, finalMessage: async () => ({ stop_reason: "end_turn", usage: {} }) }) } } });
  // Split across chunks in awkward places, including inside the word "Costs".
  const out = await answerQuestion(client(["A site starts from $3,000.\n\nCo", "sts: A new website = From $3,0", "00 | Magic = $123,456 | A first look = Free\nFollow", "-ups: a | b | c"]), { question: "q" });
  assert.equal(out.text, "A site starts from $3,000.\n\nCosts: A new website = From $3,000 | A first look = Free\nFollow-ups: a | b | c");
  // A sentence that merely starts with the word is left alone, wherever the chunks break.
  const prose = await answerQuestion(client(["It depends. ", "Costs: they vary by project.\nFollow-ups: a | b | c"]), { question: "q" });
  assert.equal(prose.text, "It depends. Costs: they vary by project.\nFollow-ups: a | b | c");
});

test("eval checks: a well-formed Costs line passes; a mispriced row fails", () => {
  const ctx = checkContext();
  const c = { id: "t", persona: "owner", expect: "answer" };
  const good = "A new site starts **from $3,000**. See [A brand and website](/services/brand-website).\nCosts: A new website = From $3,000 | Your online store = From $3,500\nFollow-ups: What's included? | Can I update it? | Do you write the copy?";
  assert.deepEqual(hardFail(runChecks(c, { text: good, raw: good }, ctx)), []);
  const bad = good.replace("Your online store = From $3,500", "Your online store = From $4,500");
  assert.ok(hardFail(runChecks(c, { text: bad, raw: bad }, ctx)).some(f => f.name === "package names carry their own prices"));
});

test("prompt: asks for paragraphs, numbered steps for a process, and the Costs line only for cost questions", () => {
  assert.match(SYSTEM, /Write whole paragraphs, not bullet lists/);
  assert.match(SYSTEM, /Costs: <name> = <price> \| <name> = <price>/);
  assert.match(SYSTEM, /Follow-ups: <question> \| <question> \| <question>/);
});
