// One clock for all four door windows (Charlie, 2026-11-28: "they all run on
// different timing; start them when someone scrolls onto them").
//
// A window waits until most of it is on screen, then plays its three beats on
// the same rhythm as the others, rests on the last, and goes round again, three
// rounds in all, before resting for good. It pauses while scrolled away.
// Reduced motion (or no IntersectionObserver, as in the prerender) shows the
// last beat and stays there.
import { useEffect, useRef, useState } from "react";

// the shared rhythm: how long beats 1 and 2 hold, then the last beat's rest
export const DOOR_HOLDS = [6000, 6500];
export const DOOR_REST = 7500;
export const DOOR_ROUNDS = 3;
const SEEN = 0.55;

const still = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const noObserver = () => typeof IntersectionObserver === "undefined";

export function useBeats<T extends HTMLElement>(holds: number[] = DOOR_HOLDS, rest = DOOR_REST, rounds = DOOR_ROUNDS) {
  const ref = useRef<T>(null);
  const [reduced] = useState(still);
  const last = holds.length;
  const [fixed] = useState(() => reduced || noObserver());
  const [beat, setBeat] = useState(fixed ? last : -1); // -1: not yet seen
  const [round, setRound] = useState(fixed ? rounds - 1 : 0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (fixed || !el) return;
    const io = new IntersectionObserver(entries => {
      const seen = entries.some(e => e.intersectionRatio >= SEEN);
      setVisible(seen);
      if (seen) setBeat(b => (b < 0 ? 0 : b));
    }, { threshold: [0, SEEN] });
    io.observe(el);
    return () => io.disconnect();
  }, [fixed]);

  useEffect(() => {
    if (beat < 0 || !visible) return;
    if (beat === last && round >= rounds - 1) return; // done: rest for good
    const t = setTimeout(() => {
      if (beat < last) setBeat(beat + 1);
      else { setRound(r => r + 1); setBeat(0); }
    }, beat < last ? holds[beat] : rest);
    return () => clearTimeout(t);
  }, [beat, visible, round, holds, last, rest, rounds]);

  return { ref, beat: Math.max(beat, 0), round, playing: beat >= 0 && visible, reduced };
}

/** The window's classes: its own name, plus whether it is waiting/paused or still. */
export function doorClass(own: string, { playing, reduced }: { playing: boolean; reduced: boolean }) {
  return `v3-artifact dw ${own}${reduced ? " is-still" : ""}${playing ? "" : " is-hold"}`;
}
