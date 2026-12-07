// The New Products showcase (Charlie picked layout N2, 2026-09-29): Helm,
// Lila Trips, and San Juan as three equal rows in one column.
import { imgProps, type ResponsiveImage } from "../../../lib/responsiveImage";
import lilaItinerary from "../../../../docs/madrona-v2-build-kit/product-proof/lila/tile-itinerary.webp?w=260;520;780&format=webp&as=img";
import { studioProducts, STAGE_META, type ProductStage, type StudioProduct } from "../../../data/studioProducts";
import { HELM_DEMO_URL } from "../../../data/proof";
import { outboundClick } from "../../../lib/analytics";
import "./products.css";

// Brief: docs/positioning-2026-09/showcase-motion-brief.md
//
// Originally built as the whole New Products spread, rail and showcase, in the homepage's flipped
// position (showcase left, rail right). One column, one reading order: Helm,
// Lila Trips, San Juan as three rows of equal weight. Each row is one link:
// image left, then name + stage, the capability it proves, a line of detail,
// and where it lives. No card boxes; hairlines separate the rows. Plainly and
// Aria are off the homepage, and the rail's "Also ours" list is gone. Static
// on purpose; the only motion is the site's usual hover response.
//
// Honesty: stages come straight from studioProducts.ts; Helm links to the
// public demo (HELM_DEMO_URL), never the real instance.

interface Row {
  id: string;
  capability: string;
  detail: string;
  href?: string; // overrides the product's primary link (Helm → public demo)
  focus?: string; // object-position for the image crop
  // A homepage-only picture in place of the product's shared artifact.
  // 2026-11-25 (home page audit, asset 19): the Lila desk scene could not be
  // read at this size, so the row shows the top of a real phone capture of a
  // Lila sample itinerary. /apps keeps the shared artifact.
  image?: { src: ResponsiveImage; alt: string };
}

const ROWS: Row[] = [
  {
    id: "helm",
    capability: "A command center people and AI agents both work from",
    detail: "Projects, priorities, and notes that people and agents read and write together. We run our own work on it.",
    href: HELM_DEMO_URL,
    focus: "0% 0%", // a crop of the real capture (2026-11-25); keep the greeting and Life / Work in frame
  },
  {
    id: "lila-trips",
    capability: "AI-planned itineraries, with a paid unlock",
    detail: "An open-ended idea becomes a day-by-day trip, with sign-up and checkout built in.",
    focus: "50% 0%",
    image: { src: lilaItinerary, alt: "A Lila Trips sample itinerary on a phone: Coast, Canyon, and Connection, five days on the California coast" },
  },
  {
    id: "san-juan-boating-guide",
    capability: "Live maps and conditions for boaters",
    detail: "Tides, wind, and anchorages across the San Juan Islands on one map.",
    focus: "50% 45%",
  },
];

// Measured from the CSS: the image column is 40% of a ~640px showcase column
// at 1440 (~250px), ~38% of the full width between 600 and 900, and a 116px
// thumbnail on phones.
const SIZES = "(max-width: 600px) 116px, (max-width: 900px) 38vw, 260px";

function product(id: string): StudioProduct {
  const p = studioProducts.find((x) => x.id === id);
  if (!p) throw new Error(`NpRows: unknown product ${id}`);
  return p;
}

function hostOf(href: string) {
  try {
    const u = new URL(href);
    return u.host.replace(/^www\./, "") + u.pathname.replace(/\/$/, "");
  } catch { return href; }
}

function Stage({ stage }: { stage: ProductStage }) {
  return <span className={`npr-stage npr-stage--${stage}`}><i aria-hidden="true" />{STAGE_META[stage].label}</span>;
}

function ProductRow({ row }: { row: Row }) {
  const p = product(row.id);
  const href = row.href ?? p.primaryAction?.href;
  const art = row.image ?? (p.artifact.src ? { src: p.artifact.src, alt: p.artifact.alt } : null);
  const inner = <>
    <span className="npr-frame">
      {art && <img {...imgProps(art.src, SIZES)} alt={art.alt} loading="lazy" decoding="async" style={row.focus ? { objectPosition: row.focus } : undefined} />}
    </span>
    <span className="npr-copy">
      <span className="npr-meta"><strong>{p.name}</strong><Stage stage={p.stage} /></span>
      <span className="npr-cap">{row.capability}</span>
      <span className="npr-detail">{row.detail}</span>
      {href && <span className="npr-out">{hostOf(href)} <i aria-hidden="true">↗</i></span>}
    </span>
  </>;
  if (!href) return <div className="npr-row">{inner}</div>;
  return <a className="npr-row" href={href} target="_blank" rel="noreferrer" onClick={outboundClick(href, "home-products")}>
    {inner}<span className="npr-sr"> (opens in a new tab)</span>
  </a>;
}

// `without` drops rows by id (Charlie, 2026-10-06: the New Products page
// leaves out the San Juan guide).
export function ProductsShowcase({ without = [] }: { without?: string[] } = {}) {
  return <div className="npr">
    <ul className="npr-list">
      {ROWS.filter((row) => !without.includes(row.id)).map((row) => <li key={row.id}><ProductRow row={row} /></li>)}
    </ul>
  </div>;
}
