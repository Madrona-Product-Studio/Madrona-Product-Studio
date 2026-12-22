import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import LabMeta from "../lab/LabMeta";
import M2Nav from "../lab/M2Nav";
import SiteFooter from "../lab/SiteFooter";
import Reveal from "./Reveal";
import { HowWeUseAi } from "./HowWeUseAi";
import { PrincipalStrip } from "./PrincipalStrip";
import { NONPROFIT_OVERRIDES } from "../../data/aiCommitments";
import { ctaClick, outboundClick, track } from "../../lib/analytics";
import { CONTACT_EMAIL, CONTACT_PATH } from "../../data/contact";
import "../lab/madrona-v2.css";
import "./v3.css";
import "./home-refactor.css";

// For nonprofits, /nonprofits (site audit, 2026-12-21, step 6). The one
// audience the positioning adds gets one page: what a nonprofit gets, what it
// costs (a reduced rate, never a number) with how the nonprofit work is paid
// for as a note beneath it, the grant-budget offer, and the ground rules. Built from the area
// landing page's dark hero and closing band and the site's two-column spread.
// PREVIEW ONLY until Charlie says it can go live.
//
// Two slots are left out on purpose, not forgotten:
//   - The "twelve ideas for a small nonprofit" example (the unused one in
//     showcase/ChoosingShowcase.tsx). Held: it must not read as any real
//     organization. It goes between the hero and "What you get" if released.
//   - One short story from a real nonprofit engagement. Nothing goes there
//     until a partner agrees to be named.
// Also left out until Charlie confirms them: the recorded training session,
// the 90-day check-in at no charge, the 30 and 90 day checks, and any
// quarterly hours at no charge.

const GET: [string, string][] = [
  ["The plan", "A one-page plan: the job, and what changes."],
  ["The tool", "A working tool in the accounts your organization already owns."],
  ["The guide", "A short written guide in plain words."],
  ["The measure", "One measure you can count by hand, like hours a week returned to staff."],
];

// The vendors' own nonprofit programs (checked 2026-12-21).
const PROGRAMS = {
  Google: "https://www.google.com/nonprofits/",
  Microsoft: "https://www.microsoft.com/en-us/nonprofits/",
  Anthropic: "https://claude.com/solutions/nonprofits",
} as const;

function Program({ name }: { name: keyof typeof PROGRAMS }) {
  const href = PROGRAMS[name];
  return <a href={href} target="_blank" rel="noopener noreferrer" onClick={outboundClick(href, "nonprofits-cost")}>{name}</a>;
}

// The note form, opened on the nonprofit topic (MadronaV2Connect reads ?topic=).
function NoteButton({ source }: { source: string }) {
  const to = `${CONTACT_PATH}?topic=${encodeURIComponent("Nonprofit rates")}&from=${source}`;
  return <Link className="v3-btn v3-btn-light ais-book" to={to} onClick={ctaClick("Tell us about your organization", to, source)}>Tell us about your organization</Link>;
}

function EmailLink({ source }: { source: string }) {
  return <a className="ais-email" href={`mailto:${CONTACT_EMAIL}`} onClick={() => track("email_click", { source })}>or email {CONTACT_EMAIL}</a>;
}

// One labeled two-column spread: the rail says what the section is, the body
// says it. Every other band is the lighter paper ground.
function Row({ id, kicker, heading, light = false, children }: { id: string; kicker: string; heading: string; light?: boolean; children: ReactNode }) {
  return <Reveal as="section" id={id} className={`v3-section np-row ${light ? "v3-band-light" : ""}`} aria-labelledby={`${id}-h`}>
    <div className="v3-shell v3-depth">
      <div className="v3-depth-rail">
        <p className="v3-kicker">{kicker}</p>
        <h2 id={`${id}-h`}>{heading}</h2>
      </div>
      <div className="np-body">{children}</div>
    </div>
  </Reveal>;
}

export default function NonprofitsPage() {
  return <div className="m2 v3 np">
    <LabMeta title="AI help for nonprofits · reduced rates · Madrona Product Studio" />
    <M2Nav active="nonprofits" />
    <main id="main">

    <section className="ais-hero np-hero">
      <div className="v3-shell">
        <p className="ais-kicker">For nonprofits</p>
        <h1>More need than staff? <span>Let’s get your team some time back.</span></h1>
        <p className="ais-lede">We help nonprofits and community organizations use AI carefully: on the paperwork, the repeated questions and the weekly retyping. Never on the decisions that belong to people. At a reduced rate.</p>
        <div className="ais-actions">
          <NoteButton source="nonprofits-hero" />
          <EmailLink source="nonprofits-hero" />
        </div>
        <ul className="ais-trust"><li>Free to ask</li><li>Fixed price, in writing</li><li>Yours to keep, no lock-in</li></ul>
      </div>
    </section>

    <Row id="what-you-get" kicker="What you get" heading="One job at a time, finished.">
      <ul className="v3-depth-list np-list">{GET.map(([label, line]) => <li key={label}><strong>{label}</strong><p>{line}</p></li>)}</ul>
    </Row>

    {/* What it costs, with how it is paid for as a note beneath it (anchor
        #paid-for) and the person who does the work. */}
    <Row id="cost" kicker="What it costs" heading="A reduced rate, and discounts on the tools." light>
      <p>The first conversation is free. Scope and price come in writing before anything starts.</p>
      <p><Program name="Google" />, <Program name="Microsoft" /> and <Program name="Anthropic" /> each run a nonprofit program that lowers the cost of their tools, and Google and Microsoft include some at no cost. We help you claim those before you spend anything.</p>
      <div className="np-note" id="paid-for">
        <p className="hw-people-label">How this is paid for</p>
        <h3 id="paid-for-h">Business work pays for the lower rate.</h3>
        <p>Businesses pay our standard rate. Nonprofits pay a reduced rate. The first is what makes the second possible.</p>
        <p>Madrona is a business. We do not take donations or apply for grants ourselves. Charlie does the work either way.</p>
        <PrincipalStrip />
      </div>
    </Row>

    <Row id="grant" kicker="Writing a grant, or next year’s budget?" heading="We can be a line in it.">
      <p>Tell us what you are applying for. We will write a one-page scope with fixed hours, a fixed price and one measure you can check, sized to drop into a capacity-building or technology request.</p>
    </Row>

    <HowWeUseAi overrides={NONPROFIT_OVERRIDES} />

    <section className="ais-final">
      <div className="v3-shell ais-final-inner">
        <h2>Tell us what eats your team’s week.</h2>
        <p>A sentence or two is plenty. A person replies within two business days.</p>
        <div className="ais-final-actions"><NoteButton source="nonprofits-final" /><EmailLink source="nonprofits-final" /></div>
      </div>
    </section>

    </main>
    <SiteFooter cta={false} />
  </div>;
}
