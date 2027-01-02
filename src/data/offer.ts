// Prices here were reset on 2027-01-02 (Charlie adopted the pricing review's
// list, with one amendment the same day: the AI setup keeps a $1,500 entry
// price, now for one named job; and the paid starting plan was dropped when
// the free first look became the first step for everyone): AI setup at
// $1,500 for the first job, fixed, and each further job from $1,500;
// one monthly plan, "Keep it running", at $250; a website from $3,000; a
// Shopify store from $3,500; the validation sprint from $4,500. Nonprofits
// pay half on every line (NONPROFIT below). The AI setup is promised in four
// to six weeks, not two.
//
// The fixed-scope AI offer (Charlie, 2026-10-01): a named, priced first
// project so a nervous owner can say yes to something specific. One source for
// every place it appears: the AI & Operations landing page, step 03 of how
// we work, and the assessment's closing step. The price shows only on AI & Operations,
// as a quiet detail (Charlie, 2026-10-01: a big number everywhere could scare
// off smaller businesses). Tool framing stays outcome-first: Claude
// by default, or the AI already inside the tools a business uses. No vendor
// partnership is implied.
export const SETUP_SPRINT = {
  name: "AI Setup Sprint",
  promise: "AI set up on your tools, with your first job running in four to six weeks.",
  price: "$1,500 for your first job",
  href: "/services/ai-operations#setup",
  scope: [
    { name: "Connected to what you use", line: "Email, calendar, documents, and your books (Google Workspace or Microsoft 365, QuickBooks), set up securely." },
    { name: "One named job, end to end", line: "The job we picked together in the first look, like invoice chasing, the inbox, or month-end, running for real." },
    { name: "Your team can run it", line: "We teach it, and leave a short written playbook." },
    { name: "30 days of check-ins", line: "We tune it once it is doing real work." },
    { name: "Each further job from $1,500", line: "Added when you are ready, at a fixed price." },
  ],
  terms: "Fixed price and scope, in writing, after a free first look.",
  tools: "We set it up on Claude by default, or on the AI already built into the tools you use.",
  after: "Everything we set up is yours. Want more added later? Each further job is from $1,500.",
};

// The AI operations path (Charlie, 2026-10-05): the steps on the AI &
// Operations landing page (/services/ai-operations; /ai-setup redirects).
// Four steps, each saying what the owner walks away with. The first look is
// free (FIRST_LOOK below); "Keep it running" is
// the one optional monthly plan (2027-01-02); the command center is a
// one-time custom build the client owns (Charlie, 2026-10-06; Helm is the
// example, not the product sold), with support optional.
export type PathStep = { id: string; n: string; name: string; price: string; line: string; gets: string[] };

// Nonprofits (Charlie, 2027-01-02): one plain statement, the same wherever
// it is said. The assistant's notes (api/_lib/askCore.ts) work the half
// prices out from the steps below, so they cannot drift.
export const NONPROFIT = "Nonprofits pay half.";

// The one monthly plan (2027-01-02), in place of website care at $75 and
// store growth at $300. Optional on every page it appears.
const KEEP_RUNNING = { name: "Keep it running, only if you want it", price: "$250 a month, month to month" };

// How every project starts (Charlie, 2027-01-02: "free first step for all and
// non-profits"): one name, one price, one promise, the same for businesses,
// nonprofits and founders. Each page adds its own three lines.
export const FIRST_LOOK = {
  id: "first-look",
  n: "01",
  name: "A first look",
  price: "Free",
  says: "A first look is free: about two hours looking at your situation or idea together, ending in a written proposal with a fixed scope and price.",
};
const firstLook = (line: string, gets: string[]): PathStep => ({ id: FIRST_LOOK.id, n: FIRST_LOOK.n, name: FIRST_LOOK.name, price: FIRST_LOOK.price, line, gets });

export const AI_PATH: PathStep[] = [
  firstLook("About two hours looking at how your week runs, ending in a written proposal with a fixed scope and price.", [
    "A map of where your hours go",
    "The few jobs worth handing over, ranked by time saved and effort",
    "A written proposal: the first job, what it would take, and the price",
  ]),
  {
    id: "setup",
    n: "02",
    name: SETUP_SPRINT.name,
    price: SETUP_SPRINT.price,
    line: SETUP_SPRINT.promise,
    gets: SETUP_SPRINT.scope.map(s => `${s.name}: ${s.line.charAt(0).toLowerCase()}${s.line.slice(1)}`),
  },
  {
    id: "keep-running",
    n: "03",
    ...KEEP_RUNNING,
    line: "A monthly check that each job still works, with fixes when your tools change.",
    gets: [
      "A monthly check that each job still does what it should",
      "Fixes when a tool or an account changes",
      "One small improvement a month",
      "Cancel any time",
    ],
  },
  {
    id: "command-center",
    n: "04",
    name: "Command Center",
    price: "Quoted after setup, yours to keep",
    line: "One screen for the business, built once and handed over: what ran, what is waiting on you, and what is next.",
    gets: [
      "A dashboard built for your business, connected to your email and tools",
      "Everything that ran on its own, and everything that needs your okay",
      "You own the code and the accounts, with hosting billed to you directly",
      "Optional support if you want new jobs added later",
    ],
  },
];

// Brand & Website and Ecommerce & Loyalty offers (Charlie, 2026-10-05, after
// a market check: freelance 5-page sites run $1.5-5k, Shopify setups with a
// freelancer or small studio $2-10k, care plans $50-150/mo). The first step is
// the free first look; ongoing help is optional.
export const BRAND_PATH: PathStep[] = [
  firstLook("About two hours on your current site and what you need, ending in a written proposal with a fixed scope and price.", ["An honest read on your current site", "What to keep, what to change, and what it would take", "A written proposal with a fixed price"]),
  {
    id: "site", n: "02", name: "A new website", price: "From $3,000",
    line: "A clear, fast site for your business, live in four to six weeks.",
    gets: ["A few well-built pages that say what you do and prove it", "Works on every screen, built so search engines can read it", "A site you can update yourself", "Most sites land between $3,000 and $6,000", "Bigger sites, or brand and site together, quoted in writing"],
  },
  {
    id: "care", n: "03", ...KEEP_RUNNING,
    line: "A monthly check on the site, with updates and small fixes handled for you.",
    gets: ["Changes handled for you, so the site stays current", "One small improvement a month", "Cancel any time", "Skip it entirely if you'd rather run it yourself"],
  },
];

export const COMMERCE_PATH: PathStep[] = [
  firstLook("About two hours on how you sell today, ending in a written proposal with a fixed scope and price.", ["A look at how you sell now: phone, DMs, or an existing store", "What to set up first for the most sales", "A written proposal with a fixed price"]),
  {
    id: "store", n: "02", name: "Your online store", price: "From $3,500",
    line: "A Shopify store taking orders and payments in four to six weeks.",
    gets: ["A store on a proven theme, with your products loaded", "Payments, shipping or pickup, and tax set up", "Taught to run it yourself", "Rewards and reorder reminders added from $750"],
  },
  {
    id: "growth", n: "03", ...KEEP_RUNNING,
    line: "A monthly check that orders, follow-up, and rewards still work.",
    gets: ["A monthly check on orders, follow-up, reviews, and rewards", "Fixes when Shopify or an app changes", "One small improvement a month", "Cancel any time"],
  },
];

// New Products offer (Charlie, 2026-10-05): prove the idea cheaply first;
// the build and the ongoing partnership are quoted once the idea has proof.
export const PRODUCT_PATH: PathStep[] = [
  firstLook("About two hours on your idea, ending in a written proposal with a fixed scope and price.", ["A conversation about the idea and who it is for", "A look at what already exists", "A written proposal: what to test first, and what it would cost"]),
  {
    id: "validate", n: "02", name: "Validation sprint", price: "From $4,500",
    line: "Test the idea with real people before you commit a real budget.",
    gets: ["A clickable prototype of the core idea", "Sessions with the people it is for", "A written go, change, or stop, with what the first version should be"],
  },
  {
    id: "build", n: "03", name: "Prototype to first release", price: "Quoted after validation",
    line: "The smallest version worth shipping, in real hands.",
    gets: ["Design and engineering from one senior team", "AI features where they genuinely help", "Launched, with the measures that matter set up from day one", "The code and accounts are yours"],
  },
  {
    id: "partner", n: "04", name: "Product partner", price: "Monthly, quoted",
    line: "A senior product lead in your corner after launch.",
    gets: ["What to build next, decided from real usage", "Ongoing design and engineering as needed", "Month to month"],
  },
];
