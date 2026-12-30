import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Link } from "react-router-dom";
import { WindowBar } from "./ReadCard";
import { REPORT_READING, type OpportunityReportData, type MapItem } from "./opportunityEngine";
import { track } from "../../lib/analytics";
import "./opportunity-report.css";

// Area hue dot classes (money=copper, customers=stone, words=plum, glue=fir).
const AREA_HUE: Record<string, string> = {
  money: "is-copper",
  customers: "is-stone",
  words: "is-plum",
  glue: "is-fir",
};

// Built once per page load; the date on the report is the day it was made.
const TODAY_FULL = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

function MapItemRow({ item }: { item: MapItem }) {
  return (
    <li className="or-map-item">
      <span className={`or-dot ${AREA_HUE[item.area]}`} aria-hidden="true" />
      <span className="or-map-label">{item.label}</span>
      {item.proofLive && (
        <Link
          className="or-proof-live"
          to={item.proofHref}
          onClick={() => track("wts_proof_click", { chip: item.chip })}
        >
          live <span aria-hidden="true">→</span>
        </Link>
      )}
    </li>
  );
}

// Copy link with a fallback for browsers that refuse the Clipboard API:
// select the URL in a hidden field and use the old command.
async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the legacy path
  }
  try {
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(field);
    return ok;
  } catch {
    return false;
  }
}

export function CopyLink({ permalink }: { permalink: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    const ok = await copyText(permalink);
    setState(ok ? "copied" : "failed");
    track("wts_copy_link", { status: ok ? "copied" : "failed" });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2200);
  };
  return (
    <button type="button" onClick={copy} aria-live="polite">
      {state === "copied" ? "Link copied" : state === "failed" ? "Copy failed, select the address bar" : <>Copy link <span aria-hidden="true">⧉</span></>}
    </button>
  );
}

interface ReportProps {
  data: OpportunityReportData;
  // "hero" is the compact example on the home page: masthead, map, and the
  // first two moves in three columns.
  variant?: "full" | "hero";
  // The read's own URL; when present the foot offers Copy link and print
  // spells it out.
  permalink?: string;
  // The report's masthead (full variant): headline, one-line summary, and
  // the ref the page focuses on arrival.
  headline?: string;
  summary?: string;
  headingRef?: RefObject<HTMLHeadingElement | null>;
}

// A link out of the report. Section links (#job-...) load the page fresh so
// the browser lands on the section; everything else stays in the app.
function ResourceLink({ href, chip, children }: { href: string; chip: string; children: ReactNode }) {
  const onClick = () => track("wts_proof_click", { chip, to: href });
  const body = <>{children}{"\u00a0"}<span aria-hidden="true">→</span></>;
  return href.includes("#")
    ? <a href={href} onClick={onClick}>{body}</a>
    : <Link to={href} onClick={onClick}>{body}</Link>;
}

// The read as a report (2026-12-30). The earlier card told the visitor the
// same items three times (ranked moves, a sorted map, a tools list) under
// two headlines, with link labels that needed decoding. This is one
// document: a title and a sentence on how to read it, then numbered
// sections. Every step has the same shape (title, one sentence, at most two
// links) and nothing else. Three text styles: section heading, step title,
// body.
function ReadPlan({ data, permalink, headline, summary, headingRef }: Omit<ReportProps, "variant">) {
  const { moves, also, map, notes } = data;
  // Sections are numbered as they appear; absent ones don't leave a gap.
  let n = 1;
  const sectionNo = {
    also: also.length ? ++n : 0,
    yours: map.staysYours.length ? ++n : 0,
    notes: notes.length ? ++n : 0,
    reading: 0,
  };
  sectionNo.reading = ++n;
  return (
    <article className="v3-artifact or-card or-card--plan">
      {/* The sheet reads as a document you could save or send: a
          letterhead, a title block, numbered sections, a page footer. */}
      <div className="or-band">
        <a href="https://madronaproduct.com" aria-label="Madrona Product Studio, madronaproduct.com">
          <img src="/brand/madrona-frond-horizontal-reverse.svg" alt="Madrona Product Studio" />
        </a>
        <p>AI Opportunity Report<span>{TODAY_FULL}</span></p>
      </div>
      <header className="or-report-head">
        <h1 id="wts-r" ref={headingRef} tabIndex={-1}>{headline ?? data.title}</h1>
        {summary && <p className="or-body">{summary}</p>}
      </header>

      <section className="or-section">
        <h2><span>1</span>Where to start</h2>
        {moves.length > 0 ? (
          <ol className="or-steps">
            {moves.map(({ move }, i) => (
              <li key={move.chip} className={i === 0 ? "is-first" : undefined}>
                <span className="or-step-num" aria-hidden="true">{i + 1}</span>
                <div className="or-step-body">
                  {i === 0 && moves.length > 1 && <p className="or-flag">Start here</p>}
                  <h3 className="or-title">{move.headline}</h3>
                  <p className="or-body">{move.support}</p>
                  {move.resources.length > 0 && (
                    <ul className="or-links">
                      {move.resources.map((res) => (
                        <li key={res.href}><ResourceLink href={res.href} chip={move.chip}>{res.linkLabel}</ResourceLink></li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="or-body">Nothing urgent flagged. If the week changes, retake this in a month.</p>
        )}
      </section>

      {also.length > 0 && (
        <section className="or-section">
          <h2><span>{sectionNo.also}</span>For later</h2>
          <ul className="or-also">
            {also.map((item) => (
              <li key={item.chip}>
                <span className="or-body">{item.label}{item.afterStep ? <span className="or-quiet">, after step {item.afterStep}</span> : null}</span>
                <span className="or-body"><ResourceLink href={item.proofHref} chip={item.chip}>{item.proofLabel}</ResourceLink></span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {map.staysYours.length > 0 && (
        <section className="or-section">
          <h2><span>{sectionNo.yours}</span>What stays yours</h2>
          <p className="or-body">{map.staysYours.join(" ")}</p>
        </section>
      )}

      {notes.length > 0 && (
        <section className="or-section">
          <h2><span>{sectionNo.notes}</span>You also told us</h2>
          {notes.map((line) => <p key={line} className="or-body">{line}</p>)}
        </section>
      )}

      <section className="or-section">
        <h2><span>{sectionNo.reading}</span>Worth reading</h2>
        <ul className="or-links or-links--reading">
          {REPORT_READING.map((res) => (
            <li key={res.href}><ResourceLink href={res.href} chip="reading">{res.linkLabel}</ResourceLink></li>
          ))}
        </ul>
      </section>

      {/* Who made this and how to reach us: the report travels by email
          and PDF, so it has to carry that itself. */}
      <aside className="or-contact">
        <div>
          <h2>Want it set up for you?</h2>
          <p className="or-body">Madrona Product Studio is a small, senior product studio in the Pacific Northwest. We set up AI for owner-run businesses, starting with the first step in this report.</p>
        </div>
        <ul>
          <li><span>Web</span><a href="https://madronaproduct.com">madronaproduct.com</a></li>
          <li><span>Email</span><a href="mailto:hello@madronaproduct.com">hello@madronaproduct.com</a></li>
          <li><span>Start</span><a href="https://madronaproduct.com/connect">Tell us about your project</a></li>
        </ul>
      </aside>

      <footer className="or-page-foot">
        <span>Madrona Product Studio · <a href="https://madronaproduct.com">madronaproduct.com</a></span>
        <span>Built from your answers, {TODAY_FULL}</span>
        {permalink && <span className="or-print-url or-print-permalink">This report lives at {permalink}</span>}
      </footer>
    </article>
  );
}

export function OpportunityReport({ data, variant = "full", permalink, headline, summary, headingRef }: ReportProps) {
  if (variant !== "hero") return <ReadPlan data={data} permalink={permalink} headline={headline} summary={summary} headingRef={headingRef} />;
  const { map, moves, overall, title } = data;

  return (
    <article className="v3-artifact or-card or-card--hero" aria-label="Example read from the AI opportunity assessment">
      <WindowBar path="madronaproduct.com/ai-opportunities" note="example read" />

      <header className="or-head">
        <p className="or-kicker">AI opportunity assessment</p>
        <h2>{title}</h2>
        <p className="or-overall">
          <strong>{overall.grade}</strong> {overall.note}
        </p>
      </header>

      {(map.runsItself.length > 0 || map.amplified.length > 0) && (
        <section className="or-map">
          <h3>Your week, sorted</h3>
          {map.runsItself.length > 0 && (
            <div className="or-map-group">
              <p className="or-group-head">Runs itself</p>
              <ul className="or-map-list">
                {map.runsItself.map((item) => <MapItemRow key={item.chip} item={item} />)}
              </ul>
            </div>
          )}
          {map.amplified.length > 0 && (
            <div className="or-map-group">
              <p className="or-group-head">You, amplified</p>
              <ul className="or-map-list">
                {map.amplified.map((item) => <MapItemRow key={item.chip} item={item} />)}
              </ul>
            </div>
          )}
        </section>
      )}

      <section className="or-moves">
        <h3>Where to start</h3>
        {moves.length > 0 ? (
          <ol className="or-moves-list">
            {moves.slice(0, 2).map(({ rank, move }) => (
              <li key={move.chip} className={rank === "Now" ? "is-now" : undefined}>
                <span className="or-rank">{rank}</span>
                <div className="or-move-body">
                  <p className="or-move-head">{move.headline}</p>
                  {rank === "Now" && <p className="or-move-support">{move.support}</p>}
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="or-moves-pending">Nothing urgent flagged. If the week changes, retake this in a month.</p>
        )}
      </section>
    </article>
  );
}
