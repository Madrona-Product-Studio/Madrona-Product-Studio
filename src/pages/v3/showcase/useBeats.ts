// One clock for all four door windows (Charlie, 2026-11-28: "they all run on
// different timing; start them when someone scrolls onto them").
//
// A window waits until the reader has actually arrived at it (2026-12-29:
// it used to start at 55% on screen, with its top still low in the viewport,
// so the first beat was over before anyone was looking). It starts when nearly
// all of it is on screen, or when most of it is and the page has stopped
// scrolling. Then it plays its three beats on the same rhythm as the others,
// rests on the last, and goes round again, three rounds in all. It pauses
// while scrolled away. The steps in its bar are buttons: picking one shows
// that beat and hands the pace to the reader (no more auto-advance until
// Replay). Reduced motion (or no IntersectionObserver, as in the prerender)
// shows the last beat and stays there; the steps still work.
import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "../../../lib/analytics";

// the shared rhythm: how long beats 1 and 2 hold, then the last beat's rest
export const DOOR_HOLDS = [6000, 6500];
export const DOOR_REST = 7500;
export const DOOR_ROUNDS = 3;
// Arrived: this much of the window (or of the screen, if the window is taller)
// is showing. ARRIVED starts it at once; SETTLED starts it once scrolling has
// been still for SETTLE_MS. It keeps playing down to STAY.
const ARRIVED = 0.92;
const SETTLED = 0.6;
const SETTLE_MS = 700;
const STAY = 0.35;

const still = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const noObserver = () => typeof IntersectionObserver === "undefined";

// `door` names the window in analytics: door_view when it first starts playing,
// door_played when it reaches its last beat the first time.
export function useBeats<T extends HTMLElement>(door: string, holds: number[] = DOOR_HOLDS, rest = DOOR_REST, rounds = DOOR_ROUNDS) {
  const ref = useRef<T>(null);
  const [reduced] = useState(still);
  const last = holds.length;
  const [fixed] = useState(() => reduced || noObserver());
  const [beat, setBeat] = useState(fixed ? last : -1); // -1: not yet seen
  const [round, setRound] = useState(fixed ? rounds - 1 : 0);
  const [visible, setVisible] = useState(false);
  const [manual, setManual] = useState(false); // the reader picked a step

  useEffect(() => {
    const el = ref.current;
    if (fixed || !el) return;
    let frac = 0, started = false, timer = 0;
    const start = () => { started = true; setBeat(b => (b < 0 ? 0 : b)); };
    const settle = () => {
      window.clearTimeout(timer);
      if (!started && frac >= SETTLED) timer = window.setTimeout(start, SETTLE_MS);
    };
    const io = new IntersectionObserver(entries => {
      const e = entries[entries.length - 1];
      const room = Math.min(e.boundingClientRect.height, e.rootBounds?.height ?? window.innerHeight) || 1;
      frac = e.intersectionRect.height / room;
      setVisible(frac >= STAY);
      if (started) return;
      if (frac >= ARRIVED) { window.clearTimeout(timer); start(); } else settle();
    }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
    io.observe(el);
    window.addEventListener("scroll", settle, { passive: true });
    return () => { io.disconnect(); window.removeEventListener("scroll", settle); window.clearTimeout(timer); };
  }, [fixed]);

  const hold = beat < 0 ? 0 : beat < last ? holds[beat] : rest;
  const auto = !fixed && !manual && beat >= 0 && !(beat === last && round >= rounds - 1);
  useEffect(() => {
    if (!auto || !visible) return;
    const t = setTimeout(() => {
      if (beat < last) setBeat(beat + 1);
      else { setRound(r => r + 1); setBeat(0); }
    }, hold);
    return () => clearTimeout(t);
  }, [auto, beat, visible, hold, last]);

  // Pick a step: show it from its start, and stop the clock.
  const go = useCallback((i: number) => {
    setManual(true);
    setRound(r => r + 1);
    setBeat(i);
    track("door_step", { door, step: i + 1 });
  }, [door]);

  const seen = useRef(false);
  const played = useRef(false);
  useEffect(() => {
    if (fixed) return;
    if (beat === 0 && !seen.current) { seen.current = true; track("door_view", { door }); }
    if (beat === last && !played.current) { played.current = true; track("door_played", { door }); }
  }, [beat, last, door, fixed]);

  return { ref, beat: Math.max(beat, 0), round, playing: beat >= 0 && (visible || fixed), reduced, go, timed: auto && visible ? hold : 0 };
}

/** The window's classes: its own name, plus whether it is waiting/paused or still. */
export function doorClass(own: string, { playing, reduced }: { playing: boolean; reduced: boolean }) {
  return `v3-artifact dw ${own}${reduced ? " is-still" : ""}${playing ? "" : " is-hold"}`;
}
