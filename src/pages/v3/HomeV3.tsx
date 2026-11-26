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
const STOPS = [
  { id: "business", name: "AI adoption", words: "A business that runs more effectively" },
  { id: "brand", name: "Brands & websites", words: "Beautiful, and built in weeks" },
  { id: "store", name: "Online stores & loyalty", words: "Selling online, and bringing people back" },
  { id: "idea", name: "New products", words: "From an idea to a first version, fast" },
];

const LEDE = "AI has changed how much a small team can get done. The job now is focus: pointing these tools at the things that matter most, for a business, a nonprofit, or an idea worth building. Here is where we do that.";

const WHO = [
  { name: "Businesses", line: "Owner-run companies that want to run better, look better, and sell more.", link: "See where AI fits", to: "#area-business" },
  { name: "Nonprofits", line: "Community organizations with more need than staff. We work with nonprofits at a discounted rate.", link: "Ask about nonprofit pricing", to: "/connect" },
  { name: "Founders", line: "People with an idea, from the first sketch to a first version in front of real users.", link: "See how an idea gets built", to: "#area-idea" },
];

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
    {/* Who it is for (Charlie, 2026-11-22): businesses, nonprofits, and
        founders, said once and simply, before the four areas. Nonprofits get
        a discounted rate; how it is structured is still open, so the line
        only says that it exists and to ask. */}
    <section id="who" className="v3-section v3-shell v3-depth hw-who" aria-labelledby="who-h">
      <div className="v3-depth-rail">
        <p className="v3-kicker">Who we work with</p>
        <h2 id="who-h">People doing work that matters.</h2>
      </div>
      <ul className="v3-depth-list">{WHO.map(w => <li key={w.name}>
        <strong>{w.name}</strong>
        <p>{w.line} {w.to.startsWith("#")
          ? <a className="hw-who-link" href={w.to} onClick={ctaClick(w.link, w.to, "home-who")}>{w.link} <span aria-hidden="true">→</span></a>
          : <Link className="hw-who-link" to={w.to} onClick={ctaClick(w.link, w.to, "home-who")}>{w.link} <span aria-hidden="true">→</span></Link>}</p>
      </li>)}</ul>
    </section>
    <div className="ar-areas">
      {/* 01 · AI adoption: choosing where it goes, then what it looks like running. */}
      <Spread id="business" n="01" kicker="AI adoption"
        headline="Twelve things AI could do here. Three worth doing."
        body="AI can make a business run more effectively, if it is pointed at the right work. We go through the long list with you, cross most of it out, and say why. What is left is small enough to start on Monday."
        you={{ lines: BUSINESS_YOU, active: org, onChange: setOrg }}
        links={<>
          <Link className="v3-practice-link" to={ai.route} onClick={ctaClick("See how it works and what it costs", ai.route, "home-business")}>See how it works and what it costs <span aria-hidden="true">→</span></Link>
          <Link className="npr-all ar-extra" to="/ai-opportunities" onClick={ctaClick("Try the free assessment", "/ai-opportunities", "home-business")}>Try the free two-minute assessment <b className="v3-beta">Beta</b> <span aria-hidden="true">→</span></Link>
        </>}
        show={<OpportunityList active={org} onChange={setOrg} />} />

      <Spread id="running" kicker="Once it is running" flip
        headline="The routine work runs. You approve what matters."
        body={ai.does}
        makes={ai.makes}
        show={<WeekShowcase />} />

      {/* 02 · Brands and websites. */}
      <Spread id="brand" n="02" kicker="Brands & websites" light
        headline={brand.headline}
        body="A brand and a site used to take a season. Now a small senior team can design and build them to a high bar in weeks, so the craft goes into the decisions and not the waiting."
        makes={brand.makes}
        links={<Link className="v3-practice-link" to={brand.route} onClick={ctaClick("See how it works and what it costs", brand.route, "home-brand")}>See how it works and what it costs <span aria-hidden="true">→</span></Link>}
        show={<BrandShowcase />} />

      {/* 03 · Online stores and loyalty. */}
      <Spread id="store" n="03" kicker="Online stores & loyalty" flip
        headline={store.headline}
        body="Standing up a store, and the memberships, rewards, and follow-up that bring people back, is far less work than it was. We set it up properly the first time and teach you to run it."
        makes={store.makes}
        links={<Link className="v3-practice-link" to={store.route} onClick={ctaClick("See how it works and what it costs", store.route, "home-store")}>See how it works and what it costs <span aria-hidden="true">→</span></Link>}
        show={<CommerceShowcase />} />

      {/* 04 · New products: an idea to a first version, then our own as proof. */}
      <Spread id="idea" n="04" kicker="New products" light
        headline="From a rough idea to a real product, in people’s hands."
        body="For founders, and anyone with an idea worth building. Getting to a first version in front of real users is so much faster now. We work out who it is for, what is already out there, and what it should become. Then we build it."
        you={{ lines: IDEA_YOU, active: idea, onChange: setIdea }}
        links={<Link className="v3-practice-link" to="/services/new-products" onClick={ctaClick("See how it works and what it costs", "/services/new-products", "home-idea")}>See how it works and what it costs <span aria-hidden="true">→</span></Link>}
        show={<FirstVersion active={idea} onChange={setIdea} />} />

      <Spread id="built" kicker="Our own products" flip
        headline="We do this on our own products first."
        body="We build and run our own, so the advice comes from doing it: what to ship first, what to cut, and what people did once it was in their hands."
        links={<Link className="v3-practice-link" to="/apps" onClick={ctaClick("See all our products", "/apps", "home-built")}>See all our products <span aria-hidden="true">→</span></Link>}
        show={<ProductsShowcase without={["san-juan-boating-guide"]} />} />

      <Spread id="ask" kicker="Not sure yet" light
        headline="Tell us what you do. Get a first read."
        body="Ask about your business or your idea and get a short, honest answer: where AI would help, and what to skip. It is an early version, so tell us when it gets something wrong."
        show={<ul className="hq-rows">
          {QUESTIONS.map(q => <li key={q}><button type="button" onClick={() => openAsk(q)}><span>{q}</span><i aria-hidden="true">→</i></button></li>)}
          <li><button type="button" onClick={() => openAsk()}><span>Ask your own question <b className="v3-beta">Beta</b></span><i aria-hidden="true">→</i></button></li>
        </ul>} />
    </div>
    </main>
    <SiteFooter />
  </div>;
}
