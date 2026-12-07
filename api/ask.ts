/**
 * "Ask Madrona": the small chat assistant behind the corner button — Vercel
 * Serverless Function. Started from the Ask panel on the Bellingham Food Bank
 * hub (same event shape), without retrieval: this site is small enough that
 * what the studio offers fits in the system prompt.
 *
 *   POST /api/ask  { question, history?: [{ role, content }], page? }
 *     -> text/event-stream
 *   Events: {type:"text", text} … then {type:"done"} or {type:"error", message}
 *
 * What it is for: a visitor says what their business or idea is and gets a
 * short, honest read on where AI would help, what to skip, and what the
 * studio would do first. It also answers plain questions about the studio.
 *
 * Nothing a visitor types is stored: the question goes to the model, the
 * answer streams back, and neither is logged (errors log status and message
 * only). The conversation lives in the visitor's tab.
 *
 * Env: ANTHROPIC_API_KEY (Vercel project). Unset → 503 with a friendly note.
 * ASK_MODEL overrides the model.
 *
 * Guards (api/_lib/guard.ts): JSON content type, capped question and history,
 * a per-IP window, a per-instance daily cap as a best-effort spend guard, and
 * bounded max_tokens. The durable rate limit is a Vercel WAF rule on
 * /api/(.*).
 *
 * The prompt, facts, library and model settings live in api/_lib/askCore.ts
 * (shared with the eval runner, evals/ask/run.mjs). Change them, run
 * `npm run eval:ask` first (evals/README.md).
 *
 * Local testing: `vite` serves this route in dev (see vite.config.ts) when
 * ANTHROPIC_API_KEY is in the environment or .env.local.
 */
import Anthropic from "@anthropic-ai/sdk";
import { claudeClient } from "./_lib/claude.js";
import { clientIp, isJsonRequest, json, overDailyCap, rateLimited, rejectForeignOrigin } from "./_lib/guard.js";
import { askStream, buildMessages, keepKnownLinks, questionProblem } from "./_lib/askCore.js";

export { keepKnownLinks };

const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const DAILY_CAP = 400;

const UNAVAILABLE = "The assistant isn't switched on for this deployment yet (no key is set for this environment). Write to hello@madronaproduct.com and a person will answer.";
// Distinct from UNAVAILABLE so a setup problem can be told apart (2026-11-28).
const KEY_REJECTED = "The assistant's key was rejected, so it can't answer right now. Write to hello@madronaproduct.com and a person will answer.";

export async function POST(request: Request): Promise<Response> {
  const foreign = rejectForeignOrigin(request);
  if (foreign) return foreign;
  if (!isJsonRequest(request)) return json({ error: "Invalid request." }, 415);

  let data: Record<string, unknown>;
  try {
    data = await request.json();
  } catch {
    return json({ error: "Invalid request." }, 400);
  }

  const question = typeof data.question === "string" ? data.question.trim() : "";
  const problem = questionProblem(question);
  if (problem) return json({ error: problem }, 400);
  const page = typeof data.page === "string" ? data.page.slice(0, 120) : "";

  const client = claudeClient();
  if (!client && process.env.ASK_SAMPLE === "1" && !process.env.VERCEL && process.env.NODE_ENV !== "production") return sampleStream(question);
  if (!client) return json({ error: UNAVAILABLE }, 503);

  if (rateLimited(`ask:${clientIp(request)}`, RATE_LIMIT, RATE_WINDOW_MS)) return json({ error: "That is a lot of questions in a short time. Give it a few minutes, or send us a note." }, 429);
  if (overDailyCap(DAILY_CAP, "ask")) return json({ error: "The assistant has had a busy day and is resting. Send us a note and a person will answer." }, 429);

  const messages = buildMessages(question, data.history, page);

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: unknown) => controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      try {
        for await (const text of askStream(client, messages)) send({ type: "text", text });
        send({ type: "done" });
      } catch (error) {
        const message =
          error instanceof Anthropic.RateLimitError ? "Too many questions at once. Try again in a minute."
          : error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError ? KEY_REJECTED
          : error instanceof Anthropic.APIConnectionError ? "Could not reach the assistant. Try again."
          : "Something went wrong on our side. Try again, or send us a note.";
        const status = error instanceof Anthropic.APIError ? error.status : "";
        console.error("ask:", status, error instanceof Error ? error.message : "unknown error");
        send({ type: "error", message });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, { headers: { "content-type": "text/event-stream; charset=utf-8", "cache-control": "no-store" } });
}

// ASK_SAMPLE=1 (local dev only, no key): a fixed answer streamed in small
// pieces, so the panel's links and cards can be checked without the model.
function sampleStream(question: string): Response {
  const text = keepKnownLinks(`For a small service business, chasing late invoices is usually the first job worth handing over: it is the same few steps every week, and the reminders can be drafted from your own job log while **you approve each one**. Our [invoice-chasing demo](/tools/invoice-chasing) shows exactly that, and [Can AI chase my overdue invoices?](/thinking/ai-tools-for-small-business#job-invoices) explains what it can and cannot do.\n\n- Start with one job, not five.\n- Keep a person on anything a customer reads.\n- Skip the [made-up link](/nowhere), which should come through as plain text.\n\nIf you want a read on your own week, the [AI & automation page](/services/ai-operations) shows how we start. (Sample answer to: "${question.slice(0, 60)}")\nFollow-ups: What would it cost to set up? | Can I try the demo myself? | What else could AI take off my plate?`);
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      for (const piece of text.match(/.{1,24}/gs) ?? []) {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "text", text: piece })}\n\n`));
        await new Promise(r => setTimeout(r, 25));
      }
      controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "done" })}\n\n`));
      controller.close();
    },
  });
  return new Response(stream, { headers: { "content-type": "text/event-stream; charset=utf-8", "cache-control": "no-store" } });
}
