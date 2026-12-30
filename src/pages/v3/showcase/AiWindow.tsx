// Door 01 · AI & automation, one window (Charlie, 2026-11-28): it should feel
// like Tidewater below it, a real business's own world, not generic software.
// Fern & Field is a made-up six-person landscaping crew in Bellingham
// (labelled "Example build"). The window is their office, in their brand,
// and tells the whole story in three beats:
//   Pick   twelve ideas as plain words; nine cross out, three are left
//          (2026-12-29: simpler than the scatter chart it replaced)
//   Build  the first one gets set up in three lines: connect the tools, set
//          the rule, the owner approves; it switches on
//   Run    this morning's reminder drafts itself, the owner approves, it goes,
//          the next three wait
// The photographs are generated scenes with no text in them; the brand (mark,
// wordmark, palette) is design made in code.
//
// Motion: the shared door clock (useBeats): starts when the window is on
// screen, Pick, Build, Run, three rounds, then rests on Run. Reduced motion:
// Run, shown finished.
import { useEffect, useState, type CSSProperties } from "react";
import { DoorBar } from "./DoorFrame";
import { doorClass, useBeats } from "./useBeats";
import "./door-frame.css";
import { imgProps } from "../../../lib/responsiveImage";
import crew from "../../../../docs/madrona-v2-build-kit/product-proof/fern-field/fern-field-crew-dawn.webp?w=480;720;1080&format=webp&as=img";
import "./ai-window.css";

const OWNER = "Dana";
const DRAFT = "Thanks for having us out for the fall cleanup. A friendly note that invoice 1042 for $1,840 is two weeks past due. You can pay from the link below, or reply and I'll sort it out.";
const NEXT = [
  { who: "Samish Way Dental", what: "Spring plantings", n: "1038" },
  { who: "The Holm family", what: "Hedge trimming", n: "1040" },
  { who: "Fairhaven Bakery", what: "Weekly upkeep", n: "1045" },
];
const SETUP = [
  { k: "Connect", v: "The job log and the office email", done: "Connected" },
  { k: "When", v: "An invoice is 14 days unpaid, draft a reminder", done: "Set" },
  { k: "Check", v: `${OWNER} approves before anything sends`, done: "Always" },
];
// The twelve ideas (the same ones as the service-business example on the AI
// page), in a mixed order so the three that stay are spread through the list.
// `keep` numbers the ones that stay; the rest cross out in turn.
const IDEAS: { what: string; keep?: number }[] = [
  { what: "Write your social posts" },
  { what: "Chase unpaid invoices", keep: 1 },
  { what: "Produce estimates on its own" },
  { what: "Answer the phone" },
  { what: "Replace the bookkeeper" },
  { what: "Draft replies to new inquiries", keep: 2 },
  { what: "A custom app for the crew" },
  { what: "Forecast next season" },
  { what: "Reply to every review" },
  { what: "Write the Friday summary", keep: 3 },
  { what: "Summarize every meeting" },
  { what: "Schedule the crew" },
];
const CUT_ORDER = IDEAS.filter(i => !i.keep).map(i => i.what);
const STEPS = ["Pick", "Build", "Run"];

function FernMark({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M16 29 V6" /><path d="M16 10 c-3 -1 -5 -3 -6 -5" /><path d="M16 10 c3 -1 5 -3 6 -5" />
    <path d="M16 16 c-4 -1 -7 -3 -8 -6" /><path d="M16 16 c4 -1 7 -3 8 -6" /><path d="M16 22 c-4 -1 -7 -3 -9 -6" /><path d="M16 22 c4 -1 7 -3 9 -6" />
  </svg>;
}

function Typed({ go, done }: { go: boolean; done: boolean }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!go || done) return;
    const t = setInterval(() => setN(c => (c >= DRAFT.length ? c : c + 3)), 28);
    return () => clearInterval(t);
  }, [go, done]);
  const shown = done ? DRAFT.length : n;
  return <p className="aw-body" aria-label={DRAFT}><span aria-hidden="true">{DRAFT.slice(0, shown)}</span><span className="aw-ghost" aria-hidden="true">{DRAFT.slice(shown)}</span></p>;
}

function Ideas() {
  return <>
    <p className="dw-kicker">The first conversation</p>
    <h4 className="dw-title">Twelve ideas. Three worth doing first.</h4>
    <ul className="aw-ideas">{IDEAS.map(idea => idea.keep
      ? <li key={idea.what} className="is-keep"><b aria-hidden="true">{idea.keep}</b>{idea.what}</li>
      : <li key={idea.what} className="is-cut" style={{ "--i": CUT_ORDER.indexOf(idea.what) } as CSSProperties}>{idea.what}</li>)}</ul>
    <p className="aw-ideas-end">The rest: not yet, or not ever.</p>
  </>;
}

export function AiWindow() {
  const { ref, beat, round, playing, reduced, go, timed } = useBeats<HTMLElement>("ai");
  return <article ref={ref} className={doorClass("ff", { playing, reduced })} aria-label="Fern & Field, an example build: twelve ideas narrowed to three, the first one set up, then running with the owner approving">
    <DoorBar mark={<FernMark />} name="Fern & Field" kind="Landscaping" steps={STEPS} beat={beat} go={go} timed={timed} />
    <div className="dw-photo ff-photo"><img {...imgProps(crew, "(max-width: 600px) 92vw, 620px")} alt="Two of the Fern & Field crew loading shrubs and a wheelbarrow into a green pickup at the yard at dawn" loading="lazy" decoding="async" /></div>

    <div className={`dw-stage aw-stage is-beat-${beat}`}>
      <div key={`pick-${round}`} className="dw-pane aw-pane aw-pick" aria-hidden={beat !== 0}><Ideas /></div>

      <div className="dw-pane aw-pane aw-setup" aria-hidden={beat !== 1}>
        <p className="dw-kicker">Building 1 · Chase unpaid invoices</p>
        <h4 className="dw-title">Set up once, on the tools you have.</h4>
        <ul className="aw-setup-list">{SETUP.map((r, i) => <li key={r.v} style={{ "--i": i } as CSSProperties}>
          <b>{r.k}</b><span>{r.v}</span><em>{r.done}</em>
        </li>)}</ul>
        <p className="aw-on" style={{ "--i": SETUP.length } as CSSProperties}><i aria-hidden="true" /> Switched on</p>
      </div>

      <div key={round} className="dw-pane aw-pane aw-run" aria-hidden={beat !== 2}>
        <p className="dw-kicker">Running · this morning</p>
        <h4 className="dw-title">A little less chasing.</h4>
        <div className="aw-mail">
          <p className="aw-to"><span>To</span> Lakeway Apartments · Invoice 1042 · $1,840</p>
          <div className="aw-letter">
            <p>Hi Marcus,</p>
            <Typed go={beat === 2 && playing} done={reduced} />
            <p>Thanks,<br />{OWNER}, Fern &amp; Field</p>
          </div>
          <div className="aw-mail-foot"><span>Drafted from the job log</span><span className="aw-approve"><b className="aw-btn">Approve and send</b><b className="aw-sent">✓ {OWNER} approved · sent</b></span></div>
        </div>
        <div className="aw-next">
          <p className="aw-next-head"><b>Up next · {NEXT.length} reminders</b><span>Waiting for {OWNER}</span></p>
          <ul>{NEXT.map((r, i) => <li key={r.n} style={{ "--i": i } as CSSProperties}><span>{r.who} <em>{r.what} · #{r.n}</em></span><b>Draft ready</b></li>)}</ul>
        </div>
      </div>
    </div>
    <p className="dw-note">Fern &amp; Field · Example build · made up for this page</p>
  </article>;
}
