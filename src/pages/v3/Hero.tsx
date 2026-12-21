// The homepage hero. Copy left (round-2 option H2's headline and lede,
// 2026-09-29); on the right, the four areas as a route run down the page
// (Charlie, 2026-09-30), drawn into the chart of the bay. The "this week" window
// that sat here moved down to area 01 (showcase/WeekShowcase.tsx), and the
// horizontal bridge strip under the hero retired into this column.
import { Link } from "react-router-dom";
import { ctaClick, track } from "../../lib/analytics";
import { openAsk } from "../../lib/ask";
import { HeroChart } from "./HeroChart";
import type { ReactNode } from "react";
import { HeroRoute, type RouteStop } from "./HeroRoute";

// The door (2026-11-28, Charlie): every button that opens the note form says
// "Tell us about your project"; the second action asks a question (the Ask panel,
// with its starter questions). `defined` is the plain line that says
// what the studio is, set as the lede's first sentence.
const EMAIL = "hello@madronaproduct.com";

export type HeroCopy = { kicker?: string; headline?: ReactNode; defined?: string; lede?: string; stops?: RouteStop[]; routeLabel?: string; seeHref?: string; seeLabel?: string };

export function Hero({ kicker, headline, defined, lede, stops, routeLabel, seeHref, seeLabel = "See the work" }: HeroCopy = {}) {
  return <section className="v3-current-hero v3-hero-plain hw-hero">
    <div className="v3-shell v3-current-main">
      <div className="v3-home-copy v3-experiment-copy hw-copy">
        {kicker && <p className="v3-kicker">{kicker}</p>}
        <h1>{headline ?? <>Great digital work, <span>with AI built in.</span></>}</h1>
        <p className="v3-lede">{defined && <><strong className="hw-defined">{defined}</strong>{" "}</>}{lede ?? "We design websites and brands, build new products, and put AI to work inside your business: in your inbox, your paperwork, and your customer follow-up, with a person checking what matters."}</p>
        <div className="v3-actions">
          <Link className="v3-btn v3-btn-primary" to="/connect" onClick={ctaClick("Tell us about your project", "/connect", "home-hero")}>Tell us about your project</Link>
          {seeHref
            ? <a className="v3-hero-text-link" href={seeHref} onClick={ctaClick(seeLabel, seeHref, "home-hero")}>{seeLabel} <span aria-hidden="true">→</span></a>
            : <button type="button" className="v3-hero-text-link hw-ask-link" onClick={() => { track("ask_open", { source: "home-hero" }); openAsk(); }}>Ask a question <span aria-hidden="true">→</span></button>}
        </div>
        <p className="hw-terms">No cost to talk. We reply within two business days. Reduced rates for nonprofits. <a href={`mailto:${EMAIL}`} onClick={() => track("email_click", { source: "home-hero" })}>Or email {EMAIL}</a></p>
      </div>
      <div className="v3-current-images" aria-hidden="true"><HeroChart /></div>
      <div className="v3-hero-route-wrap"><HeroRoute stops={stops} label={routeLabel} /></div>
    </div>
  </section>;
}
