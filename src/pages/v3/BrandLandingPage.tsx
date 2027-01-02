import { BRAND_PATH, FIRST_LOOK } from "../../data/offer";
import { SitesHero, SitesWeBuild } from "./showcase/SitesWeBuild";
import LandingPage, { type LandingConfig } from "./LandingPage";

// Brand & Website as a landing page (Charlie, 2026-10-05). Offer and prices
// in data/offer.ts (BRAND_PATH): a free first look, a simple site from $3,000 in
// four to six weeks, and the monthly plan only if wanted. 2026-10-12 (Charlie): the page
// shows the kinds of sites we build (sell direct, book the work, explain
// something new) rather than leading with "our demonstration business"; the
// example builds are labeled quietly.
const CONFIG: LandingConfig = {
  slug: "brand-website",
  title: "Brand & Website · Madrona Product Studio",
  kicker: "A brand and website",
  headline: <>A website you’re proud to send people to, <span>live in four to six weeks.</span></>,
  lede: "We design and build a clear, fast site that says what you do and proves it, and you can update it yourself. Nothing is monthly unless you want it.",
  worksWith: ["Shopify", "Squarespace", "Webflow", "Google Business Profile", "Square"],
  heroVisual: <SitesHero />,
  changes: {
    heading: "Your website, before and after.",
    colAfter: "After launch",
    rows: [
      { job: "First impressions", before: "A site that looks dated, and worse on a phone.", after: "A clean site that looks right on every screen." },
      { job: "Explaining what you do", before: "Customers call to ask what you offer.", after: "The site answers it in plain words, and asks once." },
      { job: "Keeping it current", before: "Waiting on someone to change a price.", after: "You change it yourself in minutes." },
      { job: "Being found", before: "Hard to find when people search.", after: "Built so search engines and maps can read it." },
    ],
  },
  path: {
    heading: "A fixed price, and no monthly fee unless you want one.",
    steps: BRAND_PATH,
    timing: { "first-look": "First", site: "Four to six weeks", care: "After launch" },
  },
  showcase: {
    kicker: "Sites we build",
    heading: "Built around what you sell.",
    node: <SitesWeBuild />,
  },
  faq: [
    { q: "What does “from $3,000” include?", a: "A few well-built pages, designed and written with you, working on every screen, and set up so search engines can read it. Most sites land between $3,000 and $6,000. If you need more pages, a store, or a new brand too, we quote it in writing before anything starts." },
    { q: "How does it start?", a: FIRST_LOOK.says },
    { q: "Can I update it myself?", a: "Yes. We build on a platform you can edit, show you how, and leave a short guide. The Keep it running plan is there if you would rather hand changes off." },
    { q: "Do I have to pay monthly?", a: "No. Your hosting or platform plan is paid directly to the provider. Our Keep it running plan is $250 a month, optional, and month to month." },
    { q: "Do you write the words?", a: "Yes, with you. Most sites need clearer words more than new design, so we start there." },
    { q: "What do I need to have ready?", a: "Your logo if you have one, a few photos, and a short note about what you do. We can help with photos and the rest." },
  ],
  final: { heading: "Let’s look at your site together.", line: "Send us your site. We reply within two business days with what is working, what to fix first, and what it would cost." },
};

export default function BrandLandingPage() {
  return <LandingPage c={CONFIG} />;
}
