import { Link } from "react-router-dom";
import { publishedLabel } from "../../data/siteMeta.mjs";
import LabMeta from "./LabMeta";
import M2Nav from "./M2Nav";
import SiteFooter from "./SiteFooter";
import { useReveal } from "./useReveal";
import PovThumb from "./PovThumb";
import { TypeCircle } from "./TypeMark";
import { ArticleHeader, ArticleBody, ArticleSection, Prose, Figure, type TocItem } from "./ArticleTemplate";
import "./madrona-v2.css";
import "./playbook.css";

// Current entry: The era of agentic operations (Essay). Built on the
// Product Thesis template (rail spreads with icon rows, numbered stages,
// byline, editorial close). The frame is the category shift; Madrona
// appears once, as evidence. Diagrams are the approved hq-pattern set.

const I = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

const P = {
  doc: "M7 3h7l5 5v13H7V3ZM14 3v5h5",
  clock: "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 7v5l3 3",
  monitor: "M4 5h16v11H4V5ZM9 20h6M12 16v4",
  person: "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c1.5-4 5-6 8-6s6.5 2 8 6",
  target: "M12 12m-8.2 0a8.2 8.2 0 1 0 16.4 0a8.2 8.2 0 1 0-16.4 0M12 12m-3.4 0a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0-6.8 0",
  clarity: "M12 5c5 0 8.5 3.5 9.5 7-1 3.5-4.5 7-9.5 7s-8.5-3.5-9.5-7c1-3.5 4.5-7 9.5-7ZM12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0",
  outcome: "M6 21V4M6 4.5h11l-2.2 3L17 10.5H6",
  key: "M15 9a4 4 0 1 0-5.6 3.7L4 18v2h3v-2h2v-2h2l1.3-1.3A4 4 0 0 0 15 9Z",
};

const SHIFT = [
  { icon: P.doc, tone: "sprout", strong: "One source of truth.", text: "Everything the business knows, in one place it owns." },
  { icon: P.clock, tone: "storefront", strong: "AI agents on a rhythm.", text: "They read, sort, rank, and prepare while you sleep." },
  { icon: P.monitor, tone: "layers", strong: "One surface.", text: "The operation, rendered live. No second backlog." },
  { icon: P.person, tone: "sprout", strong: "A human in charge.", text: "Sending, signing, and deciding stay yours." },
];

const CHANGES = [
  { icon: P.target, tone: "sprout", text: "Attention moves up a level: the day starts briefed, not chased" },
  { icon: P.clarity, tone: "storefront", text: "Nothing falls through: everything owed or waiting is visible" },
  { icon: P.outcome, tone: "layers", text: "The business compounds: every action writes back to the source of truth" },
  { icon: P.key, tone: "sprout", text: "The owner keeps the keys: plain text, readable, portable, yours" },
];

const STAGES = [
  { num: "01", title: "Manual", body: "The business runs on scattered tools and someone's memory. Status lives in the owner's head, and the morning starts with figuring out where things stand." },
  { num: "02", title: "Assisted", body: "AI helps individuals go faster: drafting, summarizing, answering. Useful, but the operation itself is unchanged, and nothing compounds." },
  { num: "03", title: "Agentic", body: "AI agents maintain the operation on a rhythm and brief the owner. People spend their attention on judgment, relationships, and the work only they can do." },
];

const START = [
  { icon: P.target, tone: "sprout", strong: "Pick the workflow that steals the most attention.", text: "Not the biggest one, the most repeated: the thing you redo every morning or keep in your head. That is where one agent pays for itself first." },
  { icon: P.monitor, tone: "storefront", strong: "Put one agent on it, and one card on a surface.", text: "The agent reads, sorts, and prepares on a rhythm; you get one place to see it and approve. Nothing acts outward without you." },
  { icon: P.outcome, tone: "layers", strong: "Name the payback before you build.", text: "Hours back, a faster reply, nothing dropped. If the first agent does not earn its keep in a few weeks, it does not get a second." },
];

const Arrow = () => (
  <svg viewBox="0 0 14 12" width="18" height="15" fill="none" aria-hidden="true"><path d="M1 6h11m0 0L8 2m4 4-4 4" stroke="currentColor" strokeWidth="1.2" /></svg>
);

const RAIL = [
  { time: "3:00 am", agent: "Nightly sweep", mode: "autonomous", doing: <>Scans the outside world for <b>new opportunities</b>, checks each one is still real, and files the worth-acting-on batch with a one-line reason each.</>, lands: ["a commit", "the morning batch"] },
  { time: "5:00 am", agent: "Morning pulse", mode: "autonomous", doing: <>Reads <b>email and calendar</b>: replies that arrived, meetings today, anything gone stale. Refreshes the ranked priorities before the day starts.</>, lands: ["priorities", "owed-by-you list"] },
  { time: "8:30 am", agent: "Daily brief", mode: "10 minutes, together", doing: <>One decision surface: <b>what changed overnight, what to approve, today's top three</b>. Decisions made here fan out into prepared work.</>, lands: ["today's moves", "send queue"] },
  { time: "all day", agent: "Capture", mode: "voice, phone, any session", doing: <>Say it once and it is <b>filed where it belongs</b>: a task, a lead, a supply order. Nothing lives in your head or a sticky note.</>, lands: ["the right list", "a commit"] },
  { time: "Monday", agent: "Weekly sync", mode: "20 minutes, weekly", doing: <>The conductor: <b>what moved, what slipped, what is owed</b>, one needle-mover per area. Keeps every part of the business visibly green, yellow, or red.</>, lands: ["track status", "scoreboard"] },
];

const TOC: TocItem[] = [
  { id: "the-shift", label: "The shift" },
  { id: "the-pattern", label: "The pattern, drawn" },
  { id: "the-rhythm", label: "The rhythm" },
  { id: "what-changes", label: "What changes" },
  { id: "where-businesses-are", label: "Evolution over revolution" },
  { id: "how-to-start", label: "How to start" },
  { id: "the-schematic", label: "For the technically curious" },
  { id: "how-we-know", label: "How we know" },
];

export default function MadronaV2AgenticNote() {
  useReveal();

  return (
    <div className="m2 art">
      <LabMeta title="The era of agentic operations · Thinking" />
      <M2Nav active="resources" />
      <main id="main">

      <div className="art-wrap">
        <ArticleHeader
          kicker="A point of view"
          typeMark={<TypeCircle type="Essay" />}
          author="Charlie Koch"
          meta={["6 min read", publishedLabel("/thinking/the-era-of-agentic-operations")]}
          title="The era of agentic operations."
          standfirst="A business used to run on scattered tools and someone's memory. It can now run on one source of truth and a handful of AI agents on a rhythm, with a person firmly in charge. The change is not AI doing your work. It is your operation briefing you, so your attention goes to deciding."
          toc={TOC}
          visual={<div className="art-head-plate"><div className="m2-pov-plate"><PovThumb motif="flow" /></div></div>}
        />
        <ArticleBody share={{ title: "The era of agentic operations", href: "/thinking/the-era-of-agentic-operations" }}>
          <ArticleSection id="the-shift" num="1" eyebrow="The shift" title="Most businesses run on tool sprawl. The agentic version inverts it.">
            <Prose>
              <p>A task app, a spreadsheet, an inbox, and the owner's head stitching them together. That is the operating system of most small companies, and it taxes the scarcest thing they have: attention.</p>
              <p>Agentic AI applied to operations replaces the stitching, not the people.</p>
            </Prose>
            <Figure>
              <ul className="m2-th4-rows">
                {SHIFT.map((s) => (
                  <li key={s.strong}>
                    <span className="m2-ab4-ico m2-ab4-ico--square" data-tone={s.tone}><I d={s.icon} /></span>
                    <p><strong>{s.strong}</strong> <span>{s.text}</span></p>
                  </li>
                ))}
              </ul>
            </Figure>
          </ArticleSection>

          <ArticleSection id="the-pattern" num="2" eyebrow="The pattern, drawn" title="Five stages, one loop. Every arrow is a commit.">
            <Prose>
              <p>The boundary matters: the agents never act outward on their own. They read, sort, rank, and prepare. Sending, signing, and deciding stay human.</p>
            </Prose>
            <Figure>
              <div className="m2-pb-board">
                <div className="m2-hq-loop">
                  <div className="m2-hq-stage">
                    <div className="num">1</div>
                    <div className="name">Capture</div>
                    <div className="m2-hq-card">
                      <div className="m2-hq-rows">
                        <div className="row"><div className="m2-hq-what">Voice and phone<small>one sentence, filed for you</small></div></div>
                        <div className="row"><div className="m2-hq-what">Any work session<small>notes land where they belong</small></div></div>
                        <div className="row"><div className="m2-hq-what">Email and calendar<small>swept automatically</small></div></div>
                      </div>
                    </div>
                  </div>
                  <div className="m2-hq-conn"><Arrow /></div>
                  <div className="m2-hq-stage">
                    <div className="num">2</div>
                    <div className="name">Source of truth</div>
                    <div className="m2-hq-card mind">
                      <div className="t">the operation <small>· git</small></div>
                      <div className="m2-hq-file">strategy.md <span>how to decide</span></div>
                      <div className="m2-hq-file">the-work.md <span>everything live</span></div>
                      <div className="m">Machine-kept blocks inside:</div>
                      <div className="m2-hq-chips"><i>Priorities, ranked</i><i>Track status</i><i>Owed by you</i><i>Scoreboard</i></div>
                    </div>
                  </div>
                  <div className="m2-hq-conn"><Arrow /></div>
                  <div className="m2-hq-stage">
                    <div className="num">3</div>
                    <div className="name">Routines</div>
                    <div className="m2-hq-card">
                      <div className="m2-hq-rows">
                        <div className="row"><span className="m2-hq-when">3:00a</span><div className="m2-hq-what">Nightly sweep<small>finds new opportunities</small></div></div>
                        <div className="row"><span className="m2-hq-when">5:00a</span><div className="m2-hq-what">Morning pulse<small>reads inbox and calendar</small></div></div>
                        <div className="row"><span className="m2-hq-when">daily</span><div className="m2-hq-what">Daily brief<small>one decision surface</small></div></div>
                        <div className="row"><span className="m2-hq-when">weekly</span><div className="m2-hq-what">Weekly sync<small>the conductor</small></div></div>
                      </div>
                    </div>
                  </div>
                  <div className="m2-hq-conn"><Arrow /></div>
                  <div className="m2-hq-stage">
                    <div className="num">4</div>
                    <div className="name">Surface</div>
                    <div className="m2-hq-helm">
                      <div className="bar">COMMAND CENTER</div>
                      <div className="hero"><i>Today's three moves</i><em>ranked by strategy, with the why</em></div>
                      <div className="r"><span className="dot" />Send the proposal</div>
                      <div className="r"><span className="dot" />Reply to the customer</div>
                      <div className="r"><span className="dot" />Decide on the batch</div>
                    </div>
                    <div className="desc">The source of truth, rendered live. No second backlog to maintain.</div>
                  </div>
                  <div className="m2-hq-conn"><Arrow /></div>
                  <div className="m2-hq-stage">
                    <div className="num">5</div>
                    <div className="name">You act</div>
                    <div className="m2-hq-act">
                      <div className="t">The person stays the decider</div>
                      <div className="m">Agents prepare and tee up. <b>A human sends, signs, and decides.</b> The system exists to make acting easy.</div>
                    </div>
                  </div>
                </div>
                <div className="m2-hq-return"><span>Every action writes back to the source of truth, so tomorrow starts smarter</span></div>
              </div>
              <p className="m2-pb-figcap">One example of what the next iteration of an agentic business can look like. There will be many shapes; this is the one we run every day.</p>
            </Figure>
          </ArticleSection>

          <ArticleSection id="the-rhythm" num="3" eyebrow="The rhythm" title="The system works while you sleep and briefs you when you sit down.">
            <Prose>
              <p>This is what AI workflow automation looks like when it serves attention instead of replacing people: a day in an operation that prepares itself.</p>
            </Prose>
            <Figure>
              <div className="m2-pb-board">
                <div className="m2-hq-rail">
                  {RAIL.map((r) => (
                    <div key={r.agent} style={{ display: "contents" }}>
                      <div className="left"><div className="time">{r.time}</div><div className="agent">{r.agent}</div><div className="mode">{r.mode}</div></div>
                      <div className="right">
                        <div className="doing">{r.doing}</div>
                        <div className="m2-hq-lands"><span className="lbl">Lands in</span><div className="m2-hq-chips">{r.lands.map((l) => <i key={l}>{l}</i>)}</div></div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="m2-hq-railfoot">
                  <span className="spine" />
                  <p><b>The spine is one source of truth.</b> A command surface renders it live. Agents propose; the owner decides and sends. Every action commits back, so the operation compounds.</p>
                </div>
              </div>
            </Figure>
          </ArticleSection>

          <ArticleSection id="what-changes" num="4" eyebrow="What changes" title="The point is not automation. It is attention.">
            <Prose>
              <p>Automation is the mechanism. The outcome is a different relationship between the owner and the operation.</p>
            </Prose>
            <Figure>
              <ul className="m2-th4-rows">
                {CHANGES.map((c) => (
                  <li key={c.text}>
                    <span className="m2-ab4-ico m2-ab4-ico--square" data-tone={c.tone}><I d={c.icon} /></span>
                    <p>{c.text}</p>
                  </li>
                ))}
              </ul>
            </Figure>
          </ArticleSection>

          <ArticleSection id="where-businesses-are" num="5" title="Evolution over revolution">
            <Prose>
              <p>No business needs to leap to the end state. The market is in transition, and the honest opportunity is to move one meaningful stage forward from wherever an operation is today.</p>
            </Prose>
            <Figure>
              <ol className="m2-ab4-cols m2-th4-stages">
                {STAGES.map((s) => (
                  <li key={s.num}>
                    <p className="m2-th-stage-num">{s.num}</p>
                    <h3>{s.title}</h3>
                    <p>{s.body}</p>
                  </li>
                ))}
              </ol>
            </Figure>
          </ArticleSection>

          <ArticleSection id="how-to-start" num="6" eyebrow="How to start" title="One workflow, one agent, one card, one number.">
            <Prose>
              <p>You do not migrate a business to this. You take a single painful, repeatable workflow, give it a rhythm, and prove the payback before adding the next one.</p>
              <p>It is the smallest honest version of the pattern, and it is how every engagement we take begins.</p>
            </Prose>
            <Figure>
              <ul className="m2-th4-rows">
                {START.map((s) => (
                  <li key={s.strong}>
                    <span className="m2-ab4-ico m2-ab4-ico--square" data-tone={s.tone}><I d={s.icon} /></span>
                    <p><strong>{s.strong}</strong> <span>{s.text}</span></p>
                  </li>
                ))}
              </ul>
            </Figure>
          </ArticleSection>

          <ArticleSection id="the-schematic" num="7" eyebrow="For the technically curious" title="Five components, one bus.">
            <Prose>
              <p>The source of truth is the bus: every component reads it and writes it through plain git commits. No proprietary database, no lock-in, no black box.</p>
            </Prose>
            <Figure>
              <div className="m2-pb-board m2-pb-bp">
                <div className="m2-pb-bpgrid">
                  <div className="m2-pb-plate" style={{ gridColumn: 1, gridRow: 1 }}>
                    <span className="pnum">02 CAPTURE</span>
                    <h4>Inputs</h4>
                    <ul><li>voice / phone shortcut</li><li>any work session</li><li>email + calendar sweep</li></ul>
                  </div>
                  <div className="m2-pb-wire" style={{ gridColumn: 2, gridRow: 1 }}><span>capture()</span><i>→</i></div>
                  <div className="m2-pb-plate core" style={{ gridColumn: 3, gridRow: "1 / span 3", alignSelf: "center" }}>
                    <span className="pnum">01 SOURCE OF TRUTH</span>
                    <h4>the operation · git repository</h4>
                    <ul>
                      <li>strategy.md&nbsp;&nbsp;// judgment: weights, heuristics</li>
                      <li>the-work.md&nbsp;&nbsp;// everything live, one file</li>
                      <li>generated blocks: priorities · tracks · owed · scoreboard</li>
                      <li>plain markdown. diffable. yours.</li>
                    </ul>
                  </div>
                  <div className="m2-pb-wire" style={{ gridColumn: 4, gridRow: 1 }}><span>renders</span><i>→</i></div>
                  <div className="m2-pb-plate" style={{ gridColumn: 5, gridRow: 1 }}>
                    <span className="pnum">04 SURFACE</span>
                    <h4>Command center</h4>
                    <ul><li>renders the source live</li><li>ranked hero + track lights</li><li>capture + approve from phone</li></ul>
                  </div>
                  <div className="m2-pb-plate" style={{ gridColumn: 1, gridRow: 3 }}>
                    <span className="pnum">03 ROUTINES</span>
                    <h4>Agents on a rhythm</h4>
                    <ul><li>03:00 nightly sweep</li><li>05:00 morning pulse</li><li>daily brief · weekly sync</li></ul>
                  </div>
                  <div className="m2-pb-wire" style={{ gridColumn: 2, gridRow: 3 }}><span>read + write</span><i>→</i></div>
                  <div className="m2-pb-wire" style={{ gridColumn: 4, gridRow: 3 }}><span>tees up</span><i>→</i></div>
                  <div className="m2-pb-plate dark" style={{ gridColumn: 5, gridRow: 3 }}>
                    <span className="pnum">05 OPERATOR</span>
                    <h4>The human</h4>
                    <ul><li>decides, signs, sends</li><li>agents never act outward alone</li></ul>
                  </div>
                </div>
                <div className="m2-pb-bpreturn"><i>↩</i><span>05 → 01: every operator action commits back, so the operation compounds</span></div>
                <div className="m2-pb-bpnote"><span>fig. 1 · the agentic operations pattern</span><span>rev 2026-08</span></div>
              </div>
            </Figure>
          </ArticleSection>

          <ArticleSection id="how-we-know" num="8" eyebrow="How we know" title="We sell what we run.">
            <Prose>
              <p>The diagrams above are not a concept. They are how Madrona runs, every day: this exact pattern, with a surface called Helm as the command center. It scales down honestly: it works for a small business the same way it works for a studio.</p>
              <p>The first step is the one above: a single agent on a single workflow, with visible payback before anything grows.</p>
              <p>The ground level is public too. The plain-text operating system our studio runs on is <a href="https://github.com/Madrona-Product-Studio/madrona-open/tree/main/plugins/operating-system" target="_blank" rel="noopener noreferrer">open source</a>: read it, fork it, make it yours.</p>
            </Prose>
            <div className="m2-th-close-links">
              <a className="m2-text-link" href="https://github.com/Madrona-Product-Studio/madrona-open/tree/main/plugins/operating-system" target="_blank" rel="noopener noreferrer">Fork the operating system we run on <span aria-hidden="true">→</span></a>
              <Link className="m2-text-link" to="/services#operations-and-ai">Our Operations and AI services <span aria-hidden="true">→</span></Link>
              <Link className="m2-text-link" to="/connect">Tell us about your project <span aria-hidden="true">→</span></Link>
            </div>
          </ArticleSection>
        </ArticleBody>
      </div>

      </main>

      <SiteFooter cta={false} />
    </div>
  );
}
