import { Link } from "react-router-dom";
import LabMeta from "../lab/LabMeta";
import M2Nav from "../lab/M2Nav";
import Reveal from "./Reveal";
import SiteFooter from "../lab/SiteFooter";
import { imgProps, SIZES } from "../../lib/responsiveImage";
import portrait from "../../../docs/madrona-v2-build-kit/site-assets/about-charlie-headshot.webp?w=360;520;780&format=webp&as=img";
import { ctaClick, track } from "../../lib/analytics";
import "../lab/madrona-v2.css";
import "./v3.css";
import "./charlie.css";

/* /charlie: Charlie's personal page. The page someone lands on after
   searching his name: who he is, where he is, what he does, how to reach him.
   First draft 2026-12-06 (charlie-hq/madrona/personal-page-2026-12-06-DRAFT.md).
   Still noindex in siteMeta until Charlie opens it to search. Numbers are the
   pitch kit's numbers of record (charlie-hq/job-search/pitch-kit.md). */

const BOOKING_URL = "https://cal.com/madrona";
const EMAIL = "hello@madronaproduct.com";

/* The four doors, as short rows that open the longer text. The business door
   leads: a person who searches his name and town is most likely a neighbor,
   a referral or a local owner. */
const DOORS = [
  {
    id: "business",
    row: "You run a business, and your website or systems have not caught up with what you sell.",
    heading: "Your digital offering should be as good as your product.",
    body: [
      "I run a studio called Madrona where I use the newest digital tools, mostly AI, to help businesses solve their oldest problems.",
      "The work I love most is with people whose product is better than their digital experience: great companies where the website, the systems, or the day-to-day operations haven't caught up to the quality of the thing they actually sell. I help close that gap.",
    ],
    cta: { label: "See how the studio works", to: "/services" },
  },
  {
    id: "domains",
    row: "You are building in travel, the outdoors or wellness.",
    heading: "I build for the parts of life people care most about.",
    body: [
      "Their health, the outdoors, how they travel. That's not positioning: I'm a hiker, skier, and boater in the Pacific Northwest, and I've built for those lives through every platform shift. Mobile at Microsoft, then eight years at REI through mobile, marketplaces, and a 22-million-member loyalty relaunch, then Healthline, where I shipped AI patient guidance at 90-million-visitor scale.",
      "Now I run a studio in the same three lanes, and I ship AI-native products weekly. Every shift, same domains. AI is the biggest shift yet, which is why I'm all in on it.",
    ],
    cta: { label: "See the apps", to: "/apps" },
  },
  {
    id: "mission",
    row: "Your work changes lives and your team is small.",
    heading: "Small teams change the world.",
    body: [
      "Mission-driven work that actually changes people's lives is the work I care most about. The hard, important problems are almost always understaffed, and the teams on them rarely get the senior product help they deserve.",
      "I believe a small team doing important work can absolutely change the world, and AI just made that more true. Leverage that used to take a floor of engineers now fits in a small room. If you're in social good, advocacy, public health, or anywhere the outcome is measured in lives made better, I want to hear from you.",
    ],
    cta: { label: "Tell me what you're working on", to: "/connect" },
  },
  {
    id: "product",
    row: "You are hiring a product leader.",
    heading: "Judgment, proven by shipping.",
    body: [
      "Leading consumer product at Microsoft, REI, and Healthline taught me judgment: what to build, what to kill, what good looks like. The last year gave me something most product leaders don't have. I ship.",
      "AI collapsed the distance between strategy and execution, and I rebuilt my toolkit around that. At my studio I take products from idea to live software in weeks. Lila Trips is live with real users and a working paywall. Helm, my flagship, is in beta.",
      "What I bring is the combination: scale experience from a portfolio serving 90M+ monthly visitors and a membership program relaunched for 22M+ members, plus the daily practice of building with AI.",
    ],
    cta: { label: "Let's talk", to: "/connect" },
  },
];

/* The short version: the facts and nothing else. */
const FACTS = [
  { label: "REI", text: "Eight years. Led mobile from $75M to more than $200M a year, and the relaunch of the co-op membership for 22M+ members." },
  { label: "Healthline", text: "Built its first AI patient guidance product, and grew its communities past 300,000 with 30-day retention up 20%." },
  { label: "Microsoft", text: "Before that, when mobile was new." },
  { label: "Now", text: "Since April 2026: Madrona Product Studio. Lila Trips is live. Helm is in beta." },
  { label: "Home", text: "Lives in Bellingham. Hiker, skier, boater." },
];

/* The first screen: in five seconds, who he is, where he is, what he does,
   and both ways to reach him. */
function CharlieHero() {
  return <header className="v3-section v3-shell ck-hero">
    <div className="ck-hero-copy">
      <p className="v3-kicker">Bellingham, Washington</p>
      <h1>Charlie Koch</h1>
      <p className="ck-statement">I build products and communities <span>people come back to.</span></p>
      <p className="v3-lede ck-lede">
        I run Madrona Product Studio, a small senior studio here in Bellingham. Before that I led
        consumer product at Microsoft, REI and Healthline. Now I help businesses figure out what to
        build, then I build it: websites, apps, and AI tools that take work off a small team.
      </p>
      <div className="ck-actions">
        <a className="v3-btn v3-btn-primary" href={BOOKING_URL} target="_blank" rel="noopener noreferrer" onClick={ctaClick("Book a conversation", BOOKING_URL, "charlie-hero")}>Book a conversation</a>
        <a className="ck-email" href={`mailto:${EMAIL}`} onClick={() => track("email_click", { source: "charlie-hero" })}>Email {EMAIL}</a>
      </div>
    </div>
    <div className="ck-hero-side">
      <figure className="ck-portrait">
        <img {...imgProps(portrait, SIZES.charliePortrait)} alt="Charlie Koch in a navy blazer against a wood wall" decoding="async" />
      </figure>
      <div className="ck-logos" aria-label="Experience includes Microsoft, REI and Healthline">
        <img src="/images/logos/microsoft-logo.svg" alt="Microsoft" />
        <img src="/images/logos/rei-logo.svg" alt="REI" />
        <img src="/images/logos/healthline-logo.svg" alt="Healthline" />
      </div>
    </div>
  </header>;
}

export default function CharliePage() {
  return <div className="m2 v3 ck">
    <LabMeta title="Charlie Koch · Bellingham, Washington · Madrona Product Studio" />
    <M2Nav />
    <main id="main">

    <CharlieHero />

    <section className="v3-section v3-shell ck-spread" id="why">
      <div className="ck-rail">
        <p className="v3-kicker">Why you might be here</p>
        <h2>Four reasons people get in touch.</h2>
        <p>Pick the one closest to yours. Each opens the longer answer.</p>
      </div>
      <div className="ck-rows">
        {DOORS.map((d, i) => (
          <details className="ck-row" id={d.id} key={d.id}>
            <summary>
              <span className="ck-row-n">0{i + 1}</span>
              <span className="ck-row-t">{d.row}</span>
              <span className="ck-row-mark" aria-hidden="true" />
            </summary>
            <div className="ck-row-body">
              <h3>{d.heading}</h3>
              {d.body.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
              <Link className="ck-door-cta" to={d.cta.to} onClick={ctaClick(d.cta.label, d.cta.to, `charlie-${d.id}`)}>{d.cta.label} →</Link>
            </div>
          </details>
        ))}
      </div>
    </section>

    <Reveal as="section" className="v3-section v3-shell ck-spread" id="short-version">
      <div className="ck-rail">
        <p className="v3-kicker">The short version</p>
        <h2>The facts, and nothing else.</h2>
      </div>
      <dl className="ck-facts">
        {FACTS.map((f) => (
          <div key={f.label}>
            <dt>{f.label}</dt>
            <dd>{f.text}</dd>
          </div>
        ))}
      </dl>
    </Reveal>

    <section className="v3-final-cta ck-reach" id="reach">
      <Reveal className="v3-shell ck-reach-grid">
        <div>
          <p className="v3-kicker">Get in touch</p>
          <h2>The easiest way to reach me</h2>
          <p>I answer within two business days.</p>
        </div>
        <ul className="ck-reach-ways">
          <li>
            <span>Pick a time</span>
            <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer" onClick={ctaClick("cal.com/madrona", BOOKING_URL, "charlie-reach")}>cal.com/madrona</a>
          </li>
          <li>
            <span>Or write</span>
            <a href={`mailto:${EMAIL}`} onClick={() => track("email_click", { source: "charlie-reach" })}>{EMAIL}</a>
          </li>
        </ul>
      </Reveal>
    </section>

    </main>

    <SiteFooter cta={false} />
  </div>;
}
