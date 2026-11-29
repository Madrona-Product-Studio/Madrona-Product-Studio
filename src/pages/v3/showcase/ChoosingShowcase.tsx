// The homepage's two "choosing" windows (2026-11-22, Charlie: the hard part
// is not the AI, it is knowing where to point it). Each shows the choice
// being made, with the reasons for what was left out, because the things we
// talk someone out of are the part nobody else shows.
//
//   OpportunityList   twelve things AI could do for an organization, plotted by
//                     what each gives back against what it takes, three kept
//   FirstVersion      a product idea taken into the real world in five steps:
//                     customer insight, competitive read, vision, first
//                     version, in real hands (Charlie: show the product work,
//                     and make it exciting, not only a cut list)
//
// Each window carries three examples as tabs, so a visitor can find the one
// closest to their own project (Charlie, same day: "I want people to see
// their projects in these buckets"). The homepage rail beside each window
// lists the same three as "Sounds like you?" and drives the same tab, so the
// tab state lives in the page (HomeV3) and comes in as props.
//
// All are examples, labeled as such, like the week window.
//
// Motion (Charlie picked both from a side-by-side study, 2026-11-22; rules
// from madrona-motion). The map plays "crossed off": twelve equal dots, nine
// ruled out one at a time while the count runs down, then the three are
// numbered. The idea window is "the stage": one step at a time, each with its
// own picture, walking itself through the five steps once and resting on the
// last. Both wait until they are on screen, replay when the visitor picks
// another example, and are written "from": the resting styles are the
// finished frame, so reduced motion, no-JS, and a still all show it settled.
// Transform, opacity, and color only.
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { WeekShowcase, type Job } from "./WeekShowcase";
import "./brand.css";
import "./choosing.css";

type Item = { what: string; why: string };
type Pick = { active: number; onChange: (index: number) => void };

// The window chrome with a tab strip (the BrandShowcase pattern, without its
// autoplay). Arrow keys move between tabs.
function TabWindow({ id, label, tabs, active, onChange, children }: Pick & { id: string; label: string; tabs: string[]; children: ReactNode }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKeyDown = (event: KeyboardEvent) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (active + step + tabs.length) % tabs.length;
    onChange(next);
    refs.current[next]?.focus();
  };
  return <article className="v3-artifact bsc ch-panel">
    <header className="bsc-bar">
      <span className="bsc-dots" aria-hidden="true"><i /><i /><i /></span>
      <div className="bsc-tabs" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
        {tabs.map((tab, index) => <button key={tab} ref={el => { refs.current[index] = el; }} type="button" role="tab"
          id={`${id}-tab-${index}`} aria-controls={`${id}-panel`} aria-selected={index === active} tabIndex={index === active ? 0 : -1}
          className={index === active ? "is-active" : undefined} onClick={() => onChange(index)}>{tab}</button>)}
      </div>
    </header>
    <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`}>{children}</div>
  </article>;
}

function CutList({ items }: { items: Item[] }) {
  return <ul className="ch-cut">{items.map(item => <li key={item.what}><s>{item.what}</s><em>{item.why}</em></li>)}</ul>;
}

// ---- For your business: twelve ideas, three worth doing ----

type Org = { tab: string; who: string; keep: Item[]; cut: Item[] };

const ORGS: Org[] = [
  {
    tab: "Service business", who: "A six-person service business",
    keep: [
      { what: "Chase unpaid invoices", why: "Six hours a week, and the same three steps every time." },
      { what: "Draft replies to new inquiries", why: "The answers already live in your price sheet. You approve each one." },
      { what: "Write the Friday summary", why: "Nobody has time to write it. Everybody wants to read it." },
    ],
    cut: [
      { what: "Write your social posts", why: "Your voice is why people follow you." },
      { what: "Produce estimates on its own", why: "A wrong number costs more than the hour it saves." },
      { what: "Answer the phone", why: "Customers call to talk to you." },
      { what: "Replace the bookkeeper", why: "No. Give her the invoice chaser instead." },
      { what: "A custom app for the crew", why: "A shared checklist does this for free." },
      { what: "Forecast next season", why: "Two years of records is not enough yet. Ask again later." },
      { what: "Reply to every review", why: "You get four a month. Write them yourself." },
      { what: "Summarize every meeting", why: "You have one meeting." },
      { what: "Schedule the crew", why: "The calendar you have already works." },
    ],
  },
  {
    tab: "Nonprofit", who: "A community nonprofit with eight staff",
    keep: [
      { what: "Answer staff questions from your own documents", why: "Five years of procedures nobody can find. Now anyone can ask." },
      { what: "Translate signs and handouts", why: "Many languages at the front desk. A speaker checks each one." },
      { what: "Draft the weekly volunteer note", why: "The same details every week, retyped by hand." },
    ],
    cut: [
      { what: "A chatbot for the people you serve", why: "They came for a person. Keep the person." },
      { what: "Decide who qualifies", why: "Never. That decision stays with staff." },
      { what: "Write grant applications start to finish", why: "Funders can tell. First drafts only." },
      { what: "Replace the intake form", why: "The form is fine. The line is the problem." },
      { what: "Predict next month’s demand", why: "Your records live in four places. Fix that first." },
      { what: "Work from client records", why: "Private records stay out until the rules are written." },
      { what: "Post to social media on its own", why: "One good photo a week from a volunteer does more." },
      { what: "Score volunteers", why: "No." },
      { what: "A custom volunteer app", why: "A text the day before does most of it." },
    ],
  },
  {
    tab: "Shop or maker", who: "A small shop that sells online and in person",
    keep: [
      { what: "Answer the same five customer questions", why: "Shipping, sizing, returns. Drafted from your policies, sent after you approve." },
      { what: "Write product listings from your notes", why: "You know the product. It handles the typing." },
      { what: "Bring back people who bought once", why: "A reminder when they are likely to be running low." },
    ],
    cut: [
      { what: "AI product photos", why: "Customers return what does not match the picture." },
      { what: "Prices that change on their own", why: "Your regulars will notice, and mind." },
      { what: "A recommendation engine", why: "You have forty products. A good menu does it." },
      { what: "Auto-reply to complaints", why: "A complaint is when a person matters most." },
      { what: "Forecast inventory", why: "One more season of sales first." },
      { what: "A chatbot on every page", why: "A clear shipping page answers most of it." },
      { what: "Generate the newsletter", why: "People subscribed to hear from you." },
      { what: "Translate the whole store", why: "Check where your orders come from first." },
      { what: "Rebuild on a new platform", why: "The store works. Fix checkout instead." },
    ],
  },
];

const css = (vars: Record<string, string | number>) => vars as CSSProperties;
const prefersReduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// True while the element is on screen (and always, where there is no observer).
function useOnScreen<T extends Element>(threshold: number) {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) { const t = setTimeout(() => setOn(true), 0); return () => clearTimeout(t); }
    const io = new IntersectionObserver(entries => setOn(entries.some(e => e.isIntersecting)), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, on] as const;
}

// Where the twelve sit on the map: x is how hard it is to set up, y is how
// much time it gives back (0 to 1). The three kept sit in the "start here"
// corner; the rest are placed to read as a believable spread, not as data.
const KEEP_AT: [number, number][] = [[0.13, 0.80], [0.29, 0.66], [0.10, 0.50]];
const CUT_AT: [number, number][] = [[0.60, 0.84], [0.84, 0.70], [0.58, 0.40], [0.72, 0.50], [0.92, 0.36], [0.38, 0.22], [0.62, 0.20], [0.20, 0.14], [0.82, 0.10]];
const at = ([x, y]: [number, number], i: number) => css({ left: `${x * 100}%`, bottom: `${y * 100}%`, "--i": i });
// One example's map and lists. Keyed by the active tab, so picking another
// example starts a fresh count.
function OrgBody({ org, compact = false, onDone }: { org: Org; compact?: boolean; onDone?: () => void }) {
  const [ref, on] = useOnScreen<HTMLDivElement>(0.35);
  const [reduced] = useState(prefersReduced);
  const [started, setStarted] = useState(false);
  const [struck, setStruck] = useState(0);
  const [all, setAll] = useState(false);
  const total = org.keep.length + org.cut.length;

  // Start once, the first time it is seen. The count is driven by the dots
  // themselves: each one that finishes crossing out takes one off the list,
  // so the number can never run ahead of or behind the picture.
  useEffect(() => {
    if (reduced || started || !on) return;
    const t = setTimeout(() => setStarted(true), 0);
    return () => clearTimeout(t);
  }, [on, reduced, started]);

  const left = reduced ? org.keep.length : total - struck;
  const done = left === org.keep.length;
  // Tell a parent when the sort has settled (the AI door's one-window story).
  useEffect(() => { if (done && onDone) { const t = setTimeout(onDone, 0); return () => clearTimeout(t); } }, [done, onDone]);
  const shown = all ? org.cut : org.cut.slice(0, 3);
  return <div ref={ref} className={reduced ? undefined : `ch-anim${started ? "" : " is-hold"}`}>
    <div className="ch-head">
      <strong>Twelve ideas, sorted</strong>
      <span aria-live="off">{done ? <><b>{left} worth doing</b> · {org.cut.length} not yet, or not ever</> : <b>{left} still on the list</b>}</span>
    </div>
    <div className="ch-sorted">
    <div className="ch-map" role="img" aria-label="The twelve ideas plotted by how much time each gives back against how hard it is to set up. Three sit in the start-here corner.">
      <span className="ch-map-y">More time back</span>
      <span className="ch-map-x">Harder to set up</span>
      <div className="ch-map-plot">
        <span className="ch-zone"><b>Start here</b></span>
        <span className="ch-zone-later">Later</span>
        <span className="ch-zone-skip">Skip</span>
        {CUT_AT.map((p, i) => <i key={i} className="ch-dot is-cut" style={at(p, i)} onAnimationEnd={() => setStruck(n => Math.min(n + 1, org.cut.length))} />)}
        {KEEP_AT.map((p, i) => <i key={i} className="ch-dot is-keep" style={at(p, i)}>{i + 1}</i>)}
      </div>
    </div>
    <ol className="ch-keep">
      {org.keep.map((item, i) => <li key={item.what} style={css({ "--i": i })}>
        <span className="ch-n" aria-hidden="true">{i + 1}</span>
        <span className="ch-body"><strong>{item.what}</strong><em>{item.why}</em></span>
      </li>)}
    </ol>
    </div>
    {compact
      ? <div className="ch-cut-wrap">
          {all && <CutList items={org.cut} />}
          {!all && <button type="button" className="ch-more" onClick={() => setAll(true)}>See the {org.cut.length} we crossed off, and why <span aria-hidden="true">+</span></button>}
        </div>
      : <div className="ch-cut-wrap">
          <CutList items={shown} />
          {!all && <button type="button" className="ch-more" onClick={() => setAll(true)}>And {org.cut.length - shown.length} more we talked them out of <span aria-hidden="true">+</span></button>}
        </div>}
  </div>;
}

export function OpportunityList({ active, onChange }: Pick) {
  const org = ORGS[active];
  return <TabWindow id="ch-org" label="Example organizations" tabs={ORGS.map(o => o.tab)} active={active} onChange={onChange}>
    <OrgBody key={active} org={org} />
    <p className="ch-note">{org.who} · Illustrative example</p>
  </TabWindow>;
}

// The service-business sort on its own, for the door 01 motion preview.
export function AiSort({ onDone }: { onDone?: () => void }) {
  return <OrgBody org={ORGS[0]} compact onDone={onDone} />;
}

// ---- The AI integration story, in one column (Charlie, 2026-11-28) ----
// First the sort (twelve ideas, three worth doing), then the same three jobs
// running in an ordinary week, one waiting for a person. The week's jobs are
// the three picks, so the second window reads as the output of the first.
const STORY_WEEK: Job[] = [
  { day: "Mon", title: "Unpaid invoices chased", detail: "Reminders sent from the job log", working: "Sending…", done: "Sent" },
  { day: "Tue", title: "New inquiries answered", detail: "Drafted from your price sheet", working: "Replying…", done: "Replied" },
  { day: "Wed", title: "An inquiry that needs a custom quote", detail: "Drafted. Yours to approve.", working: "Drafting…", done: "Needs you", needsYou: true },
  { day: "Fri", title: "Friday summary written", detail: "Sales, bookings, what changed", working: "Writing…", done: "Ready" },
];

export function AiStory() {
  const org = ORGS[0];
  return <div className="ai-story">
    <p className="ai-story-step">The first conversation</p>
    <article className="v3-artifact ch-panel ai-story-pick" aria-label="Twelve ideas sorted to three worth doing">
      <OrgBody org={org} compact />
      <p className="ch-note">{org.who} · Illustrative example</p>
    </article>
    <p className="ai-story-step">Every week after</p>
    <WeekShowcase jobs={STORY_WEEK} />
  </div>;
}

// ---- For your idea: from a rough idea to a product in real hands ----

type Idea = {
  tab: string; who: string; idea: string;
  insight: { big: string; quotes: [string, string, string] };
  market: { big: string; axis: [string, string]; exists: [string, string, string] };
  vision: { line: string; now: string; next: string; later: string };
  build: { big: string; sub: string; cta: string };
  live: { big: string; sub: string; rows: [string, string][] };
};

const IDEAS: Idea[] = [
  {
    tab: "My business", who: "A sailing school owner",
    idea: "An app that runs my whole sailing school: bookings, instructors, lesson plans, student progress.",
    insight: { big: "Parents booking a first lesson, on a phone, the night before.", quotes: ["I just want to know there’s a spot on Saturday.", "Do I pay now or at the dock?", "What if it rains?"] },
    market: { big: "Nothing made for a school with four boats.", axis: ["Small schools", "Big fleets"], exists: ["Marina suites", "Booking tools", "Paper calendar"] },
    vision: { line: "The easiest way to get a first-timer on the water.", now: "Booking and a deposit", next: "Reminders and weather calls", later: "Instructors and lesson plans" },
    build: { big: "One page that takes a booking and a deposit.", sub: "Two weeks to build. Everything else waits until this has earned it.", cta: "Book and pay deposit" },
    live: { big: "Live for the spring season.", sub: "Then we watch what people do, and build the next thing from that.", rows: [["Sat 9:00 · two juniors", "Deposit paid"], ["Sat 1:00 · first-timer", "Deposit paid"], ["Sun 10:00 · family of three", "Deposit paid"]] },
  },
  {
    tab: "My startup", who: "A home inspector turned founder",
    idea: "Software for home inspectors like me: reports, scheduling, invoicing, a client portal.",
    insight: { big: "Solo inspectors who write reports at the kitchen table after dinner.", quotes: ["The inspection is an hour. The report is three.", "I retype the same roof paragraph every week.", "My photos are on one thing and my notes on another."] },
    market: { big: "Nothing that starts from your photos.", axis: ["Starts from photos", "Starts from forms"], exists: ["Big platforms", "Report templates", "Word and a camera roll"] },
    vision: { line: "The report is done before you leave the driveway.", now: "Photos and notes in, report out", next: "Your own wording, remembered", later: "Scheduling and invoicing" },
    build: { big: "Photos and notes in, a finished report out.", sub: "Proved on your own inspections first. Everything else waits until this has earned it.", cta: "Build the report" },
    live: { big: "Used on your next ten inspections.", sub: "Then shown to five inspectors you know, and built on from what they say.", rows: [["Monday · two-story, 1978", "Report sent from the driveway"], ["Tuesday · condo", "Report sent from the driveway"], ["Thursday · farmhouse", "Sent the same afternoon"]] },
  },
  {
    tab: "My community", who: "A neighborhood tool library",
    idea: "An app for our tool library: a catalog, reservations, late fees, messaging, a map.",
    insight: { big: "Neighbors who need a tile saw once a year and would rather not ask twice.", quotes: ["I never know what you have.", "Who has the ladder right now?", "I’d lend mine if it came back."] },
    market: { big: "Nothing sized for one street.", axis: ["One street", "A whole city"], exists: ["Library software", "Rental shops", "The group chat"] },
    vision: { line: "Borrowing a tool is as easy as texting a neighbor.", now: "A shared list with a borrow button", next: "A nudge when it is due back", later: "Reservations and a map" },
    build: { big: "A shared list of tools, each with a borrow button.", sub: "A weekend to build. If neighbors will not use a list, they will not use an app.", cta: "Borrow" },
    live: { big: "On the neighborhood list by the weekend.", sub: "If people borrow, it grows. If they do not, you found out in a week.", rows: [["Tile saw · borrowed", "Back Sunday"], ["Extension ladder · borrowed", "Back Friday"], ["Post-hole digger · returned", "Ready for the next person"]] },
  },
];

// The five steps: a plain name first, the discipline underneath.
const STEPS = [
  { name: "Who it is for", craft: "Customer insight" },
  { name: "What is out there", craft: "Competitive analysis" },
  { name: "What it should be", craft: "Vision and strategy" },
  { name: "The first version", craft: "Design and build" },
  { name: "In real hands", craft: "Launch and learn" },
];
const DWELL_MS = 4200;
// Where the three existing options and the gap sit on the small market map.
const EXISTS_AT: [number, number][] = [[0.86, 0.30], [0.62, 0.64], [0.40, 0.84]];

function Check() {
  return <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 8.4 7 10.8l4.6-5.3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function Scene({ idea, step }: { idea: Idea; step: number }) {
  if (step === 0) return <div className="ch-scene">
    <div><p className="ch-big">{idea.insight.big}</p><p className="ch-sub">We ask the people it is for before anything gets designed.</p></div>
    <div className="ch-quotes">{idea.insight.quotes.map(q => <q key={q}>{q}</q>)}</div>
  </div>;
  if (step === 1) return <div className="ch-scene">
    <div><p className="ch-big">{idea.market.big}</p><p className="ch-sub">We map what already exists, so you build into the gap and not into a crowd.</p></div>
    <div className="ch-land" role="img" aria-label={`What already exists: ${idea.market.exists.join(", ")}. The gap is at the ${idea.market.axis[0].toLowerCase()} end.`}>
      <span className="ch-land-axis"><b>{idea.market.axis[0]}</b><b>{idea.market.axis[1]}</b></span>
      {idea.market.exists.map((name, i) => <i key={name} className="ch-land-dot" style={css({ "--x": EXISTS_AT[i][0], "--y": EXISTS_AT[i][1], "--i": i })}><em>{name}</em></i>)}
      <i className="ch-land-gap" style={css({ "--x": 0.16, "--y": 0.26 })}><em>The gap</em></i>
    </div>
  </div>;
  if (step === 2) return <div className="ch-scene is-one">
    <p className="ch-vision">{idea.vision.line}</p>
    <ul className="ch-strategy"><li><b>Now</b>{idea.vision.now}</li><li><b>Next</b>{idea.vision.next}</li><li><b>Later</b>{idea.vision.later}</li></ul>
  </div>;
  if (step === 3) return <div className="ch-scene is-wide">
    <div><span className="ch-tag">Build first</span><p className="ch-big">{idea.build.big}</p><p className="ch-sub">{idea.build.sub}</p></div>
    <div className="ch-phone" aria-hidden="true"><i className="ch-phone-notch" /><b className="ch-w-title" /><b className="ch-w-line" /><b className="ch-w-line is-short" /><b className="ch-w-field" /><b className="ch-w-field" /><b className="ch-w-go">{idea.build.cta}</b></div>
  </div>;
  return <div className="ch-scene is-wide">
    <div><p className="ch-big">{idea.live.big}</p><p className="ch-sub">{idea.live.sub}</p></div>
    <ul className="ch-live">{idea.live.rows.map(([what, note], i) => <li key={what} style={css({ "--i": i })}><span><Check /></span>{what}<em>{note}</em></li>)}</ul>
  </div>;
}

// One idea's walk through the five steps. Keyed by the active tab, so picking
// another example starts the walk again. It advances when the line under the
// active step completes (the animation's end drives the state, so pausing the
// animation pauses the walk), holds while the pointer or focus is on the
// steps or it is off screen, and stops for good once the visitor picks a step
// or it reaches the last one.
function IdeaBody({ idea }: { idea: Idea }) {
  const [ref, on] = useOnScreen<HTMLDivElement>(0.4);
  const [reduced] = useState(prefersReduced);
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(true);
  const [held, setHeld] = useState(false);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const touring = auto && !reduced;
  const advance = () => { if (step < STEPS.length - 1) setStep(step + 1); else setAuto(false); };
  const choose = (index: number) => { setAuto(false); setStep(index); };
  const onKeyDown = (event: KeyboardEvent) => {
    const move = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!move) return;
    event.preventDefault();
    const next = (step + move + STEPS.length) % STEPS.length;
    choose(next);
    refs.current[next]?.focus();
  };
  return <div ref={ref} className={reduced ? "ch-still" : undefined}>
    <div className="ch-idea"><span>The idea</span><p>“{idea.idea}”</p></div>
    <div className="ch-rail" role="tablist" aria-label="The five steps" onKeyDown={onKeyDown}
      onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setHeld(false); }}>
      {STEPS.map((s, i) => <button key={s.name} ref={el => { refs.current[i] = el; }} type="button" role="tab" id={`ch-step-${i}`} aria-controls="ch-stage"
        aria-selected={i === step} tabIndex={i === step ? 0 : -1} className={i === step ? "is-on" : i < step ? "is-done" : undefined} onClick={() => choose(i)}>
        <i aria-hidden="true">{String(i + 1).padStart(2, "0")}</i><strong>{s.name}</strong><em>{s.craft}</em>
        {touring && i === step && <b key={step} className="ch-rail-fill" aria-hidden="true" style={{ animationDuration: `${DWELL_MS}ms`, animationPlayState: on && !held ? "running" : "paused" }} onAnimationEnd={advance} />}
      </button>)}
    </div>
    <div id="ch-stage" className="ch-stage" role="tabpanel" aria-labelledby={`ch-step-${step}`}><Scene key={step} idea={idea} step={step} /></div>
  </div>;
}

export function FirstVersion({ active, onChange }: Pick) {
  const idea = IDEAS[active];
  return <TabWindow id="ch-idea" label="Example ideas" tabs={IDEAS.map(i => i.tab)} active={active} onChange={onChange}>
    <IdeaBody key={active} idea={idea} />
    <p className="ch-note">{idea.who} · Illustrative example</p>
  </TabWindow>;
}
