import { Link } from "react-router-dom";
import LabMeta from "./LabMeta";
import { imgProps, SIZES } from "../../lib/responsiveImage";
import M2Nav from "./M2Nav";
import SiteFooter from "./SiteFooter";
import { useReveal } from "./useReveal";
import { studioProfile } from "../../data/studioProfile";
import { ctaClick, track } from "../../lib/analytics";
import { DepthSection } from "../v3/DepthSection";
import { NONPROFIT } from "../../data/offer";
import "./madrona-v2.css";
import "../v3/v3.css";
import "../v3/home-refactor.css";

// About, simpler (Charlie, 2026-12-29): who we are, what we do and who we
// serve come first; then who you work with (Charlie as principal, and the
// kinds of senior people he brings in); then his background, From here, and
// the closing ask. One wide photo of place up top; one small photo of Charlie
// where the team is introduced. Retired (in git history): the hub-and-spoke
// team diagram and the two icon proof points.
const WHAT = ["AI for the routine work", "A brand and website", "An online store", "A new app or product"];
const SERVE = [
  { who: "Owner-run businesses", line: "Small teams with more to do than people to do it." },
  { who: "Nonprofits", line: NONPROFIT },
  { who: "Founders", line: "Anyone with an idea worth building." },
];
const CRED = "Former product leader at Microsoft, REI, and Healthline.";

export default function MadronaV2About() {
  useReveal();
  const { nameStory } = studioProfile;

  return (
    <div className="m2 m2-ab-page">
      <LabMeta title="About · Madrona Product Studio" />
      <M2Nav active="about" />
      <main id="main">

      {/* 1 · Who we are, what we do, who we serve */}
      <section className="ab5-hero v3-shell">
        <p className="m2-kicker">About</p>
        <h1>A small, senior product studio in the Pacific Northwest.</h1>
        <p className="ab5-lede">We design and build websites, online stores, new products, and AI tools for owner-run businesses, nonprofits, and founders.</p>
      </section>
      <figure className="ab5-photo v3-shell">
        <img {...imgProps(studioProfile.placeSrc, "(max-width: 1360px) 100vw, 1300px")} alt="A small wooded island on calm water, with sun rays breaking through the clouds" decoding="async" />
      </figure>
      <section className="ab5-three v3-shell" aria-label="The studio at a glance">
        <div><h2 className="m2-kicker">What we do</h2><ul>{WHAT.map(w => <li key={w}>{w}</li>)}</ul></div>
        <div><h2 className="m2-kicker">Who we serve</h2><ul>{SERVE.map(x => <li key={x.who}>{x.who}<span>{x.line}</span></li>)}</ul></div>
        <div><h2 className="m2-kicker">Where</h2><ul><li>Bellingham, Washington<span>Working with teams across the Pacific Northwest and beyond.</span></li></ul></div>
      </section>

      {/* 2 · Who you work with */}
      <section className="ab5-team v3-shell" aria-labelledby="ab5-team-h">
        <p className="m2-kicker">Who you work with</p>
        <h2 id="ab5-team-h">One principal, and the people the work calls for.</h2>
        <div className="ab5-lead">
          <img {...imgProps(studioProfile.intro.portraitSrc, "64px")} alt={studioProfile.intro.portraitAlt} loading="lazy" decoding="async" />
          <div><strong>Charlie Koch <em>Principal</em></strong><p>Leads every project, from the first conversation to delivery. {CRED}</p></div>
        </div>
        <p className="ab5-label">Senior specialists who join when the work needs them</p>
        <ul className="ab5-roles">{studioProfile.specialists.map((r, i) => <li key={r.id}><span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span><strong>{r.title.replace(" / ", " & ")}</strong><em>{r.tags}</em></li>)}</ul>
      </section>

      {/* 3 · Why us (moved from the homepage, 2026-09-30) */}
      <div className="v3 m2-ab-v3">
        <DepthSection />
      </div>

      {/* 4 · From here (local identity + the name, folded in) */}
      <section className="m2-ab4 m2-ab4-sec v3-shell">
        <div className="m2-ab4-rail">
          <p className="m2-kicker m2-who-kicker">From here</p>
          <h2>Neighbors first.</h2>
          <div className="m2-ab4-body">
            <p>Whatcom County is not a market we researched. It is home. Bellingham is where we live, where we work, and where a lot of our own products start.</p>
            <p>We serve the Pacific Northwest and beyond. Being from here just keeps us close to real people and real problems, which is where product judgment actually comes from.</p>
          </div>
        </div>
        <figure className="m2-ab4-place-media">
          <img {...imgProps(nameStory.imageSrc, SIZES.aboutPlace)} alt="A madrona tree with peeling orange bark on a bluff above the Salish Sea" loading="lazy" decoding="async" />
          <figcaption>Named for the madrona, the tree on the bluff with the peeling orange bark, leaning out over the Salish Sea. It is where the brand's one color comes from.</figcaption>
        </figure>
      </section>

      {/* 5 · The ask */}
      <div className="v3 m2-ab-v3">
        <section className="v3-final-cta"><div className="v3-shell">
          <p className="v3-kicker">Get started</p>
          <h2>Tell us what you’re working on.</h2>
          <p>No cost to talk. Tell us about your project and a person replies within two business days.</p>
          <div className="m2-ab-close-actions">
            <Link className="v3-btn v3-btn-light" to="/connect" onClick={ctaClick("Tell us about your project", "/connect", "about")}>Tell us about your project</Link>
            <a className="m2-ab-thesis-link" href="mailto:hello@madronaproduct.com" onClick={() => track("email_click", { source: "about" })}>or email hello@madronaproduct.com</a>
            <Link className="m2-ab-thesis-link" to="/thesis">Our thinking: the Madrona Product Thesis <span aria-hidden="true">→</span></Link>
          </div>
        </div></section>
      </div>

      </main>

      <SiteFooter cta={false} />
    </div>
  );
}
