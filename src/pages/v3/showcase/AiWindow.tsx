// Door 01 · AI integration, one window (Charlie, 2026-11-28): the twelve
// ideas sort down to three (the sort he likes), then the same window builds
// pick 1, chasing unpaid invoices: the reminder drafts itself from the job
// log, a person approves it, it goes, and the next few wait their turn.
//
// The build half's design came out of a blind Codex bake-off the same day
// (both entries landed on draft-then-approve; Codex's card read better) and is
// rebuilt here on the site's tokens. Illustrative example, and it says so.
//
// Motion: the sort plays once on screen; when it settles the window holds a
// beat, then crossfades to the build, which plays once (~5s) and rests.
// Reduced motion: no sort animation, and the build is shown finished.
import { useCallback, useEffect, useState } from "react";
import { AiSort } from "./ChoosingShowcase";
import "./ai-window.css";

const DRAFT = "Just a friendly reminder that invoice 1042 for the website updates has a balance of $640 and is two weeks overdue. Could you let me know when we can expect payment?";
const NEXT = [
  { who: "Fieldwork Studio", n: "1038" },
  { who: "Juniper Coffee", n: "1040" },
  { who: "Northside Books", n: "1045" },
];
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Typed({ go, done }: { go: boolean; done: boolean }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!go || done) return;
    const t = setInterval(() => setN(c => (c >= DRAFT.length ? c : c + 3)), 30);
    return () => clearInterval(t);
  }, [go, done]);
  const shown = done ? DRAFT.length : n;
  return <p className="aw-body" aria-label={DRAFT}><span aria-hidden="true">{DRAFT.slice(0, shown)}</span><span className="aw-ghost" aria-hidden="true">{DRAFT.slice(shown)}</span></p>;
}

export function AiWindow() {
  const [still] = useState(reduced);
  const [sorted, setSorted] = useState(false);
  const [build, setBuild] = useState(still);
  const onDone = useCallback(() => setSorted(true), []);
  useEffect(() => { if (!sorted || build) return; const t = setTimeout(() => setBuild(true), 1500); return () => clearTimeout(t); }, [sorted, build]);

  return <article className="v3-artifact ch-panel aw" aria-label="Twelve ideas sorted to three worth doing, then the first one built: unpaid invoice reminders that a person approves">
    <div className={`aw-stage ${build ? "is-build" : ""} ${still ? "is-still" : ""}`}>
      <div className="aw-sort" aria-hidden={build}><AiSort onDone={onDone} /></div>
      <div className="aw-build" aria-hidden={!build}>
        <p className="aw-kicker">Building 1 · Chase unpaid invoices</p>
        <h4 className="aw-title">A little less chasing.</h4>
        <p className="aw-sub">AI drafts from your job log. You give the go-ahead.</p>
        <div className="aw-source">
          <span className="aw-doc" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M4 1.5h5l3 3v10H4z M9 1.5v3h3 M6 8h4 M6 10.5h4" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" /></svg></span>
          <span className="aw-source-text"><small>From the job log · this morning</small><b>Harbor Dental</b><em>Invoice 1042 · Website updates</em></span>
          <span className="aw-amt"><b>$640</b><em>Two weeks late</em></span>
        </div>
        <div className="aw-mail">
          <p className="aw-to"><span>To</span> Sam at Harbor Dental</p>
          <p className="aw-subject">A quick note on invoice 1042</p>
          <div className="aw-letter">
            <p>Hi Sam,</p>
            <Typed go={build} done={still} />
            <p>Thanks,<br />Alex</p>
          </div>
          <div className="aw-mail-foot"><span>Drafted from the job log</span><span className="aw-approve"><b className="aw-btn">Approve and send</b><b className="aw-sent">✓ Approved and sent</b></span></div>
        </div>
        <div className="aw-next">
          <p className="aw-next-head"><b>Up next · {NEXT.length} reminders</b><span>Waiting for your approval</span></p>
          <ul>{NEXT.map((r, i) => <li key={r.n} style={{ "--i": i } as React.CSSProperties}><span>{r.who} <em>#{r.n}</em></span><b>Draft ready</b></li>)}</ul>
        </div>
      </div>
    </div>
    <p className="ch-note">A six-person service business · Illustrative example</p>
  </article>;
}
