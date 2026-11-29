// The window columns for doors 02 and 03 (Charlie, 2026-11-28): each tells
// its door's story in two steps, the same shape as door 01's AiStory.
//
//   BrandStory    landing the brand (three real directions from the Spring
//                 Line bake-off, the pick, the kit), then the site built on it.
//   LoyaltyStory  the store, then what brings a customer back over a year:
//                 welcome, review, reorder, membership, win-back.
//
// Honesty: Spring Line and Berry Good are example businesses the studio made
// up and built (labelled "Example build"). The three directions are real
// captures of the 10/7 bake-off pages; C is the one Charlie picked. The
// customer year is illustrative and says so.
import { imgProps } from "../../../lib/responsiveImage";
import { outboundClick } from "../../../lib/analytics";
import { BERRY_URL, SPRING_LINE_KIT_URL, SPRING_LINE_URL } from "../../../data/proof";
import dirA from "../../../../docs/madrona-v2-build-kit/product-proof/spring-line/spring-line-direction-a.png?w=320;480;720&format=webp&as=img";
import dirB from "../../../../docs/madrona-v2-build-kit/product-proof/spring-line/spring-line-direction-b.png?w=320;480;720&format=webp&as=img";
import dirC from "../../../../docs/madrona-v2-build-kit/product-proof/spring-line/spring-line-direction-c.png?w=320;480;720&format=webp&as=img";
import slMark from "../../../../docs/madrona-v2-build-kit/product-proof/spring-line/spring-line-mark.svg";
import slSiteImage from "../../../../docs/madrona-v2-build-kit/product-proof/spring-line/spring-line-site-home.webp?w=640;960;1280&format=webp&as=img";
import storefrontImage from "../../../../docs/madrona-v2-build-kit/product-proof/berry-good/tour-home.webp?w=640;960;1440&format=webp&as=img";
import "./door-stories.css";

const THUMB_SIZES = "(max-width: 600px) 30vw, 200px";
const WIDE_SIZES = "(max-width: 600px) 92vw, (max-width: 900px) 80vw, 640px";

const DIRECTIONS = [
  { id: "a", name: "Loft ledger", img: dirA },
  { id: "b", name: "Waterfront editorial", img: dirB },
  { id: "c", name: "Fabric and wire", img: dirC, picked: true },
];

// Spring Line's palette is its own canvas swatches (directions/DIRECTION.md in
// the spring-line repo). These are the client's colours, shown as data, not
// site tokens.
const SWATCHES = [
  { name: "Forest Green", hex: "#2d4a3b" },
  { name: "Captain Navy", hex: "#1f2b45" },
  { name: "Pacific Blue", hex: "#2b5b87" },
  { name: "Toast", hex: "#b3835a" },
  { name: "Burgundy", hex: "#6d2531" },
  { name: "Linen", hex: "#d4cab3" },
];

function Out({ href, label, source }: { href: string; label: string; source: string }) {
  return <a className="ds-out" href={href} target="_blank" rel="noreferrer" onClick={outboundClick(href, source)}>{label} <span aria-hidden="true">↗</span><span className="npr-sr"> (opens in a new tab)</span></a>;
}

export function BrandStory() {
  return <div className="ai-story">
    <p className="ai-story-step">First, the brand</p>
    <article className="v3-artifact ds-card" aria-label="Three brand directions for Spring Line, the one picked, and its kit">
      <div className="ds-head"><strong>Three directions, one pick</strong><span>Spring Line Rigging &amp; Canvas</span></div>
      <ul className="ds-dirs">
        {DIRECTIONS.map(d => <li key={d.id} className={d.picked ? "is-picked" : undefined}>
          <span className="ds-dir-frame"><img {...imgProps(d.img, THUMB_SIZES)} alt={`Direction ${d.id.toUpperCase()}, ${d.name}: the Spring Line home page in that style`} loading="lazy" decoding="async" /></span>
          <span className="ds-dir-name"><b>{d.id.toUpperCase()}</b> {d.name}{d.picked && <em>Picked</em>}</span>
        </li>)}
      </ul>
      <div className="ds-kit">
        <img className="ds-mark" src={slMark} alt="The Spring Line mark: a sail needle through a swatch of canvas" width={56} height={56} />
        <div className="ds-kit-body">
          <p className="ds-kit-line">The shop’s own canvas colors are the palette.</p>
          <ul className="ds-swatches" aria-label="Palette">{SWATCHES.map(s => <li key={s.name}><i style={{ background: s.hex }} aria-hidden="true" />{s.name}</li>)}</ul>
          <p className="ds-type"><span className="ds-type-a">Archivo</span> for what the shop says, <span className="ds-type-b">JetBrains Mono</span> for prices and dates</p>
        </div>
      </div>
      <div className="ds-foot"><span>Example build</span><Out href={SPRING_LINE_KIT_URL} label="See the brand kit" source="home-brand-kit" /></div>
    </article>
    <p className="ai-story-step">Then, the website built on it</p>
    <article className="v3-artifact ds-card ds-shot">
      <span className="ds-shot-frame"><img {...imgProps(slSiteImage, WIDE_SIZES)} alt="The Spring Line website: rigging and canvas for sailboats in Bellingham, the shop rate, and a button to get an estimate" loading="lazy" decoding="async" /></span>
      <div className="ds-foot"><span>Who does the work, the rate, and an estimate request on the first screen</span><Out href={SPRING_LINE_URL} label="Visit the site" source="home-brand-site" /></div>
    </article>
  </div>;
}

type Touch = { when: string; tactic: string; channel: string; message: string };

// One customer's year at an example berry farm. No counts, no claims: the
// story is which message goes when, and that each one is written ahead.
const YEAR: Touch[] = [
  { when: "Jun 14", tactic: "First order", channel: "Store", message: "Two pints of raspberries, pickup Saturday at 9." },
  { when: "Jun 15", tactic: "Welcome", channel: "Email", message: "Thanks for picking with us. Here is how to keep them fresh for a week." },
  { when: "Jun 18", tactic: "Review", channel: "Text", message: "How were the raspberries? One tap to tell us." },
  { when: "Jul 2", tactic: "Reorder", channel: "Text", message: "Blueberries are ripe. Two pints again for Saturday?" },
  { when: "Aug 20", tactic: "Membership", channel: "Email", message: "Join the berry list: first pick each season, and every tenth pint free." },
  { when: "Next June", tactic: "Win-back", channel: "Email", message: "Strawberries are back, and your Saturday pickup is open." },
];

export function LoyaltyStory() {
  return <div className="ai-story">
    <p className="ai-story-step">First, the store</p>
    <article className="v3-artifact ds-card ds-shot">
      <span className="ds-shot-frame"><img {...imgProps(storefrontImage, WIDE_SIZES)} alt="The Berry Good storefront: a u-pick berry farm in the Nooksack Valley, a pint of raspberries, and today’s picking by berry" loading="lazy" decoding="async" /></span>
      <div className="ds-foot"><span>Berry Good Berry Farm · Example build</span><Out href={BERRY_URL} label="Visit the store" source="home-store-site" /></div>
    </article>
    <p className="ai-story-step">Then, what brings them back</p>
    <article className="v3-artifact ds-card" aria-label="One customer's year: the messages that bring them back">
      <div className="ds-head"><strong>One customer’s year</strong><span>Written once, sent on its own</span></div>
      <ol className="ds-year">
        {YEAR.map(t => <li key={t.tactic}>
          <span className="ds-when">{t.when}</span>
          <span className="ds-tactic"><b>{t.tactic}</b><small>{t.channel}</small></span>
          <span className="ds-msg">{t.message}</span>
        </li>)}
      </ol>
      <div className="ds-foot"><span>Illustrative example</span></div>
    </article>
  </div>;
}
