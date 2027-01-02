import { Link } from "react-router-dom";
import MadronaLogo from "./MadronaLogo";
import { track, ctaClick } from "../../lib/analytics";
import { openAsk } from "../../lib/ask";

const EMAIL = "hello@madronaproduct.com";
const CONTACT = "/connect";

function I({ d }: { d: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
}

const P = {
  chat: "M5 5h14a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H9l-4 3.5V6a1 1 0 0 1 1-1z",
  upload: "M12 15V4m0 0L8 8m4-4 4 4M5 16v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2",
  clock: "M12 12V8m0 4 2.5 2.5M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z",
  lock: "M7 10V8a5 5 0 0 1 10 0v2M6 10h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1Z",
  people: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-6 8a6 6 0 0 1 12 0M17 11a2.5 2.5 0 1 0 0-5M18 19a5 5 0 0 0-3-4.6",
  mail: "M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Zm0 1.5 8 5.5 8-5.5",
  clip: "M20 11.5 12 19.5a5 5 0 0 1-7-7l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7L9.4 16.6a1.6 1.6 0 0 1-2.3-2.3L15 6.4",
  arrow: "M5 12h13m-5-6 6 6-6 6",
};

// The closing ask, back in the dark rounded box joined to the footer
// (Charlie, 2026-09-30), carrying the simplified homepage close: one
// conversation, one button, and the three steps on the right, each with its
// line and its terms. 2026-10-06 (Charlie): the first call is free, a written
// quote is free, and a recommendations assessment (AI) is paid. 2026-10-12:
// booking removed; the note is the main button, email right beside it.
// 2026-11-28 (Charlie): cleaned up; the terms sit under each name, not as
// pills of three different widths.
const STEPS = [
  { n: "01", name: "Tell us about it", terms: "Free", line: "A short note on what you need. A person replies within two business days with a clear first move." },
  { n: "02", name: "A first look", terms: "Free, and yours to keep", line: "About two hours looking at your situation or idea together, ending in a written proposal with a fixed scope and price." },
  { n: "03", name: "Start small", terms: "Paid, only if it makes sense", line: "One scoped first project with its win named up front, like a first AI setup." },
];

export default function SiteFooter({ cta = true }: { cta?: boolean }) {
  return (
    <footer className="m2-fc" aria-label="Contact and site footer">
      {cta && (
        <div className="m2-fc-cta m2-fc-cta--solo">
          <div className="m2-fc-half m2-fc-talk">
            <div className="m2-fc-solo-inner fc-close">
              <div>
                <p className="fc-kicker">Get started</p>
                <h2>Tell us what you’re <span>working on.</span></h2>
                <p>Where the friction is, or what you’d like to exist next. A person reads every note and replies within two business days.</p>
                <div className="fc-actions">
                  <Link className="m2-fc-btn" to={CONTACT} onClick={ctaClick("Tell us about your project", CONTACT, "footer")}>Tell us about your project <I d={P.arrow} /></Link>
                  <a className="fc-alt" href={`mailto:${EMAIL}`} onClick={() => track("email_click", { source: "footer-box" })}>or email {EMAIL}</a>
                </div>
              </div>
              <ol className="fc-steps" aria-label="How it starts">{STEPS.map(s => <li key={s.n}><span>{s.n}</span><div><strong>{s.name}</strong><em>{s.terms}</em><p>{s.line}</p></div></li>)}</ol>
            </div>
          </div>
        </div>
      )}

      <div className="m2-fc-foot">
        <div className="m2-fc-foot-main">
          <Link className="m2-fc-logo" to="/" aria-label="Madrona Product Studio home"><MadronaLogo variant="horizontal" decorative /></Link>
          {/* Same vocabulary as the header nav, plus the two footer-only doors. */}
          <nav className="m2-fc-nav" aria-label="Footer">
            <Link to="/services">Services</Link>
            <Link to="/apps">Apps</Link>
            <Link to="/resources">Resources</Link>
            <Link to="/about">About</Link>
            <Link to="/ai-opportunities">AI assessment</Link>
            <Link to="/connect">Contact</Link>
            <button type="button" className="m2-fc-ask" onClick={() => openAsk(undefined, { source: "footer" })}>Ask a question</button>
          </nav>
          <div className="m2-fc-contact">
            <a href={`mailto:${EMAIL}`} onClick={() => track("email_click", { source: "footer" })}>{EMAIL}</a>
          </div>
        </div>
        <div className="m2-fc-foot-legal">
          <span>© 2027 Madrona Product Studio</span><span>Based in the beautiful PNW</span>
        </div>
      </div>
    </footer>
  );
}
