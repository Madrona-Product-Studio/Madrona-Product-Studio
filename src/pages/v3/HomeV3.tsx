import { type ReactNode } from "react";
import { Link } from "react-router-dom";
import LabMeta from "../lab/LabMeta";
import M2Nav from "../lab/M2Nav";
import SiteFooter from "../lab/SiteFooter";
import { Hero } from "./Hero";
import { AiWindow } from "./showcase/AiWindow";
import { LoyaltyStory } from "./showcase/DoorStories";
import { TidewaterStory } from "./showcase/TidewaterStory";
import { ProductsShowcase } from "./showcase/ProductsShowcase";
import { AREAS } from "../../data/areas";
import { studioProfile } from "../../data/studioProfile";
import { imgProps } from "../../lib/responsiveImage";
import { openAsk } from "../../lib/ask";
import { ctaClick } from "../../lib/analytics";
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
  { id: "business", name: "AI integration", words: "A team that gets more done" },
  { id: "brand", name: "Brand & website", words: "Beautiful, and built in weeks" },
  { id: "store", name: "Ecommerce & loyalty", words: "Selling online, and bringing people back" },
  { id: "idea", name: "New products & tools", words: "From an idea to a first version, fast" },
];

const LEDE = "AI has changed how much a small team can get done, so the job now is focus: pointing these tools at what matters most.";

// A door's call to action opens the note form with that door already chosen
// (`?topic=` is read by MadronaV2Connect; the names match its TOPICS).
const noteFor = (topic: string) => `/connect?topic=${encodeURIComponent(topic)}`;

// Who you work with (Charlie, 2026-11-28): the cxo.dev-style strip. Charlie
// leads every engagement and pulls in the right people when the work needs
// them, the same promise the About page makes. The credential line is the one
// published on /charlie.
const PEOPLE_LINE = "Leads every project. Product leader at Microsoft, REI, and Healthline; builds and runs Helm and Lila Trips.";
// Who the studio works for, said once, as chips (Charlie, 2026-11-28).
const AUDIENCES = ["Owner-run businesses", "Nonprofits", "Founders with an idea"];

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
  "Build the store on a proven platform",
  "Write the follow-up once, from welcome to win-back",
  "Watch who comes back, and tune it",
];
const IDEA_STEPS = [
  "Find out who it is for, and what already exists",
  "Build a first version, in weeks",
  "Put it in real hands, and learn",
];

const QUESTIONS = [
  "Where could AI help a small service business?",
  "I have an idea for an app. What should I build first?",
  "What should I not use AI for?",
];

type You = { lines: string[]; active: number; onChange: (index: number) => void };

// The end of every door: its own call to action (the note form, opened on this
// door), then the quieter way to read more. No prices on the home page
// (Charlie, 2026-11-28); they live on each service page.
function Door({ cta, more, topic, route, source, extra }: { cta: string; more: string; topic: string; route: string; source: string; extra?: ReactNode }) {
  const to = noteFor(topic);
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
      headline={<>So much is possible now. <span>Let’s get to work on what matters.</span></>}
      defined="We design and build websites, online stores, new products, and AI tools."
      lede={LEDE}
      stops={STOPS}
      routeLabel="Where we help"
      seeHref="#area-business"
      seeLabel="See the work"
    />
    {/* Who you work with (Charlie, 2026-11-28): one strip, after the hero.
        Charlie leads; the right people come in when the work needs them.
        The three audiences, said once, sit on its bottom line. */}
    <section id="people" className="v3-section v3-shell v3-depth hw-who hw-people" aria-labelledby="people-h">
      <div className="v3-depth-rail">
        <p className="v3-kicker">Who you work with</p>
        <h2 id="people-h">A senior lead, and the right people when the work needs them.</h2>
      </div>
      <div className="hw-people-body">
        <div className="hw-people-me">
          <img {...imgProps(studioProfile.intro.portraitSrc, "80px")} alt="Charlie Koch" loading="lazy" decoding="async" />
          <div>
            <strong>Charlie Koch</strong>
            <p>{PEOPLE_LINE}</p>
            <Link className="hw-who-link" to="/about" onClick={ctaClick("More about us", "/about", "home-people")}>More about us <span aria-hidden="true">→</span></Link>
          </div>
        </div>
        <div className="hw-people-group">
          <p className="hw-people-label">Who we bring in, when a project needs them</p>
          <ul className="hw-chips">{studioProfile.specialists.map(sp => <li key={sp.id}>{sp.title}</li>)}</ul>
        </div>
        <div className="hw-people-group">
          <p className="hw-people-label">Who we work with</p>
          <ul className="hw-chips hw-chips-for">{AUDIENCES.map(a => <li key={a}>{a}</li>)}</ul>
          <p className="hw-people-note">Nonprofits get a discounted rate. <Link to={noteFor("Not sure yet")} onClick={ctaClick("Ask about nonprofit pricing", "/connect", "home-people")}>Ask about nonprofit pricing <span aria-hidden="true">→</span></Link></p>
        </div>
      </div>
    </section>
    <div className="ar-areas">
      {/* Door 01 · AI integration, the whole story in one section (Charlie,
          2026-11-28): short on people, pick the few jobs worth handing over,
          then they run every week and a person approves what matters. The
          window is the same story: the sort, then the week it produces. */}
      <Spread id="business" n="01" kicker="AI integration"
        headline="Short on people? Make the team you have get more done."
        body="We look at your week with you and pick the few jobs AI should take on. We set them up on the tools you already use and show your team how to run them. A person still approves anything that matters."
        makes={AI_STEPS} makesLabel="How it goes"
        links={<Door cta="Find your three worth doing" more="How the AI work goes" topic="AI & Operations" route={ai.route} source="home-business" />}
        show={<AiWindow />} />

      {/* Door 02 · Brand and website, as one story (Charlie, 2026-11-28):
          land the brand, then build the site on it. */}
      <Spread id="brand" n="02" kicker="Brand & website" light
        headline="A brand that is yours, and a website built on it."
        body="We start with who you are and who you are for, try a few directions, and pick one together. Then we build the site on it, so every page looks and sounds like you. Weeks, not a season."
        makes={BRAND_STEPS} makesLabel="How it goes"
        links={<Door cta="Send us your site, get a first read" more="How a new site comes together" topic="Brand & Website" route={brand.route} source="home-brand" />}
        show={<TidewaterStory />} />

      {/* Door 03 · Ecommerce and customer loyalty (Charlie, 2026-11-28): the
          store, then the lifecycle follow-up that brings people back. */}
      <Spread id="store" n="03" kicker="Ecommerce & loyalty" flip
        headline="Sell online, and turn first orders into regulars."
        body="We build the store, then the follow-up that brings people back: a welcome, a review ask, a reminder when they are running low, a membership for the regulars, and a note when someone drifts away. Once it is set up, it runs on its own."
        makes={STORE_STEPS} makesLabel="How it goes"
        links={<Door cta="Tell us what you sell" more="How a store gets built" topic="Ecommerce & Loyalty" route={store.route} source="home-store" />}
        show={<LoyaltyStory />} />

      {/* Door 04 · New products and tools (Charlie, 2026-11-28): plain steps,
          and the studio's own projects as the proof, in place of the
          five-step tabs and the separate "Our own products" section. */}
      <Spread id="idea" n="04" kicker="New products & tools" light
        headline="Have an idea? Let’s get it into people’s hands."
        body="For founders, and anyone with an idea worth building. We work out who it is for and what already exists, build a first version in weeks, and put it in front of real people. Then we learn and keep going."
        makes={IDEA_STEPS} makesLabel="How it goes"
        links={<Door cta="Tell us the idea" more="How an idea gets built" topic="New Products" route="/services/new-products" source="home-idea" />}
        show={<div className="ai-story">
          <p className="ai-story-step">What we’re working on</p>
          <ProductsShowcase />
          <Link className="v3-practice-link hw-more-projects" to="/apps" onClick={ctaClick("See all our studio projects", "/apps", "home-idea")}>See all our studio projects <span aria-hidden="true">→</span></Link>
        </div>} />
    </div>
    {/* The second door, for the unsure (playbook C5): one quiet band before
        the close, not a full section. */}
    <section id="area-ask" className="hw-ask" aria-labelledby="ask-h">
      <div className="v3-shell hw-ask-row">
        <div className="hw-ask-copy">
          <p className="v3-kicker">Not sure where to start?</p>
          <h2 id="ask-h">Ask a question, get a straight answer.</h2>
        </div>
        <ul className="hw-ask-qs">
          {QUESTIONS.map(q => <li key={q}><button type="button" onClick={() => openAsk(q)}>{q}</button></li>)}
          <li><button type="button" onClick={() => openAsk()}>Ask your own <b className="v3-beta">Beta</b></button></li>
        </ul>
      </div>
    </section>
    </main>
    <SiteFooter />
  </div>;
}
