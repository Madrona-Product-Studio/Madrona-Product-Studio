// Door 03 · Ecommerce & loyalty, one window (Charlie, 2026-11-28): the same
// shape as Fern & Field and Tidewater, a real business's own world, in three
// beats. Berry Good is the studio's example u-pick farm (a real build, labelled
// "Example build"); Maya and her year are illustrative and say so.
//   Store  the shop opens: the berries, priced and rated, pickup and checkout set
//   Order  the first order comes in and moves to the stand
//   Back   what brings Maya back over a year, each message and what it did
// Motion: once on screen, Store and Order each hold, then it rests on Back.
// Reduced motion: Back, shown finished.
import type { CSSProperties } from "react";
import { imgProps } from "../../../lib/responsiveImage";
import { outboundClick } from "../../../lib/analytics";
import { BERRY_URL } from "../../../data/proof";
import berries from "../../../../docs/madrona-v2-build-kit/product-proof/berry-good/berry-raspberries-crop.webp?w=480;720;880&format=webp&as=img";
import { useBeats } from "./useBeats";
import "./store-window.css";

const STEPS = ["Store", "Order", "Back"];
const HOLDS = [5600, 5400];
const PRODUCTS = [
  { name: "Raspberries", price: "$6.50 / pint", ripe: "Excellent", tone: "good", fill: "#b3214a" },
  { name: "Blackberries", price: "$6.75 / pint", ripe: "Good", tone: "ok", fill: "#3e2a48" },
  { name: "Blueberries", price: "$6.50 / pint", ripe: "Fair", tone: "ok", fill: "#45599a" },
  { name: "Strawberries", price: "$6.50 / quart", ripe: "Limited", tone: "low", fill: "#cf3f4f" },
];
const SETUP = ["Pickup at the stand, Saturday 9 to 1", "Card, tax and receipts, tested", "Order by 9 pm for next-day pickup"];
const TRACK = ["Paid", "On the pick list", "Ready at the stand"];
const YEAR = [
  { when: "Jun 15", what: "Welcome", how: "Email", msg: "How to keep them fresh for a week.", did: "Opened" },
  { when: "Jun 18", what: "Review", how: "Text", msg: "How were the raspberries? One tap.", did: "5 stars" },
  { when: "Jul 2", what: "Reorder", how: "Text", msg: "Blueberries are ripe. Two pints again?", did: "Order 2" },
  { when: "Aug 20", what: "Berry list", how: "Email", msg: "First pick each season, every tenth pint free.", did: "Joined" },
  { when: "Next June", what: "Win-back", how: "Email", msg: "Strawberries are back. Saturday is open.", did: "Order 3" },
];

function BerryMark({ className, fill = "currentColor" }: { className?: string; fill?: string }) {
  return <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
    <path d="M16 9 C12 4 8 5 6 7 C9 9 12 9 16 9 Z M16 9 C20 4 24 5 26 7 C23 9 20 9 16 9 Z" fill="#3f6b2a" />
    {[[12, 13], [20, 13], [16, 14], [10, 19], [16, 19.5], [22, 19], [13, 25], [19, 25], [16, 29.5]].map(([x, y], i) => <circle key={i} cx={x} cy={y - 1} r="3.6" fill={fill} />)}
  </svg>;
}

export function StoreWindow() {
  const { ref, beat, playing, reduced } = useBeats<HTMLElement>(HOLDS);
  return <article ref={ref} className={`v3-artifact bg ${reduced ? "is-still" : ""} ${playing ? "" : "is-hold"}`} aria-label="Berry Good, an example store: the shop opening, the first order, then what brings one customer back over a year">
    <header className="bg-nav">
      <span className="bg-lockup"><BerryMark className="bg-mark" fill="#8e1d40" /><b>Berry Good</b><small>Berry farm</small></span>
      <ol className="bg-steps" aria-label="Three steps">
        {STEPS.map((s, i) => <li key={s} className={i === beat ? "is-now" : i < beat ? "is-done" : ""} aria-current={i === beat ? "step" : undefined}><span>{i + 1}</span>{s}</li>)}
      </ol>
    </header>
    <div className="bg-photo"><img {...imgProps(berries, "(max-width: 600px) 92vw, 620px")} alt="A green pulp basket of fresh raspberries on linen, from the Berry Good store" loading="lazy" decoding="async" /></div>

    <div className={`bg-stage is-beat-${beat}`}>
      <div className="bg-pane bg-store" aria-hidden={beat !== 0}>
        <p className="bg-kicker">Opening the store</p>
        <h4 className="bg-title">Ready to sell on day one.</h4>
        <ul className="bg-products">{PRODUCTS.map((p, i) => <li key={p.name} style={{ "--i": i } as CSSProperties}>
          <span className="bg-p-art"><BerryMark className="bg-p-mark" fill={p.fill} /></span>
          <span className={`bg-ripe is-${p.tone}`}>{p.ripe}</span>
          <b>{p.name}</b><em>{p.price}</em>
        </li>)}</ul>
        <ul className="bg-setup">{SETUP.map((r, i) => <li key={r} style={{ "--i": i } as CSSProperties}><i aria-hidden="true">✓</i>{r}</li>)}</ul>
      </div>

      <div className="bg-pane bg-order" aria-hidden={beat !== 1}>
        <p className="bg-kicker">Friday · 8:12 pm</p>
        <h4 className="bg-title">The first order.</h4>
        <div className="bg-ticket">
          <p className="bg-ticket-head"><b>New order #0412</b><span>First order</span></p>
          <p className="bg-ticket-row"><span>Maya R.</span><em>Pickup Saturday 9:00</em></p>
          <p className="bg-ticket-row"><span>2 pints raspberries</span><em>$13.00</em></p>
          <ol className="bg-track">{TRACK.map((t, i) => <li key={t} style={{ "--i": i } as CSSProperties}><i aria-hidden="true" />{t}</li>)}</ol>
        </div>
        <p className="bg-handoff">Maya goes on the follow-up list. Every message is written ahead, in the farm's voice.</p>
      </div>

      <div className="bg-pane bg-back" aria-hidden={beat !== 2}>
        <p className="bg-kicker">Maya's year</p>
        <h4 className="bg-title">What brings her back.</h4>
        <ol className="bg-year">{YEAR.map((y, i) => <li key={y.what} style={{ "--i": i } as CSSProperties}>
          <span className="bg-when">{y.when}</span>
          <span className="bg-what"><b>{y.what}</b><small>{y.how}</small></span>
          <span className="bg-msg">{y.msg}</span>
          <em className={`bg-did ${y.did.startsWith("Order") ? "is-order" : ""}`}>{y.did}</em>
        </li>)}</ol>
      </div>
    </div>
    <p className="bg-note"><span>Berry Good · Example build · Maya's year is illustrative</span>
      <a href={BERRY_URL} target="_blank" rel="noreferrer" onClick={outboundClick(BERRY_URL, "home-store-site")}>Visit the store <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a></p>
  </article>;
}
