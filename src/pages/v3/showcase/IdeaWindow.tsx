// Door 04 · New products & tools, one window (Charlie, 2026-11-28): how an
// idea gets to a real product in people's hands, the same shape as the other
// three doors. Northwind Sailing is a made-up kids' sailing school (labelled
// "Illustrative example"); the photograph is a generated scene with no text.
//   Ask    the idea, and what six parents asked first
//   Build  a first version in weeks: one screen, those answers, a button
//   Learn  real bookings, one thing that tripped people up, fixed in week three
// Underneath, a small strip of the studio's own projects as proof, not as the
// main story. Motion: once on screen, Ask and Build hold, then it rests on
// Learn. Reduced motion: Learn, shown finished.
import type { CSSProperties } from "react";
import { HELM_DEMO_URL } from "../../../data/proof";
import { outboundClick } from "../../../lib/analytics";
import { imgProps } from "../../../lib/responsiveImage";
import boats from "../../../../docs/madrona-v2-build-kit/product-proof/northwind/northwind-dinghies-morning.webp?w=480;720;1080&format=webp&as=img";
import { useBeats } from "./useBeats";
import "./idea-window.css";

const STEPS = ["Ask", "Build", "Learn"];
const HOLDS = [5200, 5600];
const ASKS = [{ q: "Is there a spot Saturday?", n: 6 }, { q: "Do I pay now?", n: 5 }, { q: "What if it rains?", n: 4 }];
const PROJECTS = [
  { name: "Lila Trips", stage: "Live", line: "AI-planned trips, with a paid unlock", href: "https://lilatrips.com" },
  { name: "Helm", stage: "Beta", line: "A command center for people and AI agents", href: HELM_DEMO_URL },
  { name: "San Juan Boating Guide", stage: "Live", line: "Tides, wind, and anchorages on one map", href: "https://www.sjiboating.com/" },
];

function SailMark({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M15 4 V22 H5 Z" /><path d="M18 9 V22 H26 Z" /><path d="M4 26 c4 2 8 2 12 0 s8 -2 12 0" />
  </svg>;
}

// The booking screen, as the first version shipped (and, in Learn, with the fix).
function Screen({ fixed = false }: { fixed?: boolean }) {
  return <div className={`iw-phone ${fixed ? "is-fixed" : ""}`} aria-hidden="true">
    <p className="iw-ph-h">Saturday lessons</p>
    <p className="iw-ph-row" style={{ "--i": 0 } as CSSProperties}><span>9:00 · Ages 8 to 12</span><em>2 spots</em></p>
    <p className="iw-ph-row" style={{ "--i": 1 } as CSSProperties}><span>1:00 · Ages 13 and up</span><em className="is-full">Full</em></p>
    {fixed && <p className="iw-ph-add"><span>+ Add a second child</span><em>New</em></p>}
    <p className="iw-ph-note" style={{ "--i": 2 } as CSSProperties}>Pay at the dock. Rain or shine; lightning, we reschedule.</p>
    <span className="iw-ph-btn">Book the 9:00</span>
    {!fixed && <span className="iw-ph-done">✓ Booked · Saturday 9:00</span>}
  </div>;
}

export function IdeaWindow() {
  const { ref, beat, playing, reduced } = useBeats<HTMLElement>(HOLDS);
  return <div className="iw-wrap">
    <article ref={ref} className={`v3-artifact iw ${reduced ? "is-still" : ""} ${playing ? "" : "is-hold"}`} aria-label="Northwind Sailing, an illustrative example: an idea, a first version in weeks, then better once it is in real hands">
      <header className="iw-nav">
        <span className="iw-lockup"><SailMark className="iw-mark" /><b>Northwind Sailing</b><small>Kids' lessons</small></span>
        <ol className="iw-steps" aria-label="Three steps">
          {STEPS.map((s, i) => <li key={s} className={i === beat ? "is-now" : i < beat ? "is-done" : ""} aria-current={i === beat ? "step" : undefined}><span>{i + 1}</span>{s}</li>)}
        </ol>
      </header>
      <div className="iw-photo"><img {...imgProps(boats, "(max-width: 600px) 92vw, 620px")} alt="Kids sailing small white training dinghies on a calm bay in the morning while an instructor watches from the dock" loading="lazy" decoding="async" /></div>

      <div className={`iw-stage is-beat-${beat}`}>
        <div className="iw-pane iw-ask" aria-hidden={beat !== 0}>
          <p className="iw-kicker">The idea</p>
          <p className="iw-quote">“I want parents to book a lesson without calling me.”</p>
          <p className="iw-sub">Before building anything, we asked six parents what they need to know.</p>
          <ul className="iw-asks">{ASKS.map((a, i) => <li key={a.q} style={{ "--i": i } as CSSProperties}><span>{a.q}</span><em>{a.n} of 6</em></li>)}</ul>
        </div>

        <div className="iw-pane iw-build" aria-hidden={beat !== 1}>
          <div className="iw-copy">
            <p className="iw-kicker">A first version, in weeks</p>
            <h4 className="iw-title">One screen, three answers, a button.</h4>
            <p className="iw-sub">No app store, no accounts. A page the owner can share, on the phone parents already have in hand.</p>
          </div>
          <Screen />
        </div>

        <div className="iw-pane iw-learn" aria-hidden={beat !== 2}>
          <div className="iw-copy">
            <p className="iw-kicker">In real hands, then better</p>
            <h4 className="iw-title">The first bookings come in. We watch, and fix what trips people up.</h4>
            <p className="iw-heard"><span>“Can I book two kids at once?”</span><em>Asked by three parents</em></p>
            <p className="iw-shipped">Added in week three</p>
          </div>
          <Screen fixed />
        </div>
      </div>
      <p className="iw-note">Northwind Sailing · Illustrative example</p>
    </article>
    <div className="iw-projects">
      <p className="iw-label">Ideas we have taken all the way ourselves</p>
      <ul>{PROJECTS.map(p => <li key={p.name}><a href={p.href} target="_blank" rel="noreferrer" onClick={outboundClick(p.href, "home-idea-projects")}>
        <span className="iw-p-name"><b>{p.name}</b><em className={`iw-p-stage is-${p.stage.toLowerCase()}`}>{p.stage}</em></span>
        <span className="iw-p-line">{p.line}</span><i aria-hidden="true">↗</i><span className="sr-only"> (opens in a new tab)</span>
      </a></li>)}</ul>
    </div>
  </div>;
}
