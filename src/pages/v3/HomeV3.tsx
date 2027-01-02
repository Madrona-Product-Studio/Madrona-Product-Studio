import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import LabMeta from "../lab/LabMeta";
import M2Nav from "../lab/M2Nav";
import SiteFooter from "../lab/SiteFooter";
import { Hero } from "./Hero";
import { AiWindow } from "./showcase/AiWindow";
import { StoreWindow } from "./showcase/StoreWindow";
import { TidewaterStory } from "./showcase/TidewaterStory";
import { IdeaWindow } from "./showcase/IdeaWindow";
import { AREAS } from "../../data/areas";
import { ctaClick, track } from "../../lib/analytics";
import "../lab/madrona-v2.css";
import "./v3.css";
import "./home-refactor.css";

// DRAFT, 2026-11-22 (Charlie). The story the page tells, in his words: it is
// an amazing time, these tools can do so much, so the job is focusing them on
// what matters most. That happens in four places, and the page is those four
// in order: a business that runs better (AI adoption), brands and websites,
// online stores and loyalty, and an idea taken to a first version. Each area
// shows the work: the twelve-ideas map and the week window, the brand and
// store examples, the five-step idea stage and our own products. Then a way
// to ask. Earlier shape, for the record: density pass 2026-09-09, the four
// areas carrying the proof 2026-09-29, the hero route 2026-09-30.

// The four areas, in the order Charlie tells it (2026-11-22): run the
// business better, brands and websites, online stores and loyalty, and an
// idea taken to a first version. Each stop lands on its section below.
// The four front doors (Charlie, 2026-11-28): AI integration, brand and
// website, ecommerce and customer loyalty, new products and tools. Each stop
// lands on its door below, and each door ends in its own call to action.
const STOPS = [
  { id: "business", name: "AI for the routine work", words: "AI tools that give your team time back" },
  { id: "brand", name: "A brand and website", words: "A site you are proud to send people to" },
  { id: "store", name: "An online store", words: "Take orders online and bring customers back" },
  { id: "idea", name: "A new app or product", words: "From an idea to a first version, fast" },
];

// The lead message (Charlie, 2027-01-02: "I love the thesis line!"), whole,
// under the unchanged headline: its first two sentences are the bold
// statement and the rest is the lede. The last sentence keeps the other three
// services in the hero.
const DEFINED = "Most businesses have tried AI. Few rely on it yet.";
const LEDE = "There are more things it could do than are worth doing, so we pick the few that matter with you, build the first one, and teach your team to run it and check it. We also build websites, online stores, and new products.";

// A door's call to action opens the note form with that door already chosen
// (`?topic=` is read by MadronaV2Connect; the names match its TOPICS).
const noteFor = (topic: string) => `/connect?topic=${encodeURIComponent(topic)}`;

// Door 01's three steps, and door 04's rail lines that pick an example (same order as
// (ORGS and IDEAS in ChoosingShowcase).
const AI_STEPS = [
  "Pick the few jobs worth handing over",
  "Set them up on the tools you already use",
  "They run every week. You approve what matters.",
];
const BRAND_STEPS = [
  "Try a few directions, and pick one together",
  "Build the kit: mark, colors, type, and voice",
  "Build the site on it, in weeks",
];
const STORE_STEPS = [
  "Products photographed and written to sell",
  "Checkout, shipping, pickup, and tax that work the first time",
  "The follow-up that turns first orders into regulars",
];
const IDEA_STEPS = [
  "Find out who it is for, and what already exists",
  "Build a first version, in weeks",
  "Put it in real hands, and learn",
];

// A window that animates once can be watched again (Charlie, 2026-11-28):
// Replay remounts it, which restarts its sequence from the top.
function Replayable({ door, children }: { door: string; children: (run: number) => ReactNode }) {
  const [run, setRun] = useState(0);
  return <div className="hw-replayable">
    {children(run)}
    <button type="button" className="hw-replay" onClick={() => { track("door_replay", { door }); setRun(r => r + 1); }}><span aria-hidden="true">↺</span> Replay</button>
  </div>;
}

type You = { lines: string[]; active: number; onChange: (index: number) => void };

// The end of every door: its own call to action (the note form, opened on this
// door), then the quieter way to read more. No prices on the home page
// (Charlie, 2026-11-28); they live on each service page.
// `to` sends the main button somewhere other than the contact form (2027-01-02:
// "Find your three worth doing" opens the free assessment, which is what it says).
function Door({ cta, more, topic, route, source, extra, to: dest }: { cta: string; more: string; topic: string; route: string; source: string; extra?: ReactNode; to?: string }) {
  const to = dest ?? noteFor(topic);
  return <div className="hw-door">
    <Link className="v3-btn v3-btn-primary hw-door-cta" to={to} onClick={ctaClick(cta, to, source)}>{cta}</Link>
    <Link className="v3-practice-link" to={route} onClick={ctaClick(more, route, source)}>{more} <span aria-hidden="true">→</span></Link>
    {extra}
  </div>;
}

function Spread({ id, n, kicker, headline, body, you, makes, makesLabel = "What we make", links, show, flip = false, light = false }: { id: string; n?: string; kicker: string; headline: string; body: string; you?: You; makes?: string[]; makesLabel?: string; links?: ReactNode; show: ReactNode; flip?: boolean; light?: boolean }) {
  return <section id={`area-${id}`} className={`v3-section ar-area ${flip ? "ar-area-flip" : ""} ${light ? "v3-band-light" : ""}`} aria-labelledby={`area-${id}-h`}>
    <div className="v3-shell"><div className="ar-spread">
      <div className="ar-rail">
        <p className="v3-kicker ar-kicker">{n && <span>{n}</span>}{kicker}</p>
        <h2 id={`area-${id}-h`}>{headline}</h2>
        <p className="ar-does">{body}</p>
        {you && <div className="ar-built"><p className="ar-built-label">Sounds like you?</p><ul className="ch-you">{you.lines.map((line, index) => <li key={line}><button type="button" aria-pressed={index === you.active} onClick={() => you.onChange(index)}>{line}</button></li>)}</ul></div>}
        {makes && makes.length > 0 && <div className="ar-built"><p className="ar-built-label">{makesLabel}</p><ul>{makes.map(m => <li key={m}><span>{m}</span></li>)}</ul></div>}
        {links}
      </div>
      <div className="ar-showcase">{show}</div>
    </div></div>
  </section>;
}

export default function HomeV3() {
  const [ai, brand, store] = AREAS;
  return <div className="m2 v3">
    <LabMeta title="Madrona Product Studio · PNW, USA" />
    <M2Nav />
    <main id="main">
    <Hero
      headline={<>So much is possible now with AI. <span>Let’s get your best work moving.</span></>}
      defined={DEFINED}
      lede={LEDE}
      stops={STOPS}
      routeLabel="Where we help"
    />
    {/* Who we are (Charlie, 2026-12-29): one statement, right before what we
        do. Who the studio is, where, who it is for, and how the team works.
        No photo, no chips; the About page carries the detail. The logo frond
        sits beside it and the audiences carry the one accent colour. */}
    <section id="people" className="v3-section v3-shell hw-stmt" aria-labelledby="people-h">
      <div className="hw-stmt-copy">
        <p className="v3-kicker" id="people-h">Who we are</p>
        <p className="hw-stmt-text">Madrona is a small, senior product studio in the Pacific Northwest, working with <b>owner-run businesses, nonprofits, and founders.</b> <span>Charlie Koch leads every project as principal, and brings in senior designers, engineers, and researchers when the work needs them.</span></p>
        <Link className="hw-who-link" to="/about" onClick={ctaClick("More about the studio", "/about", "home-people")}>More about the studio <span aria-hidden="true">→</span></Link>
      </div>
      <img className="hw-stmt-frond" src="/brand/madrona-frond-only.svg" alt="" aria-hidden="true" />
    </section>
    <div className="ar-areas">
      {/* Door 01 · AI integration, the whole story in one section (Charlie,
          2026-11-28): short on people, pick the few jobs worth handing over,
          then they run every week and a person approves what matters. The
          window is the same story: the sort, then the week it produces. */}
      <Spread id="business" n="01" kicker="AI for the routine work"
        headline="Short on people? Give your team some of their week back."
        body="We look at your week with you and pick the few jobs AI should take on. We set them up on the tools you already use and show your team how to run them. A person still approves anything that matters."
        makes={AI_STEPS} makesLabel="How it goes"
        links={<Door cta="Find your three worth doing" more="How the AI work goes" topic="AI for the routine work" route={ai.route} source="home-business" to="/ai-opportunities" />}
        show={<Replayable door="ai">{run => <AiWindow key={run} />}</Replayable>} />

      {/* Door 02 · Brand and website, as one story (Charlie, 2026-11-28):
          land the brand, then build the site on it. */}
      <Spread id="brand" n="02" kicker="A brand and website" light flip
        headline="A brand that is yours, and a website built on it."
        body="We start with who you are and who you are for, try a few directions, and pick one together. Then we build the site on it, so every page looks and sounds like you. Weeks, not a season."
        makes={BRAND_STEPS} makesLabel="How it goes"
        links={<Door cta="Send us your site, get a first read" more="How a new site comes together" topic="A brand and website" route={brand.route} source="home-brand" />}
        show={<Replayable door="brand">{run => <TidewaterStory key={run} />}</Replayable>} />

      {/* Door 03 · Ecommerce and customer loyalty (Charlie, 2026-11-28): the
          store, then the lifecycle follow-up that brings people back. */}
      <Spread id="store" n="03" kicker="An online store"
        headline="Anyone can open a store. We build one that brings people back."
        body="A website builder gets you a storefront in an afternoon. What makes it pay is everything around it: products shown and written to sell, checkout and pickup that just work, and the follow-up that turns a first order into a regular. We set all of it up, then teach you to run it."
        makes={STORE_STEPS} makesLabel="What a template leaves to you"
        links={<Door cta="Tell us what you sell" more="How a store gets built" topic="An online store" route={store.route} source="home-store" />}
        show={<Replayable door="store">{run => <StoreWindow key={run} />}</Replayable>} />

      {/* Door 04 · New products and tools (Charlie, 2026-11-28): plain steps,
          and the studio's own projects as the proof, in place of the
          five-step tabs and the separate "Our own products" section. */}
      <Spread id="idea" n="04" kicker="A new app or product" light flip
        headline="Have an idea? Let’s get it into people’s hands."
        body="For founders, and anyone with an idea worth building. We work out who it is for and what already exists, build a first version in weeks, and put it in front of real people. Then we learn and keep going."
        makes={IDEA_STEPS} makesLabel="How it goes"
        links={<Door cta="Tell us the idea" more="How an idea gets built" topic="A new app or product" route="/services/new-products" source="home-idea" />}
        show={<Replayable door="idea">{run => <IdeaWindow key={run} />}</Replayable>} />
    </div>
    </main>
    <SiteFooter />
  </div>;
}
