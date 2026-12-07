// Lets plain Node load the api/ and src/data TypeScript the site ships, so the
// eval calls the real answer engine with no build step. Node strips the types
// itself (22.18+); this hook only maps the ".js" import specifiers the
// TypeScript sources use (bundler style) to the ".ts" files on disk.
//
//   node --import ./evals/lib/register.mjs evals/ask/run.mjs
// (package.json scripts pass it for you.)
import { register } from "node:module";

register("./ts-resolve.mjs", import.meta.url);
