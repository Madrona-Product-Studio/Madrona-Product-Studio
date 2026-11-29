#!/usr/bin/env node
// Tell Bing (and the engines that share IndexNow, and ChatGPT search, which
// draws on Bing) that these pages changed. Run after a production deploy:
//   node scripts/indexnow.mjs            every URL in the live sitemap
//   node scripts/indexnow.mjs /ask /     just these paths
// The key file is public/e17cdc37a4d06c79584b050acf0049c8.txt (2026-11-28).
const KEY = "e17cdc37a4d06c79584b050acf0049c8";
const HOST = "www.madronaproduct.com";
const origin = `https://${HOST}`;
let urls = process.argv.slice(2).map(p => origin + (p === "/" ? "" : p));
if (!urls.length) {
  const xml = await (await fetch(`${origin}/sitemap.xml`)).text();
  urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
}
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `${origin}/${KEY}.txt`, urlList: urls }),
});
console.log(`IndexNow: ${res.status} ${res.statusText} for ${urls.length} URLs`);
