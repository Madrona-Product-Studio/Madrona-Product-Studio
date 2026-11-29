#!/usr/bin/env node
// Capture each page's real text for crawlers and AI assistants that read the
// HTML without running it (Charlie, 2026-11-28: "I really want people and AI to
// be able to find me as easily as possible").
//
// Renders every indexable route in a real browser, takes the headings, copy,
// lists and FAQ (open <details>) from <main> in reading order, and writes
// src/data/seoText.json. scripts/prerender.mjs puts that text in each page's
// <noscript> block and turns the FAQs into FAQPage structured data.
//
// Article routes are skipped (the prerender already emits their full prose),
// and so are pages with curated `sections` in siteMeta (the home page). Demo
// windows (.v3-artifact) are skipped: they are illustrations, not the page's
// argument.
//
// Run after content changes, with the dev server up:
//   PLAYWRIGHT_PATH=~/.claude-tools/screenshot/node_modules/playwright/index.mjs \
//     node scripts/build-seo-text.mjs http://localhost:5185
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pages } from "../src/data/siteMeta.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const base = process.argv[2] || "http://localhost:5185";
const { chromium } = await import(process.env.PLAYWRIGHT_PATH || "playwright");
const articleDir = path.join(root, "src/data/articles");
const articleRoutes = new Set(fs.existsSync(articleDir) ? fs.readdirSync(articleDir).filter(f => f.endsWith(".json")).map(f => `/thinking/${f.replace(/\.json$/, "")}`) : []);

const routes = Object.keys(pages).filter(r => !pages[r].noindex && !r.startsWith("/lab") && !pages[r].article && !pages[r].sections && !articleRoutes.has(r));
const MAX_WORDS = 1800;
const out = {};
const browser = await chromium.launch({ channel: "chrome" });
for (const route of routes) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  await page.goto(base + route, { waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  const data = await page.evaluate((maxWords) => {
    const main = document.querySelector("main") || document.body;
    main.querySelectorAll("details").forEach(d => { d.open = true; });
    const skip = (el) => el.closest("nav, footer, header, [aria-hidden='true'], .v3-artifact, .sr-only, noscript, form, [hidden]");
    const clean = (s) => s.replace(/\s+/g, " ").replace(/\s*[→↗]\s*$/, "").trim();
    const blocks = []; let words = 0; let last = "";
    for (const el of main.querySelectorAll("h1, h2, h3, h4, p, li, summary, blockquote")) {
      if (skip(el)) continue;
      if (el.tagName === "LI" && el.querySelector("p, h3, h4")) continue; // its children carry the text
      if (el.tagName === "P" && el.closest("li, summary")) continue;
      const text = clean(el.textContent || "");
      if (text.length < 3 || text === last) continue;
      const tag = el.tagName === "SUMMARY" ? "h3" : el.tagName.toLowerCase();
      blocks.push({ t: tag, x: text.slice(0, 700) });
      last = text; words += text.split(" ").length;
      if (words > maxWords) break;
    }
    const faq = [...main.querySelectorAll("details")].filter(d => !skip(d)).map(d => {
      const q = clean(d.querySelector("summary")?.textContent || "");
      const a = clean([...d.children].filter(c => c.tagName !== "SUMMARY").map(c => c.textContent).join(" "));
      return q && a ? { q, a } : null;
    }).filter(Boolean);
    return { blocks, faq, words };
  }, MAX_WORDS);
  out[route] = { blocks: data.blocks, ...(data.faq.length ? { faq: data.faq } : {}) };
  console.log(`${route.padEnd(44)} ${String(data.words).padStart(5)} words${data.faq.length ? `, ${data.faq.length} FAQ` : ""}`);
  await page.close();
}
await browser.close();
fs.writeFileSync(path.join(root, "src/data/seoText.json"), JSON.stringify({ generated: new Date().toISOString().slice(0, 10), pages: out }, null, 1) + "\n");
console.log(`wrote ${Object.keys(out).length} pages`);
