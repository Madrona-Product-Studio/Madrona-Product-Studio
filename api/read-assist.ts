/**
 * AI assist for the opportunity assessment — Vercel Serverless Function.
 *
 * Optional decoration on a deterministic flow. One mode:
 *   chips  — the visitor's free text → up to three chip ids from the fixed
 *            chip taxonomy, each with a one-line reason. The client only
 *            ever offers them; nothing is flagged without a tap.
 *
 * Env: ANTHROPIC_API_KEY. When it is missing the function returns 204 and
 * the client silently does nothing. Per-request timeout 3.5 s; best-effort
 * in-memory rate limit per IP (the real one is a Vercel WAF rule on
 * /api/read-assist); responses cached by a hash of the input.
 *
 * Local testing requires `vercel dev` (functions don't run under `vite`).
 */

import Anthropic from "@anthropic-ai/sdk";
import { report } from "./_lib/report.js";
import { clientIp, isJsonRequest, json, overDailyCap, rateLimited, rejectForeignOrigin } from "./_lib/guard.js";
import { jsonSchemaOutputFormat } from "@anthropic-ai/sdk/helpers/json-schema";
import { createHash } from "node:crypto";
import {
  ASSIST_MODEL,
  CHIP_IDS,
  CHIP_SCHEMA,
  CHIP_SYSTEM,
} from "../src/assessment-ai/prompts.js";

const TIMEOUT_MS = 3500;
// Per-IP: one assessment makes one call (chips, after the opener), so 10 in
// ten minutes is many full runs. Daily cap: the same
// pattern as /api/ask and /api/agent-demo; over it the client quietly falls
// back to the rule-only flow (204, as when no key is set).
const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const DAILY_CAP = 600;
const CACHE_MAX = 500;

// Best effort: the function instance may be recycled at any time and several
// may run at once. Enough to blunt a loop; a WAF rule is the real limit.
const cache = new Map<string, { status: number; body: string | null }>();

function remember(key: string, status: number, body: string | null): Response {
  if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value!);
  cache.set(key, { status, body });
  return new Response(body, { status, headers: body ? { "content-type": "application/json" } : undefined });
}

export async function POST(request: Request): Promise<Response> {
  const foreign = rejectForeignOrigin(request);
  if (foreign) return foreign;
  if (!isJsonRequest(request)) return json({ error: "Invalid request." }, 415);
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return new Response(null, { status: 204 });

  let data: Record<string, unknown>;
  try {
    data = await request.json();
  } catch {
    return json({ error: "Invalid request." }, 400);
  }

  // "bridge" (a paragraph under "What we heard") was retired with that
  // section on 2026-12-30.
  if (data.mode !== "chips") return json({ error: "Invalid request." }, 400);

  if (rateLimited(`assist:${clientIp(request)}`, RATE_LIMIT, RATE_WINDOW_MS)) return new Response(null, { status: 429 });

  const client = new Anthropic({ apiKey, maxRetries: 0, timeout: TIMEOUT_MS });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const options = { signal: controller.signal, timeout: TIMEOUT_MS };

  try {
    const text = String(data.text ?? "").replace(/\s+/g, " ").trim().slice(0, 200);
    const chips = Array.isArray(data.chips) ? data.chips.filter((c): c is string => typeof c === "string" && (CHIP_IDS as string[]).includes(c)).slice(0, 12) : [];
    if (text.length < 3) return json({ suggestions: [] });

    const key = createHash("sha256").update(`chips|${text}|${[...chips].sort().join(",")}`).digest("hex");
    const hit = cache.get(key);
    if (hit) return new Response(hit.body, { status: hit.status, headers: hit.body ? { "content-type": "application/json" } : undefined });
    if (overDailyCap(DAILY_CAP, "read-assist")) return new Response(null, { status: 204 });

    const response = await client.messages.parse(
      {
        model: ASSIST_MODEL,
        max_tokens: 400,
        system: CHIP_SYSTEM,
        messages: [{
          role: "user",
          content: `Already flagged: ${chips.length ? chips.join(", ") : "nothing yet"}.\nWhat they wrote: "${text}"`,
        }],
        output_config: { format: jsonSchemaOutputFormat(CHIP_SCHEMA) },
      },
      options,
    );
    const parsed = response.stop_reason === "end_turn" ? response.parsed_output : null;
    const suggestions = (parsed?.suggestions ?? [])
      .filter(s => (CHIP_IDS as string[]).includes(s.chip) && !chips.includes(s.chip))
      .map(s => ({ chip: s.chip, reason: s.reason.replace(/[–—]/g, ",").slice(0, 120) }))
      .slice(0, 3);
    return remember(key, 200, JSON.stringify({ suggestions }));
  } catch (err) {
    // Timeouts, rate limits upstream, refusals: the page shows the rule
    // lines alone. Log the class, not the visitor's text.
    console.error("read-assist", err instanceof Anthropic.APIError ? `${err.status} ${err.name}` : err instanceof Error ? err.name : "unknown");
    // Timeouts and rate limits are expected here; a server error or a rejected key is not.
    if (err instanceof Anthropic.APIError && (err.status === 401 || err.status === 403 || (err.status ?? 0) >= 500)) {
      await report("read-assist", `${err.status} ${err.name}`);
    }
    return new Response(null, { status: 204 });
  } finally {
    clearTimeout(timer);
  }
}
