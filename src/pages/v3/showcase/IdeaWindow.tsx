// Door 04 · New products & tools, one window (Charlie, 2026-11-28): how an
// idea becomes a real product in people's hands. The example is a founder's
// product, not a feature for an existing business: Covered, a made-up app for
// restaurant staff to trade shifts without the group text (labelled
// "Illustrative example"; the photograph is a generated scene with no text).
//   Ask    the idea, and what ten servers and managers needed first
//   Build  a first version in weeks: one list of open shifts, and a button
//   Learn  two restaurants use it; managers want to approve by text, so it ships
// Underneath, a small strip of the studio's own products as proof. Motion: the
// shared door clock (useBeats). Reduced motion: Learn, shown finished.
import type { CSSProperties } from "react";
import { HELM_DEMO_URL } from "../../../data/proof";
import { outboundClick } from "../../../lib/analytics";
import { imgProps } from "../../../lib/responsiveImage";
import pass from "../../../../docs/madrona-v2-build-kit/product-proof/covered/covered-service-pass.webp?w=480;720;1080&format=webp&as=img";
import { DoorBar } from "./DoorFrame";
import { doorClass, useBeats } from "./useBeats";
import "./door-frame.css";
import "./idea-window.css";

const STEPS = ["Ask", "Build", "Learn"];
const ASKS = [{ q: "Who can cover my Friday?", n: 10 }, { q: "Does my manager have to OK it?", n: 9 }, { q: "Do I keep my hours?", n: 6 }];
const PROJECTS = [
  { name: "Lila Trips", stage: "Live", line: "AI-planned trips, with a paid unlock", href: "https://lilatrips.com" },
  { name: "Helm", stage: "Beta", line: "A command center for people and AI agents", href: HELM_DEMO_URL },
  { name: "San Juan Boating Guide", stage: "Live", line: "Tides, wind, and anchorages on one map", href: "https://www.sjiboating.com/" },
];

function SwapMark() {
  return <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ color: "#1f5a63" }}>
    <rect x="3" y="3" width="26" height="26" rx="8" /><path d="M10 13 H21 l-3 -3" /><path d="M22 19 H11 l3 3" />
  </svg>;
}

// The app's one screen, as it first shipped (and, in Learn, with the fix).
function Screen({ fixed = false }: { fixed?: boolean }) {
  return <div className={`iw-phone ${fixed ? "is-fixed" : ""}`} aria-hidden="true">
    <p className="iw-ph-h">Open shifts <span>Harbor Kitchen</span></p>
    <p className="iw-ph-row" style={{ "--i": 0 } as CSSProperties}><span><b>Fri · 5 pm to close</b>Server · posted by Jess</span>{fixed ? <em className="is-ok">Covered</em> : <em>Open</em>}</p>
    <p className="iw-ph-row" style={{ "--i": 1 } as CSSProperties}><span><b>Sat · brunch</b>Host · posted by Leo</span><em className="is-full">Taken</em></p>
    {fixed
      ? <p className="iw-ph-add"><span>Ana approved by text: “YES”</span><em>New</em></p>
      : <><span className="iw-ph-btn">I'll take Friday</span><span className="iw-ph-done">✓ Sam has it · waiting on Ana</span></>}
  </div>;
}

export function IdeaWindow() {
  const { ref, beat, round, playing, reduced, go, timed } = useBeats<HTMLElement>("idea");
  return <div className="iw-wrap">
    <article ref={ref} className={doorClass("iw", { playing, reduced })} aria-label="Covered, an illustrative example: a founder's idea, a first version in weeks, then better once it is in real hands">
      <DoorBar mark={<SwapMark />} name="Covered" kind="Shift swaps" steps={STEPS} beat={beat} go={go} timed={timed} />
      <div className="dw-photo iw-photo"><img {...imgProps(pass, "(max-width: 600px) 92vw, 620px")} alt="Two servers at a restaurant kitchen pass before evening service, one checking a phone" loading="lazy" decoding="async" /></div>

      <div key={round} className={`dw-stage iw-stage is-beat-${beat}`}>
        <div className="dw-pane iw-ask" aria-hidden={beat !== 0}>
          <p className="dw-kicker">The idea</p>
          <p className="iw-quote">“We trade shifts in a group text. Half the time nobody answers, and the manager finds out at five.”</p>
          <p className="iw-sub">Jess, a server, wants to build the fix. Before building anything, we sat with eight servers and two managers.</p>
          <ul className="iw-asks">{ASKS.map((a, i) => <li key={a.q} style={{ "--i": i } as CSSProperties}><span>{a.q}</span><em>{a.n} of 10</em></li>)}</ul>
        </div>

        <div className="dw-pane iw-build" aria-hidden={beat !== 1}>
          <div className="iw-copy">
            <p className="dw-kicker">A first version, in weeks</p>
            <h4 className="dw-title">One list of open shifts, and a button.</h4>
            <p className="iw-sub">Nothing to install. A link in the staff chat, on the phones everyone already carries.</p>
          </div>
          <Screen />
        </div>

        <div className="dw-pane iw-learn" aria-hidden={beat !== 2}>
          <div className="iw-copy">
            <p className="dw-kicker">In real hands, then better</p>
            <h4 className="dw-title">Two restaurants try it. We watch, and fix what slows people down.</h4>
            <p className="iw-heard"><span>“Let me approve from a text, not an app.”</span><em>Both managers</em></p>
            <p className="iw-shipped">Approve by text, added in week three</p>
          </div>
          <Screen fixed />
        </div>
      </div>
      <p className="dw-note">Covered · Illustrative example · a made-up product</p>
    </article>
    <div className="iw-projects">
      <p className="iw-label">Products we have built and run ourselves</p>
      <ul>{PROJECTS.map(p => <li key={p.name}><a href={p.href} target="_blank" rel="noreferrer" onClick={outboundClick(p.href, "home-idea-projects")}>
        <span className="iw-p-name"><b>{p.name}</b><em className={`iw-p-stage is-${p.stage.toLowerCase()}`}>{p.stage}</em></span>
        <span className="iw-p-line">{p.line}</span><i aria-hidden="true">↗</i><span className="sr-only"> (opens in a new tab)</span>
      </a></li>)}</ul>
    </div>
  </div>;
}
