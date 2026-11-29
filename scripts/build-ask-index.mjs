#!/usr/bin/env node
// Builds src/data/askIndex.json: the places on the site that the Ask panel may
// link to, each with its title, kind, one line, and the sections inside it
// that have their own anchor. Ask cites only from this list (api/ask.ts), and
// the panel shows only links that are in it (src/components/AskMadrona.tsx).
//
//   npm run dev                       (in one terminal)
//   node scripts/build-ask-index.mjs [http://localhost:5173]
//
// Re-run after adding or renaming a page, an article, a tool, or a section.
// Reads the rendered pages, so a section is listed only if its anchor really
// exists. Titles and one-liners come from src/data/siteMeta.mjs.
import { writeFileSync } from "node:fs";
import { pages } from "../src/data/siteMeta.mjs";

const BASE = (process.argv[2] || "http://localhost:5173").replace(/\/$/, "");
const SKIP = [/^\/lab\//, /^\/pitch-kit$/, /^\/charlie$/];
const { chromium } = await import(process.env.PLAYWRIGHT_PATH || "playwright");

const kindOf = (route) =>
  route === "/" ? "page"
  : route.startsWith("/services") ? "service"
  : route.startsWith("/tools/") ? "tool"
  : route.startsWith("/thinking/") ? "guide"
  : route === "/ai-opportunities" ? "tool"
  : "page";

// "Getting started with AI: a plain-language guide · Madrona Product Studio" -> the part before " · "
const shortTitle = (t = "") => {
  const base = t.split(" · ")[0].replace(/: a working demo$/, "").trim();
  // Search titles run long ("X: what, and more"); a card wants the X.
  const head = base.split(": ")[0];
  return base.length > 44 && head.length >= 12 ? head : base;
};
const oneLine = (d = "") => { const s = d.split(/(?<=[.!?])\s/)[0] || d; return s.length > 180 ? s.slice(0, 177).trimEnd() + "…" : s; };

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const out = [];
for (const [route, meta] of Object.entries(pages)) {
  if (SKIP.some(re => re.test(route))) continue;
  try {
    await page.goto(BASE + route, { waitUntil: "networkidle", timeout: 30000 });
  } catch { console.error("skip (did not load):", route); continue; }
  const sections = await page.$$eval("main h2[id], main h3[id], main section[id] > h2, main section[id] > h3, main [id^='job-'] h3, main article[id] h3", (els) => {
    const seen = new Set();
    const res = [];
    for (const el of els) {
      const id = el.id || el.closest("[id]")?.id || "";
      const heading = (el.innerText || "").replace(/\s+/g, " ").trim();
      if (!id || !heading || heading.length < 4 || seen.has(id) || /^h\d-|^main$/.test(id)) continue;
      if (!document.getElementById(id)) continue;
      seen.add(id);
      res.push({ id, heading: heading.slice(0, 90) });
    }
    return res.slice(0, 30);
  });
  out.push({ path: route, title: shortTitle(meta.title), kind: kindOf(route), line: oneLine(meta.description), sections });
  console.log(route.padEnd(48), sections.length, "sections");
}
await browser.close();
writeFileSync(new URL("../src/data/askIndex.json", import.meta.url), JSON.stringify({ builtAt: new Date().toISOString(), entries: out }, null, 1) + "\n");
console.log(`wrote ${out.length} entries`);
