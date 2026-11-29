// Door 04 · New products & tools, one window (Charlie, 2026-11-28): how an
// idea gets to a real product in people's hands. Three beats, one example
// (an illustrative sailing school), then a small strip of the studio's own
// projects underneath as proof, not as the main story.
//
// Motion: once on screen, the three beats arrive in order (~4s) and rest.
// The markup is the rested state; reduced motion and no-JS show it as is.
import { useLayoutEffect, useRef } from "react";
import { HELM_DEMO_URL } from "../../../data/proof";
import { outboundClick } from "../../../lib/analytics";
import "./idea-window.css";

const PROJECTS = [
  { name: "Lila Trips", stage: "Live", line: "AI-planned trips, with a paid unlock", href: "https://lilatrips.com" },
  { name: "Helm", stage: "Beta", line: "A command center for people and AI agents", href: HELM_DEMO_URL },
  { name: "San Juan Boating Guide", stage: "Live", line: "Tides, wind, and anchorages on one map", href: "https://www.sjiboating.com/" },
];

export function IdeaWindow() {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.classList.add("iw-play", "iw-hold");
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { el.classList.remove("iw-hold"); io.disconnect(); }
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return <div ref={ref} className="iw-wrap">
    <article className="v3-artifact iw" aria-label="An idea taken to a first version, in three steps">
      <div className="iw-idea">
        <p className="iw-label">The idea</p>
        <p className="iw-quote">“I want parents to be able to book a sailing lesson without calling me.”</p>
      </div>
      <ol className="iw-steps">
        <li style={{ "--i": 0 } as React.CSSProperties}>
          <span className="iw-n">1</span>
          <div><b>Who it is for</b><p>Parents, on a phone, the night before. We asked six of them first.</p>
            <ul className="iw-asks"><li>Is there a spot Saturday?</li><li>Do I pay now?</li><li>What if it rains?</li></ul></div>
        </li>
        <li style={{ "--i": 1 } as React.CSSProperties}>
          <span className="iw-n">2</span>
          <div><b>A first version, in weeks</b><p>One screen that answers those three questions, and a button.</p>
            <div className="iw-screen" aria-hidden="true">
              <p className="iw-screen-h">Saturday lessons</p>
              <p className="iw-screen-row"><span>9:00 · Ages 8 to 12</span><em>2 spots</em></p>
              <p className="iw-screen-row"><span>1:00 · Ages 13 and up</span><em>Full</em></p>
              <p className="iw-screen-note">Pay at the dock. Rain or shine; lightning, we reschedule.</p>
              <span className="iw-screen-btn">Book the 9:00</span>
            </div></div>
        </li>
        <li style={{ "--i": 2 } as React.CSSProperties}>
          <span className="iw-n">3</span>
          <div><b>In real hands, then better</b><p>The first bookings come in. We watch, ask, and change what trips people up.</p>
            <p className="iw-change"><span>“Can I book two kids at once?”</span><em>Added in week three</em></p></div>
        </li>
      </ol>
      <p className="ch-note">A sailing school owner · Illustrative example</p>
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
