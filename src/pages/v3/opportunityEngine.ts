// AI Opportunity Assessment engine (docs/redesign-2026-08/ai-opportunity-spec.md).
// Discipline: every report line derives 1:1 from what the visitor gave us.
// Deterministic; the optional AI assist (src/assessment-ai) only suggests
// chips and bridges the heard lines, it never writes a verdict.

import { agents } from "../../data/agents.js";
import { thinkingEntries } from "../../data/thinking.js";

// ---- Types (pinned by spec interface block) ----

export type ChipId =
  | "invoices" | "books" | "cash"
  | "questions" | "followup" | "reviews"
  | "quotes" | "content" | "contracts"
  | "scheduling" | "retyping" | "industry"
  | "orders" | "reorders"; // ecommerce topics (2026-10-01), appended so old read links decode

export type AreaId = "money" | "customers" | "words" | "glue";

// Evidence questions and the blocker are multi-select (several are true at
// once for a real owner; Charlie 09-01); anchors, the AI scale, and the
// readiness closer stay single-select. Multi answers are option-index arrays.
//
// Shorter flow (2026-12-30): the visitor flags chips, names the one that
// costs the most time (`top`), and answers one optional question about AI
// today. The per-area hours and evidence questions and the blocker and
// readiness closers are no longer asked; their fields stay so read links
// made before the change still decode and render exactly as they did.
export interface OpportunityAnswers {
  chips: ChipId[];
  otherText?: string;
  // The flagged chip the visitor says costs the most time. Stands in for
  // the hour anchors: its area leads the read and it becomes the Now move.
  top?: ChipId;
  moneyHours?: number;
  moneyEvidence?: number[];
  customersHours?: number;
  customersEvidence?: number[];
  wordsHours?: number;
  wordsEvidence?: number[];
  glueHours?: number;
  glueEvidence?: number[];
  ai?: number;
  blocker?: number[];
  readiness?: number;
}

export interface OppQuestion {
  id: keyof OpportunityAnswers;
  module: string;
  question: string;
  support?: string;
  options: string[];
  multi?: boolean;
  // Option index that stands alone ("mostly handled", "all of it, evenly"):
  // checking it clears the others, checking any other clears it.
  exclusive?: number;
  // The AI-today closer can be skipped; the read simply says less.
  skippable?: boolean;
  // Set on the "costs the most" question: its options are the flagged
  // chips, and the answer is stored as a ChipId (answers.top), not an index.
  chipOptions?: ChipId[];
}

export interface MapItem {
  chip: ChipId;
  label: string;
  area: AreaId;
  proofHref: string;
  proofLive: boolean; // true only for /tools/* hrefs
}

export interface OppMove {
  chip: ChipId;
  headline: string;
  support: string;
  proofHref: string;
  proofLabel: string; // set by proofLabelFor(): says plainly what the link opens
  // For the report (2026-12-30): what kind of help this is, and where to
  // go next: packaged tools worth a look, a demo, and deeper reading.
  kind: MoveKind;
  resources: OppResource[];
}

// A link under a step. The label says what it opens.
export interface OppResource {
  linkLabel: string;
  href: string;
}

// "runs" = AI does the job and you approve or handle the exceptions;
// "drafts" = AI writes the first pass and you finish it.
export type MoveKind = "runs" | "drafts";

// A flagged item that did not earn a numbered step (its area already has
// one). Listed after the plan so nothing the visitor ticked goes missing.
export interface OppAlso {
  chip: ChipId;
  label: string;
  kind: MoveKind;
  proofHref: string;
  proofLabel: string;
  // The step (1-based) that covers the same part of the business.
  afterStep?: number;
}

export interface OppTool {
  chip: ChipId;
  name: string;
  blurb: string;
  href: string;
}

export type MoveRank = "Now" | "Next" | "Later" | "Also";

export interface OppReading {
  title: string;
  href: string;
}

export interface OpportunityReportData {
  title: string;
  overall: { grade: string; note: string };
  map: { runsItself: MapItem[]; amplified: MapItem[]; staysYours: string[] };
  // A fourth rank exists so four flagged areas never lose one silently.
  moves: { rank: MoveRank; move: OppMove }[];
  // One line under the moves heading, set by the AI-today answer: extend
  // what already runs, or start with one. Absent when the closer was skipped.
  movesLead?: string;
  heard: string[]; // one line per flagged area + optional other echo + readiness close
  // The plan's supporting cast: flagged items without a step, and the heard
  // lines that are not about an area (the visitor's own words, and the
  // blocker and readiness echoes on older reads).
  also: OppAlso[];
  notes: string[];
  // The area the title comes from ("none" for the steady ship) and the Now
  // move's chip, for analytics and the booking notes.
  dominantArea: AreaId | "none";
  nowChip?: ChipId;
  // The resource layer (Charlie 09-01): live tools matched to the checked
  // chips, on the report; personalized reading, on the rail.
  tools: OppTool[];
  reading: OppReading[];
}

// ---- The opener: chip definitions ----

// Full chip table from spec: id, label, area, proof href, proofLive.
// proofLive = true iff href is a /tools/* path (those get a "live →" affix in the map).
export const openerChips: MapItem[] = [
  { chip: "invoices",   label: "Chasing invoices and late payments",         area: "money",     proofHref: "/tools/invoice-chasing",              proofLive: true  },
  { chip: "books",      label: "Keeping the books current",                   area: "money",     proofHref: "/tools/month-end-close",               proofLive: true  },
  { chip: "cash",       label: "Knowing where cash actually stands",          area: "money",     proofHref: "/tools/cash-position",                proofLive: true  },
  { chip: "questions",  label: "Answering the same customer questions",       area: "customers", proofHref: "/tools/customer-inbox",               proofLive: true  },
  { chip: "followup",   label: "Following up after the sale",                 area: "customers", proofHref: "/tools/post-sale-followup",           proofLive: true  },
  { chip: "reviews",    label: "Asking for reviews and replying to them",     area: "customers", proofHref: "/tools/review-requests",              proofLive: true  },
  { chip: "quotes",     label: "Writing quotes, reports, and write-ups",      area: "words",     proofHref: "/thinking/ai-prompt-starter-pack", proofLive: false },
  { chip: "content",    label: "Social posts and marketing content",          area: "words",     proofHref: "/thinking/ai-prompt-starter-pack", proofLive: false },
  { chip: "contracts",  label: "Reading contracts and paperwork before signing", area: "words",  proofHref: "/tools/contract-review",              proofLive: true  },
  { chip: "scheduling", label: "Scheduling back-and-forth",                   area: "glue",      proofHref: "/thinking/ai-tools-for-small-business", proofLive: false },
  { chip: "retyping",   label: "Retyping things between tools",               area: "glue",      proofHref: "/thinking/ai-tools-for-small-business", proofLive: false },
  { chip: "industry",   label: "Keeping up with what's changing in the industry", area: "glue",  proofHref: "/tools/industry-brief",               proofLive: true  },
  // Ecommerce & Loyalty (2026-10-01). Appended last: the read permalink packs
  // chips in this order.
  { chip: "orders",     label: "Managing online orders and inventory",        area: "glue",      proofHref: "/services/ecommerce-loyalty",          proofLive: false },
  { chip: "reorders",   label: "Getting customers to order again",            area: "customers", proofHref: "/services/ecommerce-loyalty",          proofLive: false },
];

// Reply-pill short labels for chat history (same order as openerChips).
export const chipShort: Record<ChipId, string> = {
  invoices:   "Invoice chasing",
  books:      "The books",
  cash:       "Cash visibility",
  questions:  "Same questions",
  followup:   "Post-sale follow-up",
  reviews:    "Reviews",
  quotes:     "Quotes and write-ups",
  content:    "Marketing content",
  contracts:  "Contracts",
  scheduling: "Scheduling",
  retyping:   "Retyping between tools",
  industry:   "Industry keeping-up",
  orders:     "Online orders",
  reorders:   "Repeat orders",
};

// Human-readable module labels for the four areas.
export const AREA_LABELS: Record<AreaId, string> = {
  money:     "Money admin",
  customers: "Customers",
  words:     "Words and paper",
  glue:      "Glue work",
};

// ---- Per-area question definitions ----

// Shared hour scale across all four anchors (spec §"Every anchor uses the same hour scale").
const HOUR_OPTIONS = ["An hour or so", "2 to 4 hours", "4 to 8 hours", "A full day or more", "I've stopped counting"];

// Hour weights for scoring (index maps to HOUR_OPTIONS). The spec had the
// last two as 9 and 8; "I've stopped counting" is the most overwhelmed
// answer, so it weighs the most (audit 2026-09-06).
const HOUR_WEIGHTS = [1, 3, 6, 9, 10];

// The anchor (how much time) and evidence (what drives it) questions for each area.
// IDs match the OpportunityAnswers keys so buildSequence returns usable ids.
const AREA_QUESTIONS: Record<AreaId, { anchor: OppQuestion; evidence: OppQuestion }> = {
  money: {
    anchor: {
      id: "moneyHours",
      module: "Money admin",
      question: "How much of a typical week goes to money admin, all in?",
      support: "Invoices, bookkeeping, checking balances, chasing payments.",
      options: HOUR_OPTIONS,
    },
    evidence: {
      id: "moneyEvidence",
      module: "Money admin",
      question: "What makes it drag?",
      support: "Check everything that's true.",
      multi: true,
      options: [
        "Chasing people who owe us",
        "Bookkeeping piles up between sittings",
        "Never sure where cash stands",
        "Too many systems that don't talk",
        "It all lives in my head",
      ],
    },
  },
  customers: {
    anchor: {
      id: "customersHours",
      module: "Customers",
      question: "How much of the week goes to customer messages and follow-up?",
      support: "The inbox, the check-ins, the ones you mean to send.",
      options: HOUR_OPTIONS,
    },
    evidence: {
      id: "customersEvidence",
      module: "Customers",
      question: "What's the honest state of follow-up?",
      support: "Check everything that's true. No judgment here.",
      multi: true,
      exclusive: 4,
      options: [
        "Routine questions eat the inbox",
        "Thank-yous and check-ins rarely happen",
        "We never ask for reviews",
        "Follow-up happens when I remember",
        "It's mostly handled, honestly",
      ],
    },
  },
  words: {
    anchor: {
      id: "wordsHours",
      module: "Words and paper",
      question: "How much of the week goes to writing and paperwork?",
      support: "Quotes, reports, posts, contracts, forms.",
      options: HOUR_OPTIONS,
    },
    evidence: {
      id: "wordsEvidence",
      module: "Words and paper",
      question: "Where does the writing time go?",
      support: "Check every pile that's real.",
      multi: true,
      exclusive: 4,
      options: [
        "Quotes and estimates",
        "Reports and write-ups",
        "Marketing and social content",
        "Contracts and forms",
        "All of it, evenly",
      ],
    },
  },
  glue: {
    anchor: {
      id: "glueHours",
      module: "Glue work",
      question: "How much of the week disappears into glue work?",
      support: "Scheduling, retyping, chasing info, keeping up.",
      options: HOUR_OPTIONS,
    },
    evidence: {
      id: "glueEvidence",
      module: "Glue work",
      question: "Where does the friction live?",
      support: "Check all that apply.",
      multi: true,
      exclusive: 4,
      options: [
        "Scheduling back-and-forth",
        "Retyping between tools",
        "Chasing people for information",
        "Keeping up with industry news",
        "A dozen small things, none of them big",
      ],
    },
  },
};

// The three cross-cutting closers (always appended, in spec order).
const CROSS_CUTTING: OppQuestion[] = [
  {
    id: "ai",
    module: "AI today",
    question: "Is AI doing any real work in the business today?",
    support: "Real work means it happens even on your busy weeks.",
    skippable: true,
    options: ["Not at all", "We've poked at ChatGPT", "It helps with a task or two", "It's part of daily work", "Automation runs on its own"],
  },
  {
    id: "blocker",
    module: "AI today",
    question: "What's kept AI from doing more here?",
    support: "No wrong answer. Check everything that's played a part.",
    multi: true,
    skippable: true,
    options: ["No time to figure it out", "Tried tools that didn't stick", "Don't trust it with customers", "Our info is scattered everywhere", "Didn't know where to start"],
  },
  {
    id: "readiness",
    module: "Wrapping up",
    question: "What are you ready to do about it?",
    skippable: true,
    options: [
      "Fix something specific that clearly isn't working",
      "Step back and figure out where to focus",
      "Prototype a better way before a big commitment",
      "Build the solution and put it into use",
      "I mostly want an outside perspective first",
    ],
  },
];

// ---- Per-area verdict lines (authored by engine, derived from anchor+evidence) ----
// 4 areas x 5 evidence options = 20 lines. Voice: owner-plain, what-we-heard,
// defensible from the answer. No em-dashes. No scores or percentages.

// Voice rule (critic pass 09-01): "What we heard" REFLECTS, it never sells.
// Each line mirrors what the visitor said and what it costs; the remedy
// lives in the Where-to-start moves, not here.

// Money: evidence = [Chasing people who owe us | Bookkeeping piles up | Never sure where cash stands | Too many systems | It all lives in my head]
const MONEY_VERDICTS = [
  "The drag is the chasing. Reminding people to pay you follows the same script every time, and right now the script runs on you.",
  "Bookkeeping piles up because it waits for a person to sit down. The pile is a symptom; the sitting-down requirement is the problem.",
  "Not knowing where cash stands taxes every other decision in the week. That's a visibility problem before it's an admin one.",
  "Too many systems that don't talk means you are the integration. Every handoff between them runs on your hours.",
  "The money state lives in your head, which works until the week gets full. Heads don't scale; ledgers do.",
];

// Customers: evidence = [Routine questions eat inbox | Thank-yous and check-ins rarely happen | We never ask for reviews | Follow-up happens when I remember | It's mostly handled, honestly]
const CUSTOMER_VERDICTS = [
  "Routine questions are eating the inbox, which means your own policies and answers are being retyped one customer at a time.",
  "Thank-yous and check-ins rarely happen because they depend on someone remembering. Memory is doing a system's job.",
  "The happiest customers stay silent right where new customers are looking, because nobody asks them not to.",
  "Follow-up that happens when you remember is follow-up that mostly doesn't happen. The intent is there; the trigger isn't.",
  "Mostly handled is worth taking seriously. The part that slips first when things get busy is the part worth watching.",
];

// Words: evidence = [Quotes and estimates | Reports and write-ups | Marketing and social content | Contracts and forms | All of it, evenly]
const WORDS_VERDICTS = [
  "Quotes and estimates follow the same shape every time you write one. You're paying fresh hours for repeated structure.",
  "The reports and write-ups repeat their structure every week. The thinking is yours; most of the typing isn't.",
  "Marketing content moves to the bottom of the pile whenever the week fills. It needs consistency, and busy weeks are where consistency dies.",
  "Contracts get signed with less scrutiny than they deserve. That's not carelessness, it's a time budget.",
  "When every pile drags evenly, no single fix stands out, which is usually why nothing gets fixed.",
];

// Glue: evidence = [Scheduling back-and-forth | Retyping between tools | Chasing people for information | Keeping up with industry news | A dozen small things]
const GLUE_VERDICTS = [
  "The scheduling loop is always the same: propose, wait, adjust, confirm. It's a loop, and you're the one walking it.",
  "Retyping between tools is pure transfer cost. Nothing new gets created; the hours still leave.",
  "Chasing people for information feels productive and produces nothing. It's waiting, dressed as work.",
  "Keeping up with the industry happens in the gaps, which means it happens inconsistently.",
  "A dozen small things, none of them big, is how a week disappears without anything to point at.",
];

// ---- Move copy table ----
// Per-chip headline and support. Proof labels come from proofLabelFor().
// Plain titles (2026-12-30, replacing the ones in ai-opportunity-spec.md):
// each names the job and who does what. No "runs itself" where the owner
// still approves; the support line says what AI does and what stays theirs.
const MOVE_TABLE: Record<ChipId, { headline: string; support: string }> = {
  invoices:   { headline: "Have AI draft your overdue-invoice reminders.",     support: "Each overdue invoice gets a polite reminder in your voice. You approve them and decide who gets more time." },
  books:      { headline: "Have AI reconcile the books each month.",           support: "It matches the books against your bank and payment processors. You review what it flags." },
  cash:       { headline: "Get one cash number every morning.",                support: "Every account pulled into one figure, with tight weeks flagged early." },
  questions:  { headline: "Have AI draft replies to routine customer questions.", support: "Drafts come from your real products and policies. You approve them and handle the sensitive ones." },
  followup:   { headline: "Have AI draft your follow-up after each sale.",     support: "The thank-you, the check-in and the win-back, drafted and queued for your okay." },
  reviews:    { headline: "Ask happy customers for a review, automatically.",  support: "The right customers get asked after the right purchase. It only asks; it never writes a review." },
  quotes:     { headline: "Have AI draft your quotes and reports.",            support: "Start with the one that follows the same shape every time. You check the details and send it." },
  content:    { headline: "Have AI draft your social posts and marketing.",    support: "It drafts in your voice from what you already know. You edit and post." },
  contracts:  { headline: "Have AI read contracts before you sign.",           support: "It flags terms and risks and points out the clause worth showing a lawyer. It does not replace one." },
  scheduling: { headline: "Automate booking, confirmations and reminders.",    support: "Finding a time, confirming it and sending the reminder, handled for you." },
  retyping:   { headline: "Stop retyping between tools.",                      support: "Information moves on its own between the systems you already use." },
  industry:   { headline: "Get a short briefing on your industry each morning.", support: "AI reads your sources overnight and tells you what changed and what to do about it." },
  orders:     { headline: "Keep orders and stock in one place.",               support: "Orders, stock and pickup tracked together, so nothing is retyped or oversold." },
  reorders:   { headline: "Remind customers to order again.",                  support: "A reorder reminder, a reward for coming back, and a nudge when someone goes quiet." },
};

// Where each flagged item points next: at most two links per step, so every
// step has the same shape. Tool names come from our inventory article
// (/thinking/ai-tools-for-small-business) and link to its section on that
// job, so the report never claims more than the article backs up; items the
// inventory does not cover get no tools link. Shared reading sits once, at
// the end of the report (REPORT_READING).
const INVENTORY = "/thinking/ai-tools-for-small-business";
const shelf = (names: string, job: string): OppResource => ({ linkLabel: `Tools that do this: ${names}`, href: `${INVENTORY}#job-${job}` });
const AI_OPS: OppResource = { linkLabel: "No packaged tool does this yet. See how we set it up", href: "/services/ai-operations" };
const STORE: OppResource = { linkLabel: "See how we set up online stores and loyalty", href: "/services/ecommerce-loyalty" };
const CHIP_RESOURCES: Record<ChipId, OppResource[]> = {
  invoices:   [shelf("QuickBooks Payments AI, Claude for Small Business", "invoices")],
  books:      [shelf("QuickBooks Accounting AI, Claude for Small Business", "close")],
  cash:       [shelf("Claude for Small Business, QuickBooks alerts", "cash")],
  questions:  [shelf("Gemini in Gmail, Shopify Inbox, Copilot in Outlook", "email")],
  followup:   [shelf("Square Marketing, HubSpot, Shopify Email", "follow-up")],
  reviews:    [shelf("Square review collection, Gemini with Google Business Profile", "reviews")],
  quotes:     [{ linkLabel: "Start with the copy-and-paste prompts", href: "/thinking/ai-prompt-starter-pack" }],
  content:    [shelf("Canva Cora, Shopify Sidekick", "assets")],
  contracts:  [shelf("Claude for Small Business, DocuSign Iris", "contracts")],
  scheduling: [AI_OPS],
  retyping:   [AI_OPS],
  industry:   [],
  orders:     [STORE],
  reorders:   [shelf("Square Marketing, HubSpot, Shopify Email", "follow-up"), STORE],
};
function resourcesFor(chip: ChipId): OppResource[] {
  const demoHref = chipDefs.get(chip)!.proofHref;
  const demoName = agentNameByHref.get(demoHref);
  const demo: OppResource[] = demoName ? [{ linkLabel: `Watch the demo: ${demoName}`, href: demoHref }] : [];
  const [first, ...rest] = CHIP_RESOURCES[chip];
  return [...(first ? [first] : []), ...demo, ...rest].slice(0, 2);
}

// Reading that helps whatever was ticked; listed once at the end.
export const REPORT_READING: OppResource[] = [
  { linkLabel: "Getting started with AI, in plain language", href: "/thinking/getting-started-with-ai" },
  { linkLabel: "A starter pack of copy-and-paste prompts", href: "/thinking/ai-prompt-starter-pack" },
  { linkLabel: "The 12 jobs AI tools already do for small businesses", href: INVENTORY },
];

// The proof link's label says what it opens, in plain words (2026-12-30:
// "See the pattern working" and "Read the inventory" needed decoding).
const agentNameByHref = new Map(agents.map(agent => [agent.href, agent.name]));
function proofLabelFor(href: string): string {
  const agentName = agentNameByHref.get(href);
  if (agentName) return `Watch the demo: ${agentName}`;
  if (href === "/thinking/ai-prompt-starter-pack") return "Get the copy-and-paste prompts";
  if (href.startsWith("/services/")) return "See how we set this up";
  return "Read the guide: AI tools for small business";
}

// ---- Named reads (dominant area by score) ----
// Spec: dominant area = highest hour-weight on its anchor; ties break money → customers → words → glue.
const READ_TITLES: Record<AreaId | "none", string> = {
  money:     "The back office that runs itself.",
  customers: "The follow-up you never get to.",
  words:     "The writing you do twice.",
  glue:      "A thousand small jobs, one fix.",
  none:      "The steady ship, worth a second look.",
};

// ---- Overall grades (by count of flagged areas) ----
const OVERALL: [string, string][] = [
  ["The steady ship.",              "Nothing urgent flagged. Worth an outside read all the same."],
  ["One clear opportunity.",        "One part of the week is asking for leverage, and it has a first step."],
  ["Hours hiding in plain sight.",  "More than one part of the week is asking for leverage. Each has a working pattern to follow."],
  ["A week's worth of leverage.",   "Most of the week has leverage waiting, which means several honest wins available."],
];

// ---- Helpers: areas, chips, evidence ----
const AREA_ORDER: AreaId[] = ["money", "customers", "words", "glue"];

const ANCHOR_KEY: Record<AreaId, keyof OpportunityAnswers> = {
  money: "moneyHours", customers: "customersHours", words: "wordsHours", glue: "glueHours",
};
const EVIDENCE_KEY: Record<AreaId, keyof OpportunityAnswers> = {
  money: "moneyEvidence", customers: "customersEvidence", words: "wordsEvidence", glue: "glueEvidence",
};

const chipDefs = new Map(openerChips.map(ci => [ci.chip, ci]));

// Evidence option → the chip it speaks for (null = no single chip). This is
// the seam that keeps "What we heard" and "Where to start" agreeing: an
// evidence pick scores its chip when the moves are ranked, and a flagged
// chip pre-checks its evidence row when the question is asked.
const EVIDENCE_CHIP: Record<AreaId, (ChipId | null)[]> = {
  money:     ["invoices", "books", "cash", null, null],
  customers: ["questions", "followup", "reviews", "followup", null],
  words:     ["quotes", "quotes", "content", "contracts", null],
  glue:      ["scheduling", "retyping", null, "industry", null],
};

export function flaggedAreas(chips: ChipId[]): AreaId[] {
  return AREA_ORDER.filter(a => chips.some(c => chipDefs.get(c)?.area === a));
}

function chipsInArea(chips: ChipId[], area: AreaId): ChipId[] {
  return chips.filter(c => chipDefs.get(c)?.area === area);
}

function hourIndex(a: OpportunityAnswers, area: AreaId): number | undefined {
  return a[ANCHOR_KEY[area]] as number | undefined;
}

// The chip that costs the most time: what the visitor named, or the only
// chip there is. Ignored if it is no longer flagged.
export function topChip(a: OpportunityAnswers): ChipId | undefined {
  if (a.top && a.chips.includes(a.top)) return a.top;
  return a.chips.length === 1 ? a.chips[0] : undefined;
}

// Reads made before the shorter flow carry an hour answer per area and score
// by it. New reads have none: the area holding the top chip scores highest,
// and the rest order by how many things were flagged in them.
function hourWeight(a: OpportunityAnswers, area: AreaId): number {
  const val = hourIndex(a, area);
  if (val !== undefined) return HOUR_WEIGHTS[val];
  const count = chipsInArea(a.chips, area).length;
  if (!count) return 0;
  const top = topChip(a);
  if (top && chipDefs.get(top)?.area === area) return 10;
  return 3 + Math.min(count, 3);
}

function evidencePicks(a: OpportunityAnswers, area: AreaId): number[] {
  return (a[EVIDENCE_KEY[area]] as number[] | undefined) ?? [];
}

// The evidence rows the checked chips already answer. Used to pre-check the
// evidence question and to stand in for it when it isn't asked (an area
// with one chip has nothing to disambiguate).
export function presetEvidence(chips: ChipId[]): Partial<OpportunityAnswers> {
  const out: Record<string, number[]> = {};
  for (const area of flaggedAreas(chips)) {
    const rows = EVIDENCE_CHIP[area]
      .map((chip, i) => (chip && chips.includes(chip) ? i : -1))
      .filter(i => i >= 0);
    if (rows.length) out[EVIDENCE_KEY[area]] = rows;
  }
  return out as Partial<OpportunityAnswers>;
}

// ---- buildSequence ----
// Per-area anchor (+ evidence when the area has more than one chip, since a
// single chip already says where the time goes) for flagged areas only, in
// spec order (money → customers → words → glue), then the three closers.
export function buildSequence(chips: ChipId[]): OppQuestion[] {
  const seq: OppQuestion[] = [];
  // One chip needs no ranking; two or more get the single "which costs the
  // most" question, listed in opener order.
  if (chips.length > 1) {
    const ordered = openerChips.map(c => c.chip).filter(c => chips.includes(c));
    seq.push({
      id: "top",
      module: "Your week",
      question: "Which of these costs you the most time?",
      support: "A gut answer is fine. It decides where your read starts.",
      options: ordered.map(c => chipDefs.get(c)!.label),
      chipOptions: ordered,
    });
  }
  seq.push(CROSS_CUTTING[0]);
  return seq;
}

// Prune answers for areas that are no longer flagged, so going back to the
// opener and unchecking a chip can't leave a stale anchor steering the read.
export function pruneAnswers(a: OpportunityAnswers): OpportunityAnswers {
  const flagged = new Set(flaggedAreas(a.chips));
  const next: OpportunityAnswers = { ...a };
  for (const area of AREA_ORDER) {
    if (!flagged.has(area)) {
      delete next[ANCHOR_KEY[area]];
      delete next[EVIDENCE_KEY[area]];
    }
  }
  if (next.top && !next.chips.includes(next.top)) delete next.top;
  return next;
}

// Every question the sequence asks that isn't skippable has an answer.
// A read is complete when it can be ranked: the top chip is known (named, or
// the only one), or it is an older read that answered every area's hours.
export function isComplete(a: OpportunityAnswers): boolean {
  if (!a.chips.length) return false;
  if (topChip(a)) return true;
  return flaggedAreas(a.chips).every(area => hourIndex(a, area) !== undefined);
}

// ---- computeOpportunityReport ----

// Spec group membership (determines runsItself vs amplified bucket).
const RUNS_ITSELF_CHIPS = new Set<ChipId>(["invoices","books","cash","questions","reviews","scheduling","retyping","industry","orders"]);
const AMPLIFIED_CHIPS   = new Set<ChipId>(["quotes","content","contracts","followup","reorders"]);

// Readiness closer lines (the same five the earlier assessment used).
const READINESS_LINES = [
  "You said something specific is broken. The conversation starts there.",
  "You said you want focus. We'd map the options and rank them by payback.",
  "You said prototype first. We agree, that's how we work anyway.",
  "You said you're ready to build. We'd scope the smallest useful version.",
  "You asked for perspective first. That's what the free first conversation is for.",
];

// The AI-today answer sets the register of the moves: extend what runs, or
// start with one. Index maps to the closer's options; skipped = no line.
const MOVES_LEAD = [
  "Nothing runs on its own yet, so start with one move and let it earn the next.",
  "You've poked at ChatGPT. The first move turns poking into a job that runs on its own.",
  "AI already helps with a task or two. The first move makes one of those run without you.",
  "AI is part of daily work here, so these extend what already runs rather than starting over.",
  "Automation already runs on its own. These moves add to it; nothing here starts from zero.",
];

// An area that costs an hour or so, or that the visitor called mostly
// handled, isn't where the leverage is. It stays on the map and gets a
// heard line, but it doesn't title the read or earn a move.
function isQuietArea(a: OpportunityAnswers, area: AreaId): boolean {
  if (hourIndex(a, area) === 0) return true;
  const exclusive = AREA_QUESTIONS[area].evidence.exclusive;
  return area === "customers" && exclusive !== undefined && evidencePicks(a, area).includes(exclusive);
}

const HEARD_QUIET: Record<AreaId, string> = {
  money:     "Money admin takes about an hour a week. That's not where the hours are hiding, so it stays off the moves.",
  customers: "Customer follow-up takes about an hour a week. Not where the hours are hiding, so it stays off the moves.",
  words:     "Writing and paperwork take about an hour a week. Not where the hours are hiding, so they stay off the moves.",
  glue:      "Glue work takes about an hour a week. Not where the hours are hiding, so it stays off the moves.",
};

export function computeOpportunityReport(a: OpportunityAnswers): OpportunityReportData {
  const { chips } = a;
  const flagged = flaggedAreas(chips);

  // Effective chips: what was checked, plus what the evidence named. A
  // visitor who checks "invoices" then says the drag is bookkeeping has
  // flagged the books; the map, moves, and tools follow that.
  const effective: ChipId[] = [...chips];
  for (const area of flagged) {
    for (const i of evidencePicks(a, area)) {
      const chip = EVIDENCE_CHIP[area][i];
      if (chip && !effective.includes(chip)) effective.push(chip);
    }
  }

  // ---- Map: runsItself, amplified ----
  const runsItself: MapItem[] = effective.filter(c => RUNS_ITSELF_CHIPS.has(c)).map(c => chipDefs.get(c)!);
  const amplified:  MapItem[] = effective.filter(c => AMPLIFIED_CHIPS.has(c)).map(c => chipDefs.get(c)!);

  // ---- Stays-yours (honesty rules, always ≥1) ----
  const staysYours: string[] = [];
  if (a.blocker?.includes(2)) { // "Don't trust it with customers"
    staysYours.push("The sensitive replies. Drafts wait for your okay; nothing sends itself.");
  }
  if (effective.includes("followup")) {
    staysYours.push("The relationships. AI drafts the words; the caring stays yours.");
  }
  if (!staysYours.length) {
    staysYours.push("The judgment calls. Pricing, people, and promises stay human.");
  }

  // ---- Active areas: flagged and not quiet ----
  const active = flagged.filter(area => !isQuietArea(a, area));
  const scattered = a.blocker?.includes(3) ?? false; // "Our info is scattered everywhere"

  // Area score: hour weight, with a nudge to glue when the info is
  // scattered (that's the glue problem in the owner's words).
  const areaScore = (area: AreaId) => hourWeight(a, area) + (scattered && area === "glue" ? 1 : 0);

  // ---- Named read: dominant area by score, ties in spec order ----
  let dominantArea: AreaId | "none" = "none";
  let bestScore = 0;
  for (const area of active) {
    const s = areaScore(area);
    if (s > bestScore) { bestScore = s; dominantArea = area; }
  }

  // ---- Overall grade (by count of active areas) ----
  const overallPair = OVERALL[Math.min(active.length, 3)];

  // ---- Ranked moves, one per active area ----
  // Areas sort by score; within an area the chip the evidence named wins,
  // then a live /tools proof breaks ties, then checked order.
  const sortedAreas = [...active].sort((x, y) => {
    const diff = areaScore(y) - areaScore(x);
    return diff !== 0 ? diff : AREA_ORDER.indexOf(x) - AREA_ORDER.indexOf(y);
  });

  const buildMove = (chip: ChipId): OppMove => {
    const ci = chipDefs.get(chip)!;
    const { headline, support } = MOVE_TABLE[chip];
    return {
      chip,
      headline,
      support,
      proofHref: ci.proofHref,
      proofLabel: proofLabelFor(ci.proofHref),
      kind: RUNS_ITSELF_CHIPS.has(chip) ? "runs" : "drafts",
      resources: resourcesFor(chip),
    };
  };

  const top = topChip(a);
  const ranks: MoveRank[] = ["Now", "Next", "Later", "Also"];
  const moves: OpportunityReportData["moves"] = [];
  const usedChips = new Set<ChipId>();

  for (const area of sortedAreas) {
    if (moves.length >= ranks.length) break;
    const named = evidencePicks(a, area).map(i => EVIDENCE_CHIP[area][i]).filter((c): c is ChipId => !!c);
    const candidates = chipsInArea(effective, area).filter(c => !usedChips.has(c));
    if (!candidates.length) continue;
    const chipScore = (c: ChipId) =>
      (c === top ? 4 : 0) +
      (chips.includes(c) ? 1 : 0) +
      (named.includes(c) ? 2 : 0) +
      (chipDefs.get(c)!.proofLive ? 0.5 : 0) +
      (scattered && c === "retyping" ? 2 : 0);
    const pick = [...candidates].sort((x, y) => {
      const diff = chipScore(y) - chipScore(x);
      return diff !== 0 ? diff : effective.indexOf(x) - effective.indexOf(y);
    })[0];
    usedChips.add(pick);
    moves.push({ rank: ranks[moves.length], move: buildMove(pick) });
  }

  // ---- What we heard (heard[]) ----
  // One line per flagged area. Rule: an exclusive pick speaks for itself;
  // three or more distinct piles (two rows that name the same chip, like
  // quotes and reports, count once) use the area's everything-drags line
  // where one exists (words and glue); otherwise the first-checked line
  // leads. Quiet-by-hours areas say so plainly.
  const heard: string[] = [];
  const heardByArea = new Map<AreaId, string>();
  const notes: string[] = [];
  for (const area of flagged) {
    if (hourIndex(a, area) === 0) { heard.push(HEARD_QUIET[area]); notes.push(HEARD_QUIET[area]); continue; }
    const picks = evidencePicks(a, area);
    const verdicts: string[] = area === "money" ? MONEY_VERDICTS : area === "customers" ? CUSTOMER_VERDICTS : area === "words" ? WORDS_VERDICTS : GLUE_VERDICTS;
    const exclusiveIdx = AREA_QUESTIONS[area].evidence.exclusive;
    const manyIdx = area === "words" || area === "glue" ? exclusiveIdx : undefined;
    const piles = new Set(picks.map(i => EVIDENCE_CHIP[area][i] ?? `row${i}`)).size;
    let line: string | undefined;
    if (exclusiveIdx !== undefined && picks.includes(exclusiveIdx)) line = verdicts[exclusiveIdx];
    else if (piles >= 3 && manyIdx !== undefined) line = verdicts[manyIdx];
    else if (picks.length) {
      // The row that speaks for the top chip leads its area's line.
      const topRow = top ? picks.find(i => EVIDENCE_CHIP[area][i] === top) : undefined;
      line = verdicts[topRow ?? picks[0]];
    }
    const said = line ?? `Most of the drag in ${AREA_LABELS[area].toLowerCase()} has a repeatable shape. That's what software handles best.`;
    heard.push(said);
    heardByArea.set(area, said);
  }
  // An area that was flagged but earned no step (an older read marked it
  // "mostly handled") keeps its explanation in the notes.
  const stepAreas = new Set(moves.map(({ move }) => chipDefs.get(move.chip)!.area));
  for (const [area, line] of heardByArea) if (!stepAreas.has(area)) notes.push(line);
  // Flagged items whose area already has a step, in opener order.
  const also: OppAlso[] = openerChips
    .filter(ci => effective.includes(ci.chip) && !usedChips.has(ci.chip))
    .map(ci => {
      const step = moves.findIndex(({ move }) => chipDefs.get(move.chip)!.area === ci.area);
      return { chip: ci.chip, label: ci.label, kind: RUNS_ITSELF_CHIPS.has(ci.chip) ? "runs" : "drafts", proofHref: ci.proofHref, proofLabel: proofLabelFor(ci.proofHref), afterStep: step >= 0 ? step + 1 : undefined };
    });

  // The blocker that deserves an echo: tools that didn't stick.
  if (a.blocker?.includes(1)) {
    const line = "You've tried tools that didn't stick. Worth naming: the ones that stick start from one job you already repeat, not from the tool.";
    heard.push(line);
    notes.push(line);
  }

  // otherText echo. Nothing in the engine reads it; the call does.
  if (a.otherText?.trim()) {
    const text = a.otherText.trim();
    const line = `You wrote: "${/[.!?]$/.test(text) ? text : `${text}.`}" It isn't in the steps above. Mention it if you send us this report.`;
    heard.push(line);
    notes.push(line);
  }

  // Readiness closer (skipped = no line).
  if (a.readiness !== undefined) {
    heard.push(READINESS_LINES[a.readiness]);
    notes.push(READINESS_LINES[a.readiness]);
  }

  // ---- Tools worth a look (report resource layer) ----
  // Every effective chip whose proof is a live /tools demo surfaces its
  // agent from the registry (name + blurb are the registry's, so copy never
  // drifts). Registry order; the visitor's picks decide membership.
  const chipByHref = new Map(effective.map(c => chipDefs.get(c)!).filter(ci => ci.proofLive).map(ci => [ci.proofHref, ci.chip]));
  const tools: OppTool[] = agents
    .filter(agent => chipByHref.has(agent.href))
    .map(agent => ({ chip: chipByHref.get(agent.href)!, name: agent.name, blurb: agent.blurb, href: agent.href }));

  // ---- Worth reading (rail resource layer) ----
  // Personalized picks from the thinking feed, capped at three: the 12-jobs
  // inventory always leads; the starter guide joins when AI is not yet doing
  // real work; the era essay joins when the week is leaking in 2+ areas.
  const byHref = new Map(thinkingEntries.map(entry => [entry.href, entry]));
  // Newcomers (no AI yet, or a ChatGPT poke) start with the owner's guide and
  // the prompt pack (2026-10-01; the builder's starter guide was for people
  // writing software, not running a business).
  const readingHrefs = a.ai !== undefined && a.ai <= 1
    ? ["/thinking/getting-started-with-ai", "/thinking/ai-prompt-starter-pack", "/thinking/ai-tools-for-small-business"]
    : ["/thinking/ai-tools-for-small-business"];
  if (active.length >= 2) readingHrefs.push("/thinking/the-era-of-agentic-operations");
  const reading: OppReading[] = readingHrefs
    .map(href => byHref.get(href))
    .filter((entry): entry is NonNullable<typeof entry> => !!entry)
    .slice(0, 3)
    .map(entry => ({ title: entry.title, href: entry.href }));

  return {
    title: READ_TITLES[dominantArea],
    overall: { grade: overallPair[0], note: overallPair[1] },
    map: { runsItself, amplified, staysYours },
    moves,
    movesLead: a.ai !== undefined && moves.length ? MOVES_LEAD[a.ai] : undefined,
    heard,
    also,
    notes,
    dominantArea,
    nowChip: moves[0]?.move.chip,
    tools,
    reading,
  };
}

// ---- Plain-words answer summary ----
// What the visitor told us, as one short paragraph of their own choices.
// Feeds the booking notes, the studio copy of the emailed read, and the
// AI bridge (which may only restate what is in here).
export function summarizeAnswers(a: OpportunityAnswers): string {
  const parts: string[] = [];
  if (a.chips.length) parts.push(`Flagged: ${a.chips.map(c => chipShort[c]).join(", ")}.`);
  if (a.top && a.chips.includes(a.top) && a.chips.length > 1) parts.push(`Costs the most time: ${chipShort[a.top]}.`);
  for (const area of flaggedAreas(a.chips)) {
    const h = hourIndex(a, area);
    const picks = evidencePicks(a, area).map(i => AREA_QUESTIONS[area].evidence.options[i]);
    const bits: string[] = [];
    if (h !== undefined) bits.push(`${HOUR_OPTIONS[h].toLowerCase()} a week`);
    if (picks.length) bits.push(picks.join("; ").toLowerCase());
    if (bits.length) parts.push(`${AREA_LABELS[area]}: ${bits.join(". ")}.`);
  }
  if (a.ai !== undefined) parts.push(`AI today: ${CROSS_CUTTING[0].options[a.ai].toLowerCase()}.`);
  if (a.blocker?.length) parts.push(`What's held it back: ${a.blocker.map(i => CROSS_CUTTING[1].options[i].toLowerCase()).join("; ")}.`);
  if (a.readiness !== undefined) parts.push(`Ready to: ${CROSS_CUTTING[2].options[a.readiness].toLowerCase()}.`);
  if (a.otherText?.trim()) parts.push(`In their words: "${a.otherText.trim()}"`);
  return parts.join(" ");
}
