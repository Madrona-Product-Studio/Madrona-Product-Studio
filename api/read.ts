/**
 * "Email me this read" — Vercel Serverless Function.
 *
 * Receives { email, r, company } from the assessment result, rebuilds the
 * report on the server from the permalink code (so nobody can use this to
 * send arbitrary text), and sends it via Resend: the plain-text read to the
 * visitor, and a copy to the studio with the visitor's email as reply-to
 * plus the chips, moves, and free text so Charlie sees the context.
 *
 * Same env vars as api/contact.ts:
 *   RESEND_API_KEY, CONTACT_TO, CONTACT_FROM
 *
 * Best-effort in-memory rate limit per IP; the real one is a Vercel WAF
 * rule on /api/read. Local testing requires `vercel dev`.
 */

import { computeOpportunityReport, isComplete, summarizeAnswers, chipShort } from "../src/pages/v3/opportunityEngine.js";
import { decodeAnswers, encodeAnswers } from "../src/pages/v3/readLink.js";
import { renderReadText, SITE_ORIGIN } from "../src/pages/v3/readText.js";
import { report } from "./_lib/report.js";
import { clientIp, isJsonRequest, json, overDailyCap, rateLimited, rejectForeignOrigin } from "./_lib/guard.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TO = process.env.CONTACT_TO || "hello@madronaproduct.com";
const FROM = process.env.CONTACT_FROM || "Madrona Product Studio <hello@madronaproduct.com>";
// Per-IP: three reads in ten minutes, two per address per day, and a
// per-instance daily ceiling on emails to typed-in addresses.
const RATE_LIMIT = 3;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const PER_ADDRESS_MS = 24 * 60 * 60 * 1000;
const DAILY_CAP = 100;

async function send(apiKey: string, message: Record<string, unknown>): Promise<boolean> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
    body: JSON.stringify({ from: FROM, ...message }),
  });
  if (!res.ok) {
    console.error("Resend error", res.status, await res.text().catch(() => ""));
    await report("read", `Resend ${res.status}: an email was not sent`);
  }
  return res.ok;
}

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

  const email = String(data.email ?? "").trim();
  const code = String(data.r ?? "").trim();
  const honeypot = String(data.company ?? "").trim(); // bots fill hidden fields

  // Silently accept honeypot hits so bots don't learn they were caught.
  if (honeypot) return json({ ok: true });

  if (!email || !EMAIL_RE.test(email) || email.length > 200) {
    return json({ error: "That email doesn't look right." }, 400);
  }
  const answers = decodeAnswers(code);
  if (!answers || !isComplete(answers)) {
    return json({ error: "That read couldn't be rebuilt. Try the Copy link button instead." }, 400);
  }

  if (rateLimited(`read:${clientIp(request)}`, RATE_LIMIT, RATE_WINDOW_MS) || rateLimited(`read-to:${email.toLowerCase()}`, 2, PER_ADDRESS_MS)) {
    return json({ error: "That's a few in a row. Try again in a little while." }, 429);
  }
  if (overDailyCap(DAILY_CAP, "read")) {
    return json({ error: "Email is resting for today. Use Copy link to keep this read." }, 429);
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("RESEND_API_KEY is not set");
    return json({ error: "Email isn't set up yet. Use Copy link to keep this read." }, 500);
  }

  // The visitor's copy goes to a typed-in address, so it carries no
  // visitor-written text: the free-text answer is dropped from the read and
  // from its link (same reason as the contact confirmation). The studio's
  // copy below keeps it.
  const { otherText: _otherText, ...structured } = answers;
  void _otherText;
  const visitorReport = computeOpportunityReport(structured);
  const visitorPermalink = `${SITE_ORIGIN}/ai-opportunities?r=${encodeAnswers(structured)}`;
  const report = computeOpportunityReport(answers);
  const permalink = `${SITE_ORIGIN}/ai-opportunities?r=${encodeAnswers(answers)}`;
  const today = new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const visitorText = renderReadText(visitorReport, { permalink: visitorPermalink, today });
  const text = renderReadText(report, { permalink, today });

  const toVisitor = await send(apiKey, {
    to: [email],
    subject: `Your read: ${visitorReport.title}`,
    text: `Here is the read you asked for, once, and nothing else.\n\n${visitorText}`,
  });
  if (!toVisitor) {
    return json({ error: "Something went wrong sending it. Use Copy link to keep this read." }, 502);
  }

  const context = [
    `Visitor: ${email}`,
    `Read: ${report.title}`,
    `Flagged: ${answers.chips.map(c => chipShort[c]).join(", ")}`,
    `Moves: ${report.moves.map(m => `${m.rank}: ${m.move.headline}`).join(" · ") || "none"}`,
    `In their words: ${answers.otherText?.trim() || "(nothing written)"}`,
    "",
    summarizeAnswers(answers),
    "",
    permalink,
    "",
    "----",
    "",
    text,
  ].join("\n");
  await send(apiKey, {
    to: [TO],
    reply_to: email,
    subject: `Read emailed: ${report.title} (${email})`,
    text: context,
  });

  return json({ ok: true });
}
