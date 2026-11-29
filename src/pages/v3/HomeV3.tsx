import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import LabMeta from "../lab/LabMeta";
import M2Nav from "../lab/M2Nav";
import SiteFooter from "../lab/SiteFooter";
import { Hero } from "./Hero";
import { FirstVersion, OpportunityList } from "./showcase/ChoosingShowcase";
import { ProductsShowcase } from "./showcase/ProductsShowcase";
import { WeekShowcase } from "./showcase/WeekShowcase";
import { BrandShowcase, CommerceShowcase } from "./showcase/BrandShowcase";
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
const PEOPLE_LINE = "Product leader at Microsoft, REI, and Healthline. Builds and runs Helm and Lila Trips.";
const NETWORK_LINE = "Senior people we trust, brought in when a project needs them.";

// The rail lines that pick an example, in the same order as the window tabs
// (ORGS and IDEAS in ChoosingShowcase).
const BUSINESS_YOU = [
  "You run a service business, and the admin eats your evenings",
  "You lead a nonprofit with more need than staff",
  "You sell what you make, and answer the same questions all day",
];
const IDEA_YOU = [
  "You want an app for the business you already run",
  "You are a founder, building for a field you know",
  "You have an idea for your community, and no technical partner",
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

function Spread({ id, n, kicker, headline, body, you, makes, links, show, flip = false, light = false }: { id: string; n?: string; kicker: string; headline: string; body: string; you?: You; makes?: string[]; links?: ReactNode; show: ReactNode; flip?: boolean; light?: boolean }) {
  return <section id={`area-${id}`} className={`v3-section ar-area ${flip ? "ar-area-flip" : ""} ${light ? "v3-band-light" : ""}`} aria-labelledby={`area-${id}-h`}>
    <div className="v3-shell"><div className="ar-spread">
      <div className="ar-rail">
        <p className="v3-kicker ar-kicker">{n && <span>{n}</span>}{kicker}</p>
        <h2 id={`area-${id}-h`}>{headline}</h2>
        <p className="ar-does">{body}</p>
        {you && <div className="ar-built"><p className="ar-built-label">Sounds like you?</p><ul className="ch-you">{you.lines.map((line, index) => <li key={line}><button type="button" aria-pressed={index === you.active} onClick={() => you.onChange(index)}>{line}</button></li>)}</ul></div>}
        {makes && makes.length > 0 && <div className="ar-built"><p className="ar-built-label">What we make</p><ul>{makes.map(m => <li key={m}><span>{m}</span></li>)}</ul></div>}
        {links}
      </div>
      <div className="ar-showcase">{show}</div>
    </div></div>
  </section>;
}

export default function HomeV3() {
  const [org, setOrg] = useState(0);
  const [idea, setIdea] = useState(0);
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
    <section id="people" className="hw-people" aria-labelledby="people-h">
      <div className="v3-shell">
        <div className="hw-people-row">
          <div className="hw-people-cell hw-people-lead">
            <p className="v3-kicker" id="people-h">Who you work with</p>
            <Link className="hw-people-more" to="/about" onClick={ctaClick("More about us", "/about", "home-people")}>More about us <span aria-hidden="true">→</span></Link>
          </div>
          <div className="hw-people-cell hw-people-person">
            <img {...imgProps(studioProfile.intro.portraitSrc, "96px")} alt="Charlie Koch" loading="lazy" decoding="async" />
            <div><strong>Charlie Koch</strong><span>{PEOPLE_LINE}</span></div>
          </div>
          <div className="hw-people-cell hw-people-network">
            <div><strong>The right people, when the work needs them</strong><span>{NETWORK_LINE}</span>
              <ul className="hw-people-roles" aria-label="Who we bring in">{studioProfile.specialists.map(sp => <li key={sp.id}>{sp.title}</li>)}</ul></div>
          </div>
        </div>
        <p className="hw-people-for">For owner-run businesses, nonprofits (at a discounted rate), and founders with an idea worth building. <Link to={noteFor("Not sure yet")} onClick={ctaClick("Ask about nonprofit pricing", "/connect", "home-people")}>Ask about nonprofit pricing <span aria-hidden="true">→</span></Link></p>
      </div>
    </section>
    <div className="ar-areas">
      {/* Door 01 · AI integration. Opens with Charlie's understaffed framing
          (2026-11-24): hire more, or make the team you have more effective.
          Then choosing where it goes, and what it looks like running. */}
      <Spread id="business" n="01" kicker="AI integration"
        headline="Twelve things AI could do here. Three worth doing."
        body="Short on people? You can hire, or you can make the team you have more effective. We do the second. We go through the long list of what AI could do with you, cross most of it out, and say why. What is left is small enough to start on Monday."
        you={{ lines: BUSINESS_YOU, active: org, onChange: setOrg }}
        links={<Door cta="Find your three worth doing" more="How the AI work goes" topic="AI & Operations" route={ai.route} source="home-business"
          extra={<Link className="npr-all ar-extra" to="/ai-opportunities" onClick={ctaClick("Try the free assessment", "/ai-opportunities", "home-business")}>Or try the free two-minute assessment <b className="v3-beta">Beta</b> <span aria-hidden="true">→</span></Link>} />}
        show={<OpportunityList active={org} onChange={setOrg} />} />

      <Spread id="running" kicker="Once it is running" flip
        headline="The routine work runs. You approve what matters."
        body={ai.does}
        makes={ai.makes}
        show={<WeekShowcase />} />

      {/* Door 02 · Brand and website. */}
      <Spread id="brand" n="02" kicker="Brand & website" light
        headline={brand.headline}
        body="A brand and a site used to take a season. Now a senior lead, with the right designer or engineer brought in, can build them to a high bar in weeks, so the craft goes into the decisions and not the waiting."
        makes={brand.makes}
        links={<Door cta="Send us your site, get a first read" more="How a new site comes together" topic="Brand & Website" route={brand.route} source="home-brand" />}
        show={<BrandShowcase />} />

      {/* Door 03 · Ecommerce and customer loyalty. */}
      <Spread id="store" n="03" kicker="Ecommerce & loyalty" flip
        headline={store.headline}
        body="Standing up a store, and the memberships, rewards, and follow-up that bring people back, is far less work than it was. We set it up properly the first time and teach you to run it."
        makes={store.makes}
        links={<Door cta="Tell us what you sell" more="How a store gets built" topic="Ecommerce & Loyalty" route={store.route} source="home-store" />}
        show={<CommerceShowcase />} />

      {/* Door 04 · New products and tools: an idea to a first version, then
          our own as proof. */}
      <Spread id="idea" n="04" kicker="New products & tools" light
        headline="From a rough idea to a real product, in people’s hands."
        body="For founders, and anyone with an idea worth building. Getting to a first version in front of real users is so much faster now. We work out who it is for, what is already out there, and what it should become. Then we build it."
        you={{ lines: IDEA_YOU, active: idea, onChange: setIdea }}
        links={<Door cta="Tell us the idea" more="How an idea gets built" topic="New Products" route="/services/new-products" source="home-idea" />}
        show={<FirstVersion active={idea} onChange={setIdea} />} />

      <Spread id="built" kicker="Our own products" flip
        headline="We do this on our own products first."
        body="We build and run our own, so the advice comes from doing it: what to ship first, what to cut, and what people did once it was in their hands."
        links={<Link className="v3-practice-link" to="/apps" onClick={ctaClick("See all our products", "/apps", "home-built")}>See all our products <span aria-hidden="true">→</span></Link>}
        show={<ProductsShowcase without={["san-juan-boating-guide"]} />} />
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
