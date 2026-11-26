// The homepage hero. Copy left (round-2 option H2's headline and lede,
// 2026-09-29); on the right, the four areas as a route run down the page
// (Charlie, 2026-09-30), drawn into the chart of the bay. The "this week" window
// that sat here moved down to area 01 (showcase/WeekShowcase.tsx), and the
// horizontal bridge strip under the hero retired into this column.
import { Link } from "react-router-dom";
import { ctaClick } from "../../lib/analytics";
import { HeroChart } from "./HeroChart";
import type { ReactNode } from "react";
import { HeroRoute, type RouteStop } from "./HeroRoute";

export type HeroCopy = { kicker?: string; headline?: ReactNode; lede?: string; stops?: RouteStop[]; routeLabel?: string; seeHref?: string; seeLabel?: string };

export function Hero({ kicker = "A Pacific Northwest studio", headline, lede, stops, routeLabel, seeHref = "#area-ai-operations", seeLabel = "See the work" }: HeroCopy = {}) {
  return <section className="v3-current-hero v3-hero-plain hw-hero">
    <div className="v3-shell v3-current-main">
      <div className="v3-home-copy v3-experiment-copy hw-copy">
        <p className="v3-kicker">{kicker}</p>
        <h1>{headline ?? <>Great digital work, <span>with AI built in.</span></>}</h1>
        <p className="v3-lede">{lede ?? "We design websites and brands, build new products, and put AI to work inside your business: in your inbox, your paperwork, and your customer follow-up, with a person checking what matters."}</p>
        <div className="v3-actions">
          <Link className="v3-btn v3-btn-primary" to="/connect" onClick={ctaClick("Get in touch", "/connect", "home-hero")}>Get in touch</Link>
          <a className="v3-hero-text-link" href={seeHref} onClick={ctaClick(seeLabel, seeHref, "home-hero")}>{seeLabel} <span aria-hidden="true">→</span></a>
        </div>
      </div>
      <div className="v3-current-images" aria-hidden="true"><HeroChart /></div>
      <div className="v3-hero-route-wrap"><HeroRoute stops={stops} label={routeLabel} /></div>
    </div>
  </section>;
}
