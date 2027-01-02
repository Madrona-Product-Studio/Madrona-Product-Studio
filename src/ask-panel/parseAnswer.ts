// Turns the assistant's streamed text into the panel's answer shape. Pure and
// import-free, so it runs in unit tests (tests/ask-panel.test.mjs) as well as
// in the browser.
//
// What the endpoint sends is plain text with a little markdown:
//   paragraphs separated by a blank line, **bold**, [label](/path) links,
//   "1. " numbered steps, sometimes "- " points, then optionally
//   "Costs: name = price | name = price" and last
//   "Follow-ups: question | question | question".
//
// What comes out:
//   blocks   the lead sentence, whole paragraphs, steps and points, in order
//   costs    rows for the cost block (empty unless the Costs line was sent)
//   followUps the suggested next questions (the panel shows one at most)
//
// Nothing is invented here: a link stays a link only when its href is one the
// caller knows (see sourcesFor in AskPanel.tsx), and cost rows come only from
// the Costs line.

export type AnswerBlock =
  | { kind: "lead"; text: string }
  | { kind: "para"; text: string }
  | { kind: "steps"; items: string[] }
  | { kind: "points"; items: string[] };

export type CostRow = { name: string; price: string; note: string };

export type ParsedAnswer = {
  blocks: AnswerBlock[];
  costs: CostRow[];
  /** Text of the Costs line (for links it may carry). */
  costsText: string;
  followUps: string[];
  /** The answer's words without the Costs and Follow-ups lines. */
  body: string;
};

const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;
// The lead is the answer's first sentence. Past this length it reads as a paragraph, not a lead.
const LEAD_MAX = 230;

/** Split off the trailing "Follow-ups: a | b | c" line; while streaming, hide a partial start of it. */
export function splitFollowUps(text: string): { body: string; next: string[] } {
  const m = text.match(/\n?\s*Follow-ups?:\s*(.*)$/i);
  if (m) return { body: text.slice(0, m.index).trimEnd(), next: m[1].split("|").map(q => q.trim().replace(/^["“]|["”]$/g, "")).filter(q => q.length > 2 && q.length < 90).slice(0, 3) };
  const partial = text.match(/\n\s*F(o(l(l(o(w(-(u(p(s)?)?)?)?)?)?)?)?)?$/i);
  return { body: partial ? text.slice(0, partial.index).trimEnd() : text, next: [] };
}

/** Split off a trailing "Costs: name = price | …" line (and hide a partial start of it). */
export function splitCosts(body: string): { body: string; rows: CostRow[]; line: string } {
  const m = body.match(/(?:^|\n)[ \t]*Costs?:[ \t]*([^\n]*)\s*$/i);
  if (!m) {
    const partial = body.match(/\n[ \t]*C(o(s(t(s)?)?)?)?$/i);
    return { body: partial ? body.slice(0, partial.index).trimEnd() : body, rows: [], line: "" };
  }
  const rows = m[1].split("|").map(part => {
    const plain = part.replace(LINK, "$1").replace(/\*\*/g, "").trim();
    const eq = plain.indexOf("=");
    if (eq < 1) return null;
    const name = plain.slice(0, eq).trim();
    const value = plain.slice(eq + 1).trim();
    if (!name || !value || name.length > 60 || value.length > 80) return null;
    const cut = value.indexOf(", ");
    const note = cut < 0 ? "" : value.slice(cut + 2).trim();
    return { name, price: cut < 0 ? value : value.slice(0, cut).trim(), note: note ? note.charAt(0).toUpperCase() + note.slice(1) : "" };
  }).filter((r): r is CostRow => r !== null).slice(0, 5);
  return { body: body.slice(0, m.index).trimEnd(), rows, line: m[1] };
}

/** Hold back an unfinished link or bold run (a stopped stream can end inside one). */
export function settleText(text: string): string {
  let t = text;
  const open = t.lastIndexOf("[");
  if (open >= 0 && !/\]\([^)]*\)/.test(t.slice(open))) t = t.slice(0, open);
  if ((t.match(/\*\*/g) ?? []).length % 2) t = t.replace(/\*\*(?!.*\*\*)/s, "");
  return t;
}

const isStep = (l: string) => /^\s*\d+[.)]\s+/.test(l);
const isPoint = (l: string) => /^\s*[-*•]\s+/.test(l);
const isItem = (l: string) => isStep(l) || isPoint(l);
const strip = (l: string) => l.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, "").trim();

/**
 * Parse an answer. With `done: false` (still arriving) the last block is held
 * back, so only whole paragraphs and whole lists are ever shown.
 */
export function parseAnswer(text: string, opts: { done?: boolean } = {}): ParsedAnswer {
  const done = opts.done !== false;
  const { body: withCosts, next } = splitFollowUps(text);
  const { body, rows, line } = splitCosts(withCosts);
  // The Costs line only counts once the Follow-ups line has begun after it
  // (or the answer is done): until then it may be half a row.
  const followStarted = /(?:^|\n)\s*Follow-ups?:/i.test(text);
  const tailArrived = done || followStarted;
  const chunks = settleText(body).trim().split(/\n{2,}/).map(c => c.trim()).filter(Boolean);
  // While the answer is still arriving, its last chunk may be half a paragraph;
  // it is whole once one of the two closing lines has begun.
  const bodyComplete = done || followStarted || /(?:^|\n)[ \t]*Costs?:/i.test(withCosts);
  const whole = bodyComplete ? chunks : chunks.slice(0, -1);

  const blocks: AnswerBlock[] = [];
  const push = (lines: string[]) => {
    if (!lines.length) return;
    if (lines.every(isStep)) blocks.push({ kind: "steps", items: lines.map(strip) });
    else if (lines.every(isItem)) blocks.push({ kind: "points", items: lines.map(strip) });
    else blocks.push({ kind: "para", text: lines.join(" ") });
  };
  for (const chunk of whole) {
    // A stopped answer can end on a bare list marker; it is not a line.
    const lines = chunk.split("\n").map(l => l.trim()).filter(l => l && !/^(?:[-*•]|\d+[.)])$/.test(l));
    // "From there:" followed by a list is a paragraph, then the list.
    const first = lines.findIndex(isItem);
    if (first > 0 && lines.slice(first).every(isItem)) { push(lines.slice(0, first)); push(lines.slice(first)); }
    else push(lines);
  }

  // The opening sentence stands alone as the lead when it is short enough to read as one.
  const head = blocks[0];
  if (head && head.kind === "para") {
    const para = head.text;
    const single = !/[.?!](?:\*\*)?\s+\S/.test(para);
    if (para.replace(LINK, "$1").length <= (single ? LEAD_MAX : 150)) blocks[0] = { kind: "lead", text: para };
    else {
      const m = para.match(/^(.{12,}?[.?!](?:\*\*)?)\s+(\S.*)$/s);
      const sentence = m ? m[1] : "";
      const balanced = sentence && (sentence.match(/\*\*/g) ?? []).length % 2 === 0 && (sentence.match(/\[/g) ?? []).length === (sentence.match(/\]\(/g) ?? []).length;
      if (m && balanced && sentence.replace(LINK, "$1").length <= LEAD_MAX) blocks.splice(0, 1, { kind: "lead", text: sentence }, { kind: "para", text: m[2] });
    }
  }

  return { blocks, costs: tailArrived ? rows : [], costsText: tailArrived ? line : "", followUps: tailArrived ? next : [], body };
}

/** The hrefs of the markdown links in a piece of text, in order. */
export function linksIn(text: string): string[] {
  return [...text.matchAll(LINK)].map(m => m[2]);
}

/** The answer as plain words, for a screen reader's single announcement. */
export function plainAnswer(text: string): string {
  const p = parseAnswer(text);
  const words = (s: string) => s.replace(LINK, "$1").replace(/\*\*/g, "");
  const parts = p.blocks.map(b => (b.kind === "steps" || b.kind === "points" ? b.items.map(words).join(" ") : words(b.text)));
  if (p.costs.length) parts.push(p.costs.map(r => `${r.name}: ${r.price}.`).join(" "));
  return parts.join(" ").replace(/\s+/g, " ").trim();
}
