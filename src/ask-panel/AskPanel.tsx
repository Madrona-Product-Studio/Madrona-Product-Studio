// The Ask panel (concept E): a question, answered. Self-contained: no site
// imports. Everything a site supplies comes in as props (see README.md).
//
// It has no launcher. A page opens it through the handle:
//   const ask = useRef<AskPanelHandle>(null);
//   <AskPanel ref={ask} endpoint="/api/ask" starters={[…]} />
//   ask.current?.open({ source: "hero" })
//
// On send ("Travel") the visitor's words leave the field, cross the panel and
// land as the heading, and the field moves to the bottom. The panel's top
// edge never moves. Every animation can be finished at once when the visitor
// acts again, and under reduced motion none run.
//
// placement="dock" is the same panel as a drawer at the bottom right (a
// bottom sheet on a phone): not modal on a wide screen, the field at the
// bottom from the start, and it is the BOTTOM edge that never moves.
import { forwardRef, useCallback, useEffect, useId, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { ASK_COPY, type AskCopy } from "./copy";
import { linksIn, parseAnswer, plainAnswer, type AnswerBlock } from "./parseAnswer";
import { useAskConversation, type AskErrors, type AskEvent, type AskTurn } from "./useAskConversation";
import "./ask-panel.css";

/** A page an answer may name as its source. Only links found here are ever shown. */
export type AskPlace = {
  /** The path, with its #section when it has one: "/services" or "/guide#costs". */
  href: string;
  /** The page's name as the source line shows it. */
  title: string;
  /** A one-word label after the name: "Guide", "Demo", "Page". */
  kind: string;
  /** One line about the page; used to match it while the visitor types. Leave out for a section. */
  line?: string;
};

export type AskOpenOptions = {
  /** Ask this as soon as the panel opens. */
  question?: string;
  /** Where the open came from, for the "ask_open" event. */
  source?: string;
  /** Gets focus back when the panel closes. Default: whatever had focus. */
  returnFocusTo?: HTMLElement | null;
  /** Names what the page is about; shown as "About …" under the field until dismissed. */
  about?: string;
};

export type AskPanelHandle = {
  open: (options?: AskOpenOptions) => void;
  close: () => void;
  /** Docked: fold the panel down to its tab, keeping the conversation. Centred: the same as close. */
  minimise: () => void;
  isOpen: () => boolean;
};

export type AskPanelProps = {
  /** Where questions are posted (see useAskConversation.ts for the contract). */
  endpoint: string;
  /** Example questions. The first `startersShown` (default 3) show in the empty panel; all of them are suggested while typing. */
  starters: string[];
  /** How many show before anything is typed. When it covers every starter the rows keep their order while typing; only the visitor's words are marked. */
  startersShown?: number;
  /** The pages an answer may cite, and that join the suggestions while typing. */
  places?: AskPlace[];
  /** The current page, sent with each question. */
  page?: string;
  /** Any of the panel's words. */
  copy?: Partial<AskCopy>;
  /** Wording for failures that have no server message. */
  errors?: Partial<AskErrors>;
  /** Analytics. Events carry labels and counts only, never what was typed or answered. */
  onEvent?: AskEvent;
  /** Labels a finished answer for the "ask_answer" event. */
  classify?: (answer: string) => string;
  /** The hand-off target: called by "Talk to a person". Leave out to hide every hand-off control. */
  onHandOff?: (turns: AskTurn[], draft: string) => void;
  /** True when an answer itself points to a person, so the answer offers "Send this question to a person". */
  suggestPerson?: (answer: string) => boolean;
  /** Follow a source link inside the site. Default: a plain link. */
  onNavigate?: (href: string) => void;
  /** A small mark before the title. */
  mark?: ReactNode;
  /** sessionStorage key for the conversation. */
  storageKey?: string;
  /** A key that opens the panel from anywhere on the page. Default "/"; false for none. */
  shortcut?: string | false;
  /** Keep the panel shut and the shortcut off (a page that hosts its own Ask). */
  disabled?: boolean;
  /** "center" (default): a modal card near the top of the screen. "dock": a drawer that rises from the bottom right and leaves the page usable; a bottom sheet on a phone. */
  placement?: "center" | "dock";
  /** Docked only: when the small tab at the bottom edge shows. "minimised" (default): only after the visitor folds the panel down. "always": whenever the panel is shut. */
  dockTab?: "minimised" | "always";
};

const MS = 440, EASE = "cubic-bezier(.23,1,.32,1)";
const PHONE = "(max-width:700px)";
const still = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion:reduce)").matches;
const phone = () => typeof matchMedia === "function" && matchMedia(PHONE).matches;
const fontSize = (n: Element) => parseFloat(getComputedStyle(n).fontSize);

const ICONS = {
  up: <path d="M9 14.5v-11M4.5 8 9 3.5 13.5 8" />,
  stop: <rect className="ak-solid" x="5" y="5" width="8" height="8" rx="1.5" />,
  x: <path d="M4.5 4.5l9 9M13.5 4.5l-9 9" />,
  down: <path d="M4.5 7 9 11.5 13.5 7" />,
  rise: <path d="M4.5 11 9 6.5 13.5 11" />,
  next: <path d="M4 3.5v5a2 2 0 0 0 2 2h8M11 7.5l3 3-3 3" />,
  out: <path d="M6.5 4.5h7v7M13.5 4.5l-9 9" />,
};
function Icon({ name }: { name: keyof typeof ICONS }) {
  return <svg className="ak-icon" viewBox="0 0 18 18" aria-hidden="true">{ICONS[name]}</svg>;
}

// ---------- suggestions while typing
const SKIP = new Set("the and for you your can does what how with that this are our have from not but just about into get its was will would should could too any all out who why when where there they them than then one did also more most over like need want know make use tell".split(" "));
const wordsOf = (q: string) => (q.toLowerCase().match(/[a-z0-9$'-]+/g) ?? []).filter(w => w.length > 2 && !SKIP.has(w));
const stem = (w: string) => (w.length > 4 ? w.slice(0, -1) : w);
// A typed word counts when some word in the text starts with it.
const starts = (text: string, w: string) => (` ${text}`).replace(/[^a-z0-9$']+/g, " ").includes(` ${stem(w)}`);

function suggest(value: string, pool: string[], base: string[], count: number): string[] {
  const low = value.toLowerCase(), ws = wordsOf(value);
  // The visitor's words, and the run of them as typed ("not use" has no word worth matching alone).
  const score = (b: string) => ws.reduce((s, w) => s + (starts(b.toLowerCase(), w) ? 2 : 0), 0) + (low.length > 2 && b.toLowerCase().includes(low) ? 3 : 0) + (b.toLowerCase().startsWith(low) ? 1 : 0);
  const list = pool.filter(b => b.toLowerCase() !== low).map((b, i) => ({ b, s: score(b), i })).filter(x => x.s > 0).sort((x, y) => y.s - x.s || x.i - y.i).map(x => x.b).slice(0, count);
  // Always the same number of rows, so nothing under the field jumps.
  for (const b of base) if (list.length < count && !list.includes(b) && b.toLowerCase() !== low) list.push(b);
  return list;
}

function findPlaces(value: string, places: AskPlace[], max: number): AskPlace[] {
  const ws = wordsOf(value);
  if (!ws.length) return [];
  return places.filter(p => p.line !== undefined).map(p => {
    const title = p.title.toLowerCase(), bag = (p.line ?? "").toLowerCase();
    let s = 0;
    for (const w of ws) { if (starts(title, w)) s += 3; if (starts(bag, w)) s += 1; }
    return { p, s };
  }).filter(x => x.s > 2).sort((x, y) => y.s - x.s).slice(0, max).map(x => x.p);
}

// The visitor's own words, marked inside a suggestion.
function Marked({ text, value }: { text: string; value: string }) {
  const ws = wordsOf(value);
  if (!ws.length) {
    const at = value.length > 2 ? text.toLowerCase().indexOf(value.toLowerCase()) : -1;
    return at < 0 ? <>{text}</> : <>{text.slice(0, at)}<mark>{text.slice(at, at + value.length)}</mark>{text.slice(at + value.length)}</>;
  }
  return <>{text.split(/([A-Za-z0-9$'-]+)/).map((part, i) => (i % 2 && ws.some(w => part.toLowerCase().startsWith(stem(w))) ? <mark key={i}>{part}</mark> : part))}</>;
}

// ---------- an answer's words: bold, links and email addresses as elements; never HTML from the model
type Go = (href: string, event: MouseEvent<HTMLAnchorElement>) => void;
function inline(text: string, known: Map<string, AskPlace>, go: Go, links: boolean): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\)|[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,})/g).filter(Boolean).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return <strong key={i}>{inline(part.slice(2, -2), known, go, links)}</strong>;
    const m = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (m) return links && known.has(m[2]) ? <a key={i} href={m[2]} onClick={e => go(m[2], e)}>{m[1]}</a> : m[1];
    if (/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(part)) return <a key={i} href={`mailto:${part}`}>{part}</a>;
    return part;
  });
}

// The pages a piece of text links to, each page once.
function sourcesFor(text: string, known: Map<string, AskPlace>): AskPlace[] {
  const out: AskPlace[] = [];
  const pageOf = (href: string) => href.split("#")[0];
  for (const href of linksIn(text)) { const p = known.get(href); if (p && !out.some(o => pageOf(o.href) === pageOf(p.href))) out.push(p); }
  return out.slice(0, 3);
}

function Sources({ places, go }: { places: AskPlace[]; go: Go }) {
  if (!places.length) return null;
  const link = (p: AskPlace) => <a key={p.href} href={p.href} onClick={e => go(p.href, e)}>{p.title}</a>;
  const same = places.every(p => p.kind === places[0].kind);
  return <p className="ak-src">{same
    ? <>{places.map((p, i) => [i > 0 ? (i === places.length - 1 ? " and " : ", ") : null, link(p)])}<span>{places[0].kind}{places.length > 1 ? "s" : ""}</span></>
    : places.map(p => [link(p), <span key={`${p.href}-k`}>{p.kind}</span>])}</p>;
}

function Block({ block, known, go }: { block: AnswerBlock; known: Map<string, AskPlace>; go: Go }) {
  if (block.kind === "steps") return <ol className="ak-steps ak-settle">{block.items.map((s, i) => <li key={i}>{inline(s, known, go, true)}</li>)}</ol>;
  if (block.kind === "points") return <ul className="ak-points ak-settle">{block.items.map((s, i) => <li key={i}>{inline(s, known, go, true)}</li>)}</ul>;
  const sources = <Sources places={sourcesFor(block.text, known)} go={go} />;
  if (block.kind === "lead") return <div className="ak-open ak-settle"><p className="ak-lead">{inline(block.text, known, go, false)}</p>{sources}</div>;
  return <div className="ak-para ak-settle"><p>{inline(block.text, known, go, false)}</p>{sources}</div>;
}

// A later turn carries a hairline and some air above it; both scroll out of sight when it is the newest.
const leadOf = (t: HTMLElement) => (t.previousElementSibling ? parseFloat(getComputedStyle(t).paddingTop) : 0);
const roomFor = (log: HTMLElement, h: number, t: HTMLElement) => { const cs = getComputedStyle(log); return h - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) + leadOf(t); };

export const AskPanel = forwardRef<AskPanelHandle, AskPanelProps>(function AskPanel(props, ref) {
  const { starters, startersShown = 3, places, onEvent, onHandOff, suggestPerson, onNavigate, mark, shortcut = "/", disabled = false, page = "", placement = "center", dockTab = "minimised" } = props;
  const dock = placement === "dock";
  const copy = useMemo(() => ({ ...ASK_COPY, ...props.copy }), [props.copy]);
  const known = useMemo(() => new Map((places ?? []).map(p => [p.href, p])), [places]);
  const [open, setOpen] = useState(false);
  // Docked: folded down to the tab (kept for the tab's life, so a reload does not lose it).
  const miniKey = `${props.storageKey ?? "ask-conversation"}:tab`;
  const [mini, setMiniState] = useState(() => { try { return dock && sessionStorage.getItem(miniKey) === "1"; } catch { return false; } });
  const setMini = useCallback((on: boolean) => { setMiniState(on); try { if (on) sessionStorage.setItem(miniKey, "1"); else sessionStorage.removeItem(miniKey); } catch { /* private mode */ } }, [miniKey]);
  const [small, setSmall] = useState(phone);
  useEffect(() => {
    if (typeof matchMedia !== "function") return;
    const mq = matchMedia(PHONE), on = () => setSmall(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  // The docked panel leaves the page usable on a wide screen; a phone's sheet covers it, so there it is modal.
  const modal = !dock || small;
  const [draft, setDraft] = useState("");
  const [about, setAbout] = useState("");
  const [hush, setHush] = useState(false);
  // Once the "About" note is dismissed the question goes out on its own, with no page attached.
  const [pageOff, setPageOff] = useState(false);
  const chat = useAskConversation({ endpoint: props.endpoint, page: pageOff ? "" : page, storageKey: props.storageKey, onEvent, classify: props.classify, errors: props.errors });
  const { turns, busy } = chat;
  const asked = turns.length > 0;
  const titleId = useId();

  const panel = useRef<HTMLElement>(null), log = useRef<HTMLDivElement>(null), inner = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLFormElement>(null), field = useRef<HTMLTextAreaElement>(null), foot = useRef<HTMLParagraphElement>(null);
  const hello = useRef<HTMLHeadingElement>(null), rows = useRef<HTMLUListElement>(null), pagesList = useRef<HTMLUListElement>(null);
  const sugs = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const origin = useRef<HTMLElement | null>(null), tab = useRef<HTMLButtonElement>(null);
  // The tallest the answering panel gets on a wide screen.
  const cap = useCallback(() => (dock ? Math.min(window.innerHeight - 96, 720) : Math.min(window.innerHeight * 0.8, 720)), [dock]);
  const openRef = useRef(false);
  const height = useRef(0); // the asked panel's settled height on a wide screen

  // ---------- motion. Each animation is made at the moment it is needed and
  // can be finished at once (settle) when the visitor acts again. Only the
  // panel's height is not a transform or an opacity.
  const live = useRef(new Set<Animation>());
  const an = useCallback((node: Element, frames: Keyframe[], o: KeyframeAnimationOptions = {}) => {
    if (typeof node.animate !== "function") return null;
    const a = node.animate(frames, { duration: MS, easing: EASE, fill: "backwards", ...o });
    live.current.add(a);
    const end = () => { live.current.delete(a); };
    a.finished.then(end, end);
    return a;
  }, []);
  const settle = useCallback(() => { for (const a of [...live.current]) { try { a.finish(); } catch { /* already gone */ } } }, []);
  const grow = useCallback((before: DOMRect, ms = MS) => {
    const el = panel.current;
    if (!el || still()) return;
    const after = el.getBoundingClientRect();
    if (Math.abs(after.height - before.height) > 1) an(el, [{ height: `${before.height}px` }, { height: `${after.height}px` }], { duration: ms, fill: "none" });
  }, [an]);
  const slide = useCallback((node: Element | null, before: DOMRect) => {
    if (!node) return;
    const r = node.getBoundingClientRect(), dx = before.left - r.left, dy = before.top - r.top;
    if (dx || dy) an(node, [{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }]);
  }, [an]);
  // A copy of text that is about to leave the layout.
  const ghostOf = useCallback((node: Element | null) => {
    const root = panel.current;
    if (!node || !root || (node as HTMLElement).offsetParent === null) return null;
    const r = node.getBoundingClientRect(), pr = root.getBoundingClientRect(), cs = getComputedStyle(node), g = document.createElement("div");
    g.className = "ak-ghost"; g.setAttribute("aria-hidden", "true"); g.textContent = node.textContent;
    Object.assign(g.style, { left: `${r.left - pr.left}px`, top: `${r.top - pr.top}px`, width: `${r.width}px`, height: `${r.height}px`, font: cs.font, letterSpacing: cs.letterSpacing, color: cs.color });
    return g;
  }, []);
  const letGo = useCallback((ghosts: (HTMLElement | null)[], ms: number) => {
    for (const g of ghosts) {
      if (!g || !panel.current) continue;
      panel.current.append(g);
      const off = () => g.remove();
      const a = an(g, [{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: "ease", fill: "forwards" });
      if (a) a.finished.then(off, off); else off();
    }
  }, [an]);

  const latest = useCallback(() => (inner.current?.lastElementChild as HTMLElement | null) ?? null, []);
  // Room for the newest question to sit at the top; the answer fills in beneath it.
  const placeLatest = useCallback(() => {
    const L = log.current, t = latest();
    if (!L || !t) return;
    for (const el of Array.from(inner.current!.children) as HTMLElement[]) el.style.minHeight = "";
    t.style.minHeight = `${Math.max(0, roomFor(L, L.clientHeight, t))}px`;
    L.scrollTop = t.offsetTop + leadOf(t);
  }, [latest]);
  // Fit the panel to the newest turn: one eased change, never a shrink. Phones are full height already.
  const fitPanel = useCallback((quick: boolean) => {
    const P = panel.current, L = log.current, t = latest();
    if (!P || !L || !t || phone()) return;
    const shown = P.getBoundingClientRect().height, chrome = shown - L.clientHeight, cs = getComputedStyle(L);
    const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom), top = L.scrollTop;
    const cur = height.current || shown;
    t.style.minHeight = "";
    const want = Math.round(Math.min(Math.max(cur, chrome + pad + t.offsetHeight - leadOf(t) + 8), cap()));
    height.current = want;
    P.style.setProperty("--ak-h", `${want}px`);
    t.style.minHeight = `${Math.max(0, roomFor(L, want - chrome, t))}px`;
    L.scrollTop = top;
    if (!quick && !still() && want - shown > 1) an(P, [{ height: `${shown}px` }, { height: `${want}px` }], { fill: "none" });
  }, [an, cap, latest]);

  // ---------- the field grows with what is typed
  useLayoutEffect(() => {
    const el = field.current;
    if (!el) return;
    el.style.height = "";
    if (!draft) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 150)}px`;
    el.style.overflowY = el.scrollHeight > 150 ? "auto" : "hidden";
  }, [draft, asked, open]);

  // ---------- sending: Travel
  const send = useCallback((raw: string, from?: Element | null) => {
    const text = raw.trim();
    const P = panel.current, L = log.current, T = field.current;
    if (!text || busy || !P || !L || !T) return;
    settle();
    const first = !asked, move = !still() && openRef.current;
    // Where everything is now: the words are in the field, or in the row that was tapped.
    const pre = { p0: P.getBoundingClientRect(), c0: composer.current!.getBoundingClientRect(), f0: foot.current!.getBoundingClientRect(), s0: L.scrollTop, from: null as null | { x: number; y: number; size: number; h?: number }, hello: null as HTMLElement | null, rows: [] as HTMLElement[] };
    if (from) { const r = from.getBoundingClientRect(); pre.from = { x: r.left, y: r.top, size: fontSize(from), h: r.height }; }
    else if (T.value.trim() === text && openRef.current) { const r = T.getBoundingClientRect(), cs = getComputedStyle(T); pre.from = { x: r.left + parseFloat(cs.paddingLeft), y: r.top + parseFloat(cs.paddingTop), size: parseFloat(cs.fontSize) }; }
    if (move && first) {
      pre.hello = ghostOf(hello.current);
      pre.rows = Array.from(rows.current?.querySelectorAll(".ak-t") ?? []).map(n => ghostOf(n)).filter((g): g is HTMLDivElement => g !== null);
    }
    if (first && !phone()) { height.current = Math.max(400, Math.min(Math.round(pre.p0.height), dock ? cap() : 560)); P.style.setProperty("--ak-h", `${height.current}px`); }
    flushSync(() => { setDraft(""); chat.ask(text); });
    placeLatest();
    if (!move) return;
    const t = latest(), q = t?.querySelector(".ak-q"), status = t?.querySelector(".ak-status");
    if (!t || !q) return;
    const to = q.getBoundingClientRect(), d = L.scrollTop - pre.s0, origin = pre.from;
    // The heading breaks its lines differently from the row it came from (a one-line row, a two-line heading):
    // the row lets go where it stood and the travelling copy fades in as it leaves, so the two never overlap.
    const reflow = !!origin?.h && Math.abs(to.height * (origin.size / fontSize(q)) - origin.h) > 6;
    if (first) {
      grow(pre.p0); slide(composer.current, pre.c0); slide(foot.current, pre.f0);
      // The tapped row does not fade where it stood: it is the one that travels.
      letGo([pre.hello, ...pre.rows.filter(r => reflow || !origin || Math.abs(parseFloat(r.style.top) + pre.p0.top - origin.y) > 6)], 90);
    }
    if (origin) {
      // A copy flies above everything; the heading itself shows the moment it lands.
      const g = ghostOf(q);
      if (g) {
        g.style.transformOrigin = "0 0"; g.style.textWrap = "pretty"; P.append(g);
        an(q, [{ opacity: 0 }, { opacity: 0 }], { fill: "none" });
        const off = () => g.remove();
        const start = `translate(${origin.x - to.left}px,${origin.y - to.top}px) scale(${origin.size / fontSize(q)})`;
        const a = an(g, reflow ? [{ transform: start, opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: "none", opacity: 1 }] : [{ transform: start }, { transform: "none" }], { fill: "forwards" });
        if (a) a.finished.then(off, off); else off();
      }
    } else an(q, [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 320 });
    if (!first && d && inner.current) an(inner.current, [{ transform: `translateY(${d}px)` }, { transform: "none" }]);
    if (status) an(status, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 250, easing: "ease" });
    setHush(true); window.setTimeout(() => setHush(false), 240);
  }, [an, asked, busy, cap, chat, dock, ghostOf, grow, latest, letGo, placeLatest, settle, slide]);

  // ---------- the newest turn, as data
  const pairs = useMemo(() => {
    const out: { q: AskTurn; a?: AskTurn; index: number }[] = [];
    turns.forEach((t, i) => { if (t.role === "user") out.push({ q: t, a: turns[i + 1]?.role === "assistant" ? turns[i + 1] : undefined, index: i }); });
    return out;
  }, [turns]);
  const lastAnswer = pairs[pairs.length - 1]?.a;
  const shape = `${pairs.length}:${busy ? 1 : 0}:${lastAnswer?.error ? "e" : ""}${lastAnswer?.stopped ? "s" : ""}:${lastAnswer ? parseAnswer(lastAnswer.content, { done: !busy }).blocks.length : 0}`;
  // When a whole part of the answer arrives, the panel makes room for it once.
  const shaped = useRef(shape);
  useLayoutEffect(() => {
    if (shaped.current === shape) return;
    shaped.current = shape;
    if (asked && openRef.current) fitPanel(false);
  }, [shape, asked, fitPanel]);

  // ---------- opening and closing: from the page's own controls, and back to them
  const show = useCallback((options: AskOpenOptions = {}) => {
    if (disabled) return;
    if (!openRef.current) {
      trigger.current = options.returnFocusTo ?? (document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null);
      // The page's own control, remembered apart from the tab (which may be gone by the time the panel closes).
      if (trigger.current !== tab.current) origin.current = trigger.current;
      if (dock) setMini(false);
      chat.sync();
      setPageOff(false);
      setAbout(options.about ?? "");
      openRef.current = true;
      flushSync(() => setOpen(true));
      onEvent?.("ask_open", { page, placement, ...(options.source ? { source: options.source } : {}) });
      // A conversation from earlier in this tab: the newest turn sits at the top.
      if (inner.current?.children.length) { placeLatest(); fitPanel(true); }
    }
    window.setTimeout(() => field.current?.focus({ preventScroll: true }), 60);
  }, [chat, disabled, dock, fitPanel, onEvent, page, placeLatest, placement, setMini]);
  // "minimise" folds a docked panel down to its tab; anything else shuts it.
  const hide = useCallback((how?: unknown) => {
    if (!openRef.current) return;
    settle();
    openRef.current = false;
    const fold = dock && how === "minimise";
    if (panel.current) { panel.current.style.transform = ""; panel.current.style.transition = ""; }
    // At once, so the tab is there to take the focus.
    flushSync(() => { setOpen(false); if (dock) setMini(fold); });
    const shown = (n: HTMLElement | null): n is HTMLElement => !!n && n.isConnected && !n.closest("[inert]");
    const back = (fold ? [tab.current] : [trigger.current, origin.current, tab.current]).find(shown);
    back?.focus({ preventScroll: true });
  }, [dock, setMini, settle]);
  // The newest send (it closes over the current turns) for the delayed ask above.
  const sendRef = useRef(send);
  useEffect(() => { sendRef.current = send; });
  useImperativeHandle(ref, () => ({
    open: (options = {}) => { const { question, ...rest } = options; show(rest); if (question) window.setTimeout(() => sendRef.current(question), 90); },
    close: () => hide(),
    minimise: () => hide("minimise"),
    isOpen: () => openRef.current,
  }), [show, hide]);
  // A page that hosts its own Ask: the panel shuts when the visitor arrives there.
  if (disabled && open) setOpen(false);
  useEffect(() => { if (!open) openRef.current = false; }, [open]);

  // Esc closes; Tab stays inside; the shortcut opens.
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      const root = panel.current;
      if (openRef.current && root && !modal) {
        // Not modal: Esc closes from inside the panel (or from nowhere in particular); Tab moves on into the page.
        const at = document.activeElement;
        if (e.key === "Escape" && !e.defaultPrevented && (!at || at === document.body || root.contains(at))) { e.preventDefault(); hide(); return; }
        if (e.key === "Escape" || e.key === "Tab") return;
      } else if (openRef.current && root) {
        if (e.key === "Escape") { e.preventDefault(); hide(); return; }
        if (e.key !== "Tab") return;
        const f = Array.from(root.querySelectorAll<HTMLElement>("button,a[href],textarea,input")).filter(n => n.offsetParent !== null && !(n as HTMLButtonElement).disabled && !n.closest("[inert]"));
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1], at = document.activeElement;
        if (!root.contains(at)) { e.preventDefault(); first.focus(); }
        else if (e.shiftKey && at === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
        return;
      }
      if (disabled || !shortcut || e.key !== shortcut || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      // Another dialog (a menu, a viewer) has the page: leave the key to it.
      if (document.querySelector('[role="dialog"][aria-modal="true"]:not([aria-hidden="true"]):not(.ak-panel)')) return;
      e.preventDefault();
      show({ source: "shortcut" });
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [disabled, hide, modal, shortcut, show]);

  // On a short screen (or above a phone's keyboard) the example questions scroll
  // under the field; the last one showing fades out instead of being cut.
  const edge = useCallback(() => {
    const el = sugs.current;
    if (el) el.classList.toggle("is-over", el.scrollHeight - el.clientHeight - el.scrollTop > 6);
  }, []);
  // The page behind does not scroll while the panel is open.
  useEffect(() => {
    if (!open || !modal) return;
    const body = document.body, before = { overflow: body.style.overflow, pad: body.style.paddingRight };
    const bar = window.innerWidth - document.documentElement.clientWidth;
    body.style.overflow = "hidden";
    if (bar > 0) body.style.paddingRight = `${bar}px`;
    return () => { body.style.overflow = before.overflow; body.style.paddingRight = before.pad; };
  }, [open, modal]);
  // Phones: keep the field above the on-screen keyboard.
  useEffect(() => {
    const vv = window.visualViewport, el = panel.current;
    if (!open || !vv || !el) return;
    // With the keyboard up the small print steps aside, so more of the example questions show above it.
    const fit = () => { const kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop); el.style.setProperty("--ak-kb", `${kb}px`); el.toggleAttribute("data-kb", kb > 120); edge(); };
    fit();
    vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit); window.addEventListener("resize", edge);
    return () => { vv.removeEventListener("resize", fit); vv.removeEventListener("scroll", fit); window.removeEventListener("resize", edge); el.style.removeProperty("--ak-kb"); el.removeAttribute("data-kb"); };
  }, [open, edge]);

  // ---------- docked: the tab at the bottom edge, and the phone sheet's drag
  const tabOn = dock && !disabled && !open && (dockTab === "always" || mini);
  // At the very end of the page the tab tucks away, so it never sits on the footer.
  const [tucked, setTucked] = useState(false);
  useEffect(() => {
    if (!tabOn) return;
    const see = () => { const d = document.documentElement; setTucked(d.scrollHeight > window.innerHeight + 240 && window.innerHeight + window.scrollY >= d.scrollHeight - 96); };
    see();
    window.addEventListener("scroll", see, { passive: true }); window.addEventListener("resize", see);
    return () => { window.removeEventListener("scroll", see); window.removeEventListener("resize", see); };
  }, [tabOn, page]);
  // A phone's sheet follows the finger down from its top bar, and lets go past a third of a hand.
  const drag = useRef<{ y: number; id: number } | null>(null);
  const dragStart = (e: PointerEvent<HTMLElement>) => {
    if (!dock || !small || (e.target as HTMLElement).closest("button,a")) return;
    settle();
    drag.current = { y: e.clientY, id: e.pointerId };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const dragMove = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current, P = panel.current;
    if (!d || !P || e.pointerId !== d.id) return;
    P.style.transition = "none";
    P.style.transform = `translateY(${Math.max(0, e.clientY - d.y)}px)`;
  };
  const dragEnd = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current, P = panel.current;
    if (!d || !P || e.pointerId !== d.id) return;
    drag.current = null;
    const far = e.type === "pointerup" && e.clientY - d.y > 72;
    void P.offsetHeight; // the sheet eases from where the finger left it
    P.style.transition = "";
    if (far) hide(dockTab === "minimised" ? "minimise" : undefined); else P.style.transform = "";
  };

  // ---------- what the controls do
  const go = useCallback<Go>((href, event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    onEvent?.("ask_link", { to: href, page });
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(href);
  }, [onEvent, onNavigate, page]);
  const submit = (event: FormEvent) => { event.preventDefault(); if (busy) chat.stop(); else send(draft); };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); if (!busy) send(draft); }
    if (e.key === "ArrowUp" && !draft) { const q = chat.lastQuestion(); if (q) { e.preventDefault(); setDraft(q); } }
  };
  const startOver = () => {
    const P = panel.current;
    if (!P) return;
    settle();
    const before = P.getBoundingClientRect();
    flushSync(() => { chat.clear(); setDraft(""); });
    height.current = 0; P.style.removeProperty("--ak-h");
    grow(before, 300);
    field.current?.focus({ preventScroll: true });
  };
  const person = () => { if (!busy) onHandOff?.(turns, draft.trim()); };
  const askedSet = useMemo(() => new Set(turns.filter(t => t.role === "user").map(t => t.content.trim().toLowerCase())), [turns]);
  const pickNext = (q: string, e: MouseEvent<HTMLButtonElement>) => {
    onEvent?.("ask_followup", { page });
    const from = e.currentTarget.querySelector(".ak-t");
    send(q, from);
    if (!phone()) field.current?.focus({ preventScroll: true }); else log.current?.focus({ preventScroll: true });
  };

  // ---------- the rows under the field
  const value = draft.trim();
  const base = starters.slice(0, startersShown);
  // Every starter already on show: the rows stay where they are while typing (nothing to bring in, so nothing jumps).
  const list = value && base.length < starters.length ? suggest(value, starters, base, startersShown) : base;
  const found = value.length > 2 && places ? findPlaces(value, places, 2) : [];
  // The pages ease in under the questions, and ease away again (so the last ones stay while they leave).
  const pagesWrap = useRef<HTMLDivElement>(null);
  const [pagesShown, setPagesShown] = useState<AskPlace[]>([]);
  const foundKey = found.map(p => p.href).join("|");
  if (found.length && pagesShown.map(p => p.href).join("|") !== foundKey) setPagesShown(found);
  useLayoutEffect(() => { if (pagesWrap.current) pagesWrap.current.style.height = `${foundKey ? pagesList.current?.offsetHeight ?? 0 : 0}px`; }, [foundKey, open]);
  useEffect(() => { if (!open) return; edge(); const t = window.setTimeout(edge, 280); return () => window.clearTimeout(t); }, [open, asked, foundKey, list.length, edge]);

  const last = turns[turns.length - 1];
  const status = busy ? `${copy.reading}.` : !last || last.role !== "assistant" ? "" : last.error ? `${copy.errorTitle} ${last.content}` : last.stopped ? copy.stopped : `${copy.answerReady} ${plainAnswer(last.content)}`;

  const lastQ = pairs[pairs.length - 1]?.q.content;
  const composerEl = <form className="ak-composer" ref={composer} onSubmit={submit}>
    <div className={`ak-well${hush ? " is-hush" : ""}`}>
      <textarea ref={field} rows={1} maxLength={1000} value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={onKey} placeholder={!asked ? copy.placeholder : last?.error ? copy.errorPlaceholder : copy.followUpPlaceholder} aria-label={asked ? copy.followUpPlaceholder : copy.placeholder} enterKeyHint="send" />
      <button className={`ak-send${busy ? " is-stop" : value ? " is-ready" : ""}`} type="submit" aria-label={busy ? copy.stop : copy.ask} aria-disabled={!busy && !value ? true : undefined}><span><Icon name={busy ? "stop" : "up"} /></span></button>
    </div>
    {about && !asked && <p className="ak-context"><span>{copy.about}&nbsp;</span><b>{about}</b><button type="button" aria-label={copy.aboutClear} onClick={() => { setPageOff(true); setAbout(""); field.current?.focus(); }}><Icon name="x" /></button></p>}
  </form>;
  const sugsEl = <div className="ak-sugs" ref={sugs} onScroll={edge} onMouseDown={e => e.preventDefault()}>
    <ul className="ak-rows" ref={rows}>
      {list.map(s => <li key={s}><button className="ak-row" type="button" onClick={e => { onEvent?.("ask_starter", { page, from: value ? "typing" : "starters" }); send(s, e.currentTarget.querySelector(".ak-t")); }}><span className="ak-t">{value ? <Marked text={s} value={value} /> : s}</span></button></li>)}
    </ul>
    <div className="ak-pwrap" ref={pagesWrap} inert={!found.length}>
      <ul className="ak-rows" ref={pagesList}>
        {pagesShown.map(p => <li key={p.href}><a className="ak-row" href={p.href} onClick={e => go(p.href, e)}><span className="ak-t">{p.title}</span><span className="ak-k">{p.kind}</span></a></li>)}
      </ul>
    </div>
  </div>;

  return <div className={`ak${open ? " is-open" : ""}${dock ? " is-dock" : ""}`}>
    <div className="ak-scrim" aria-hidden="true" onClick={hide} />
    <p className="ak-sr" role="status" aria-live="polite" aria-atomic="true">{open ? status : ""}</p>
    <section ref={panel} className={`ak-panel${asked ? " is-asked" : ""}`} role="dialog" aria-modal={modal ? "true" : undefined} aria-labelledby={titleId} inert={!open}>
      <header className="ak-top" onPointerDown={dragStart} onPointerMove={dragMove} onPointerUp={dragEnd} onPointerCancel={dragEnd}>
        {dock && <span className="ak-grab" aria-hidden="true" />}
        {mark && <span className="ak-mark" aria-hidden="true">{mark}</span>}
        <p className="ak-name" id={titleId}>{copy.title}</p>
        <span className="ak-sp" />
        {asked && <button className="ak-textbtn" type="button" onClick={startOver}>{copy.startOver}</button>}
        {dock && dockTab === "minimised" && <button className="ak-tap ak-min" type="button" onClick={() => hide("minimise")} aria-label={copy.minimise}><Icon name="down" /></button>}
        <button className="ak-tap" type="button" onClick={hide} aria-label={copy.close}><Icon name={dock && dockTab === "always" ? "down" : "x"} /></button>
      </header>
      <div className="ak-start"><h2 className="ak-hello" ref={hello}>{copy.greeting}</h2></div>
      <div className="ak-log" ref={log} onScroll={e => e.currentTarget.classList.toggle("is-scrolled", e.currentTarget.scrollTop > 6)} role="log" aria-live="off" aria-label={copy.logLabel} tabIndex={-1}>
        <div ref={inner}>
          {pairs.map(({ q, a, index }, n) => {
            const isLast = n === pairs.length - 1, writing = busy && isLast;
            const content = a?.content ?? "";
            const parsed = parseAnswer(content, { done: !writing });
            const settled = !writing && a && !a.error && !a.stopped && content;
            const next = settled && isLast ? parsed.followUps.find(f => !askedSet.has(f.toLowerCase())) : undefined;
            const toPerson = Boolean(settled && isLast && onHandOff && suggestPerson?.(content));
            return <article key={index} className="ak-turn">
              <h2 className="ak-q">{q.content}</h2>
              {writing && !parsed.blocks.length && <p className="ak-status"><span className="ak-node" aria-hidden="true" /><span>{copy.reading}</span></p>}
              {a?.error
                ? <div className="ak-notice ak-settle">
                    <p>{copy.errorTitle}</p>
                    <p>{content}</p>
                    {isLast && <button className="ak-pill" type="button" onClick={chat.retry}>{copy.tryAgain}</button>}
                  </div>
                : parsed.blocks.length > 0 && <div className="ak-ans">
                    {parsed.blocks.map((b, i) => <Block key={i} block={b} known={known} go={go} />)}
                    {parsed.costs.length > 0 && <section className="ak-takes ak-settle">
                      <h3 className="ak-takes-h">{parsed.costs.every(r => /^from\b/i.test(r.price)) ? copy.costsFrom : copy.costs}</h3>
                      <dl>{parsed.costs.map(r => <div key={r.name}><dt>{r.name}</dt><dd>{r.price}</dd>{r.note && <small>{r.note}</small>}</div>)}</dl>
                      <Sources places={sourcesFor(parsed.costsText, known)} go={go} />
                    </section>}
                    {(next || toPerson) && <div className="ak-nextq ak-settle">
                      {toPerson && <button className="ak-row" type="button" onClick={person}><Icon name="out" /><span className="ak-t">{copy.sendToPerson}</span></button>}
                      {next && <button className="ak-row" type="button" onClick={e => pickNext(next, e)}><Icon name="next" /><span className="ak-t">{next}</span></button>}
                    </div>}
                  </div>}
              {writing && parsed.blocks.length > 0 && <p className="ak-status is-more" aria-hidden="true"><span className="ak-node" /></p>}
              {a?.stopped && <p className="ak-stopped ak-settle">{copy.stopped} {isLast && <button className="ak-textbtn" type="button" onClick={chat.retry}>{copy.tryAgain}</button>}</p>}
            </article>;
          })}
        </div>
      </div>
      {/* Docked, the field sits at the bottom from the start, so the questions come before it. */}
      {dock ? <>{sugsEl}{composerEl}</> : <>{composerEl}{sugsEl}</>}
      <p className="ak-foot" ref={foot}>{copy.footer}{onHandOff && <> <button className="ak-textbtn" type="button" onClick={person}>{copy.handOff}</button></>}</p>
    </section>
    {dock && <div className={`ak-tab${tabOn ? " is-on" : ""}${tucked ? " is-tucked" : ""}`} inert={!tabOn || tucked}>
      <button ref={tab} className="ak-tab-open" type="button" onClick={() => show({ source: "tab", returnFocusTo: tab.current })}>
        {mark && <span className="ak-mark" aria-hidden="true">{mark}</span>}
        {lastQ ? <><span className="ak-sr">{copy.tabBack} </span><span className="ak-tab-t">{lastQ}</span></> : <span className="ak-tab-t">{copy.tab}</span>}
        <Icon name="rise" />
      </button>
      {dockTab === "minimised" && <button className="ak-tab-x" type="button" onClick={() => { setMini(false); if (origin.current?.isConnected) origin.current.focus({ preventScroll: true }); }} aria-label={copy.tabClose}><Icon name="x" /></button>}
    </div>}
  </div>;
});


