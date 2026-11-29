// The beat clock for the door windows (2026-11-28): wait until the window is
// on screen, then move through the beats, holding each for its time, and rest
// on the last. Reduced motion starts (and stays) on the last beat.
import { useEffect, useRef, useState } from "react";

const still = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function useBeats<T extends HTMLElement>(holds: number[]) {
  const ref = useRef<T>(null);
  const [reduced] = useState(still);
  const last = holds.length;
  // -1: waiting to be seen. Without an observer (or with reduced motion) it
  // shows the last beat and stays there.
  const [beat, setBeat] = useState(() => (reduced || typeof IntersectionObserver === "undefined" ? last : -1));
  useEffect(() => {
    const el = ref.current;
    if (reduced || !el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { setBeat(b => (b < 0 ? 0 : b)); io.disconnect(); }
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [reduced, last]);
  useEffect(() => {
    if (beat < 0 || beat >= last) return;
    const t = setTimeout(() => setBeat(b => b + 1), holds[beat]);
    return () => clearTimeout(t);
  }, [beat, holds, last]);
  // the pane on show: before it starts, the first one (held still)
  return { ref, beat: Math.max(beat, 0), playing: beat >= 0, reduced };
}
