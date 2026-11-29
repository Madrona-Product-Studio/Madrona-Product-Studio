// Door 01 · AI & automation, one window (Charlie, 2026-11-28): it should feel
// like Tidewater below it, a real business's own world, not generic software.
// Fern & Field is a made-up six-person landscaping crew in Bellingham
// (labelled "Example build"). The window is their office, in their brand,
// and tells the whole story in three beats:
//   Pick   the twelve ideas sort down to three (the sort Charlie likes)
//   Build  the first one gets set up: sources connect, the rule writes itself,
//          the owner's approval is built in, it switches on
//   Run    this morning's reminder drafts itself, the owner approves, it goes,
//          the next three wait
// The photographs are generated scenes with no text in them; the brand (mark,
// wordmark, palette) is design made in code.
//
// Motion: Pick, Build, Run, then round again, three times in all (Charlie,
// 2026-11-28: "keep it rotating a couple more times"); it rests on Run.
// Reduced motion: no animation, Run shown finished.
import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { AiSort } from "./ChoosingShowcase";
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
  { k: "Connect", v: "The job log, where every invoice already lives", done: "Connected" },
  { k: "Connect", v: "The office email, so reminders come from you", done: "Connected" },
  { k: "When", v: "An invoice is 14 days unpaid", done: "Set" },
  { k: "Draft", v: `A reminder in ${OWNER}'s words, from the job`, done: "Set" },
  { k: "Check", v: `${OWNER} approves before anything sends`, done: "Always" },
];
const STEPS = ["Pick", "Build", "Run"];
const ROUNDS = 3;
const still = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

export function AiWindow() {
  const [reduced] = useState(still);
  const [beat, setBeat] = useState(reduced ? 2 : 0); // 0 pick, 1 build, 2 run
  const [round, setRound] = useState(0);
  const [sorted, setSorted] = useState(false);
  const onSorted = useCallback(() => setSorted(true), []);
  useEffect(() => { if (beat !== 0 || !sorted) return; const t = setTimeout(() => setBeat(1), 1400); return () => clearTimeout(t); }, [beat, sorted]);
  useEffect(() => { if (beat !== 1) return; const t = setTimeout(() => setBeat(2), 4200); return () => clearTimeout(t); }, [beat]);
  // after Run has finished and been read, go round again, until the last round
  useEffect(() => {
    if (beat !== 2 || reduced || round >= ROUNDS - 1) return;
    const t = setTimeout(() => { setSorted(false); setRound(r => r + 1); setBeat(0); }, 8000);
    return () => clearTimeout(t);
  }, [beat, round, reduced]);

  return <article className={`v3-artifact ff ${reduced ? "is-still" : ""}`} aria-label="Fern & Field, an example build: twelve ideas sorted to three, the first one set up, then running with the owner approving">
    <header className="ff-nav">
      <span className="ff-lockup"><FernMark className="ff-mark" /><b>Fern &amp; Field</b><small>Landscaping</small></span>
      <ol className="ff-steps" aria-label="Three steps">
        {STEPS.map((s, i) => <li key={s} className={i === beat ? "is-now" : i < beat ? "is-done" : ""} aria-current={i === beat ? "step" : undefined}><span>{i + 1}</span>{s}</li>)}
      </ol>
    </header>
    <div className="ff-photo"><img {...imgProps(crew, "(max-width: 600px) 92vw, 620px")} alt="Two of the Fern & Field crew loading shrubs and a wheelbarrow into a green pickup at the yard at dawn" loading="lazy" decoding="async" /></div>

    <div className={`aw-stage is-beat-${beat}`}>
      <div className="aw-pane aw-sort" aria-hidden={beat !== 0}><AiSort key={round} onDone={onSorted} /></div>

      <div className="aw-pane aw-setup" aria-hidden={beat !== 1}>
        <p className="aw-kicker">Building 1 · Chase unpaid invoices</p>
        <h4 className="aw-title">Set up once, on the tools you have.</h4>
        <ul className="aw-setup-list">{SETUP.map((r, i) => <li key={r.v} style={{ "--i": i } as CSSProperties}>
          <b>{r.k}</b><span>{r.v}</span><em>{r.done}</em>
        </li>)}</ul>
        <p className="aw-on" style={{ "--i": SETUP.length } as CSSProperties}><i aria-hidden="true" /> Switched on</p>
      </div>

      <div key={round} className="aw-pane aw-run" aria-hidden={beat !== 2}>
        <p className="aw-kicker">Running · this morning</p>
        <h4 className="aw-title">A little less chasing.</h4>
        <div className="aw-mail">
          <p className="aw-to"><span>To</span> Lakeway Apartments · Invoice 1042 · $1,840</p>
          <div className="aw-letter">
            <p>Hi Marcus,</p>
            <Typed go={beat === 2} done={reduced} />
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
    <p className="ff-note">Fern &amp; Field · Example build · made up for this page</p>
  </article>;
}
