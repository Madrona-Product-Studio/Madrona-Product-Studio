// Door 02 · Brand & website, in one window (Charlie, 2026-11-28): show the
// brand being found, then bring it into a well-designed site.
//
// Tidewater is a made-up business (a cedar sauna floating on Bellingham Bay),
// labelled "Example build". The marks, wordmark, palette and type are real
// design made in code; the photographs are generated scenes with no text in
// them (madrona-image-studio rule: image models never draw logos or text).
//
// The beats, on the shared door clock (useBeats) like the other three windows:
//   Mark  three sketch marks appear; two fall away; the hut mark is picked.
//   Kit   the kit settles: mark + wordmark, the palette, the type.
//   Site  the kit drops into a strip at the foot while the Tidewater site
//         builds above it, in that brand.
// The bar carries the business's name from the start; its mark arrives once
// it has been picked. Reduced motion and the prerender show the Site beat.
import { DoorBar } from "./DoorFrame";
import { doorClass, useBeats } from "./useBeats";
import "./door-frame.css";
import { imgProps } from "../../../lib/responsiveImage";
import dock from "../../../../docs/madrona-v2-build-kit/product-proof/tidewater/tidewater-dock-dawn.webp?w=480;720;1080&format=webp&as=img";
import bench from "../../../../docs/madrona-v2-build-kit/product-proof/tidewater/tidewater-bench-detail.webp?w=240;360;540&format=webp&as=img";
import plunge from "../../../../docs/madrona-v2-build-kit/product-proof/tidewater/tidewater-cold-plunge.webp?w=240;360;540&format=webp&as=img";
import "./tidewater.css";

const PALETTE = [
  { name: "Cedar", hex: "#8a5a3c" },
  { name: "Bay slate", hex: "#3e4c55" },
  { name: "Mist", hex: "#ebe7df" },
  { name: "Ember", hex: "#c4683a" },
  { name: "Kelp", hex: "#4d5a44" },
];

function HutMark({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path pathLength={1} d="M15 24 H49" /><path pathLength={1} d="M18 24 V38 M46 24 V38" /><path pathLength={1} d="M40 24 V17" /><path pathLength={1} d="M40 12 c-2 -2 2 -4 0 -7" />
    <path pathLength={1} d="M8 44 c4 -3 8 -3 12 0 s8 3 12 0 s8 -3 12 0 s8 3 12 0" /><path pathLength={1} d="M14 52 c4 -3 8 -3 12 0 s8 3 12 0 s8 -3 12 0" />
  </svg>;
}
function Sun() {
  return <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M18 38 a14 14 0 0 1 28 0" /><path d="M8 38 H56" /><path d="M14 46 H50" /><path d="M22 54 H42" /></svg>;
}
function Monogram() {
  return <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 18 c6 -4 12 -4 18 0 s12 4 18 0" /><path d="M32 18 V50" /><path d="M24 50 H40" /></svg>;
}

const STEPS = ["Mark", "Kit", "Site"];
const SITE_SIZES = "(max-width: 600px) 92vw, 620px";
const THUMB_SIZES = "(max-width: 600px) 44vw, 200px";

export function TidewaterStory() {
  const { ref, beat, round, playing, reduced, go, timed } = useBeats<HTMLElement>("brand");
  return <article ref={ref} className={doorClass(`tw is-beat-${beat}`, { playing, reduced })} aria-label="Tidewater, an example build: its brand, and the website built on it">
    <DoorBar mark={<HutMark className="tw-bar-mark" />} name="Tidewater" kind="Floating sauna" steps={STEPS} beat={beat} go={go} timed={timed} />
    <div key={round} className="tw-body">
    {/* Beat 1: the search for a mark (only seen while it plays). */}
    <div className="tw-search" aria-hidden="true">
      <p className="tw-search-label">Three directions for the mark</p>
      <div className="tw-search-row">
        <span className="tw-sk tw-sk-a"><Sun /></span>
        <span className="tw-sk tw-sk-b"><Monogram /></span>
        <span className="tw-sk tw-sk-c"><HutMark /></span>
      </div>
      <p className="tw-search-picked">The hut on the water. Picked.</p>
    </div>

    {/* Beat 2: the kit as a brand board (2026-12-29: it was only a lockup and
        swatches; now the identity sits beside four things made from it). */}
    <div className="tw-stage" aria-hidden="true">
      <div className="tw-stage-id">
        <p className="tw-stage-k">The brand kit</p>
        <span className="tw-stage-lockup"><HutMark className="tw-stage-mark" /><b>Tidewater</b></span>
        <ul className="tw-stage-sw">{PALETTE.map(p => <li key={p.name}><i style={{ background: p.hex }} /><span>{p.name}</span></li>)}</ul>
        <p className="tw-stage-type"><b>Instrument Serif</b> for the voice, Inter for the details</p>
      </div>
      <div className="tw-arts">
        <span className="tw-art tw-art-photo"><img {...imgProps(plunge, THUMB_SIZES)} alt="" loading="lazy" decoding="async" /><small>Photography</small></span>
        <span className="tw-art tw-art-card"><HutMark /><span><b>Gift card</b><small>One session for two</small></span></span>
        <span className="tw-art tw-art-post"><b>Heat, then <em>the bay.</em></b><small><HutMark />Saturday sessions are open</small></span>
        <span className="tw-art tw-art-stamp"><i><HutMark /></i><small>Stamp for cups and towels</small></span>
      </div>
    </div>

    {/* Beat 3's result: the site, in the brand. */}
    <div className="tw-site">
      <header className="tw-nav">
        <span className="tw-lockup"><HutMark className="tw-mark" /><b>Tidewater</b></span>
        <span className="tw-links"><i>Sessions</i><i>Visit</i><i>Gift cards</i></span>
        <span className="tw-book">Book a session</span>
      </header>
      <div className="tw-hero">
        <span className="tw-hero-img"><img {...imgProps(dock, SITE_SIZES)} alt="A small cedar sauna on a float at a dock on Bellingham Bay at dawn, steam rising, a person in a robe walking toward it" loading="lazy" decoding="async" /></span>
        <div className="tw-hero-copy">
          <p className="tw-eyebrow">A cedar sauna on Bellingham Bay</p>
          <h3>Heat, then <em>the bay.</em></h3>
          <p className="tw-slot"><span>Saturday · 7:00 am</span><b>2 spots left</b></p>
        </div>
      </div>
      <div className="tw-row">
        <span className="tw-thumb"><img {...imgProps(bench, THUMB_SIZES)} alt="Inside the sauna: a cedar bench in morning light with a folded linen towel and a wooden bucket" loading="lazy" decoding="async" /></span>
        <span className="tw-thumb"><img {...imgProps(plunge, THUMB_SIZES)} alt="A person climbing down a wooden ladder into the cold bay beside the sauna, steam rising off their shoulders" loading="lazy" decoding="async" /></span>
        <p className="tw-row-copy">Ninety minutes, six people at most. Heat, a cold plunge off the float, and tea on the dock.</p>
      </div>
    </div>

    {/* Beat 2: the kit, which ends as the strip under the site. */}
    <footer className="tw-kit">
      <span className="tw-kit-lockup"><HutMark className="tw-kit-mark" /><b>Tidewater</b></span>
      <ul className="tw-swatches" aria-label="Palette">{PALETTE.map(p => <li key={p.name}><i style={{ background: p.hex }} aria-hidden="true" /><span>{p.name}</span></li>)}</ul>
      <span className="tw-kit-type"><b>Instrument Serif</b> and Inter</span>
    </footer>
    </div>
    <p className="dw-note">Tidewater · Example build · made up for this page</p>
  </article>;
}
