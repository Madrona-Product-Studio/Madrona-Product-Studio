// What the checks compare against, read from the same files the site and the
// route use: the allow-list and prompt (api/_lib/askCore.ts), the offer data
// (src/data/offer.ts), the page list (src/data/siteMeta.mjs), and, when a build
// exists, the prerendered pages in dist/ (so a link must reach a page that
// was really built). Needs evals/lib/register.mjs (the npm scripts pass it).
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

const core = await import("../../api/_lib/askCore.ts");
const offer = await import("../../src/data/offer.ts");
const { pages } = await import("../../src/data/siteMeta.mjs");
const askIndex = JSON.parse(readFileSync(join(ROOT, "src/data/askIndex.json"), "utf8"));

export { core };

const numbers = s => [...String(s).matchAll(/\$\s?(\d[\d,]*)(k\b)?/gi)].map(m => Number(m[1].replace(/,/g, "")) * (m[2] ? 1000 : 1));

export function packages() {
  const paths = [offer.AI_PATH, offer.PRODUCT_PATH, offer.BRAND_PATH, offer.COMMERCE_PATH];
  // Nonprofits pay half, so half of a package's price is also its own price.
  const withHalf = ns => [...ns, ...ns.map(n => n / 2)];
  const list = paths.flat().map(s => ({ name: s.name, prices: withHalf([...numbers(s.price), ...s.gets.flatMap(numbers)]) }));
  list.push({ name: offer.SETUP_SPRINT.name, prices: withHalf(numbers(offer.SETUP_SPRINT.price)) });
  // Short names people (and the model) use for the same packages.
  const alias = { "A starting plan": ["starting plan"], "Keep it running, only if you want it": ["Keep it running"], "Your online store": ["Shopify store", "online store"], "A new website": ["new website"] };
  for (const [name, names] of Object.entries(alias)) {
    const p = list.find(x => x.name === name);
    if (p) for (const n of names) list.push({ name: n, prices: p.prices });
  }
  return list.filter((p, i, a) => a.findIndex(q => q.name.toLowerCase() === p.name.toLowerCase()) === i);
}

export function publishedPrices() {
  // core.PUBLISHED_PRICES is the set the route itself checks the Costs line
  // against; it includes the nonprofit half prices.
  return new Set([...packages().flatMap(p => p.prices), ...numbers(core.FACTS), ...core.PUBLISHED_PRICES]);
}

const DIST = join(ROOT, "dist");
const builtHtml = new Map();
function html(path) {
  if (!builtHtml.has(path)) {
    const file = path === "/" ? join(DIST, "index.html") : join(DIST, path.replace(/^\//, ""), "index.html");
    builtHtml.set(path, existsSync(file) ? readFileSync(file, "utf8") : null);
  }
  return builtHtml.get(path);
}

export function checkContext() {
  const built = existsSync(join(DIST, "index.html"));
  const routes = new Set(built ? Object.keys(pages).filter(p => html(p) !== null) : Object.keys(pages));
  // Anchors: the prerendered HTML carries head tags and SEO text only (the
  // sections render client-side), so an anchor is checked against the index,
  // which scripts/build-ask-index.mjs reads from the rendered pages.
  const indexAnchors = new Map(askIndex.entries.map(e => [e.path, new Set(e.sections.map(s => s.id))]));
  const anchors = path => indexAnchors.get(path) ?? new Set();
  return { allowed: core.ALLOWED, routes, anchors, prices: publishedPrices(), packages: packages(), routeSource: built ? `the built site (dist/, ${routes.size} pages) and the rendered-page anchor index (built ${askIndex.builtAt.slice(0, 10)})` : `siteMeta and the anchor index (no build found; built ${askIndex.builtAt.slice(0, 10)})` };
}

const sha = s => createHash("sha256").update(s).digest("hex").slice(0, 12);

export function stamps() {
  let commit = "unknown", dirty = false;
  try {
    commit = execSync("git rev-parse --short HEAD", { cwd: ROOT }).toString().trim();
    dirty = execSync("git status --porcelain -- api src/data", { cwd: ROOT }).toString().trim() !== "";
  } catch { /* not a git checkout */ }
  return {
    commit: dirty ? `${commit}+changes` : commit,
    model: core.MODEL,
    promptHash: sha(core.SYSTEM),
    contentHash: sha(core.FACTS + "\n" + core.LIBRARY),
  };
}
