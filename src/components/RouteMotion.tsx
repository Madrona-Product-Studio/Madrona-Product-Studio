import { useEffect, type ReactNode } from "react";
import { useLocation } from "react-router-dom";

// Force an instant jump to the top on navigation (bypassing the global
// scroll-behavior: smooth so a new page doesn't slowly glide up from the
// previous scroll position). If the URL carries a #hash, smooth-scroll to it.
function jumpTop() {
  const html = document.documentElement;
  const prev = html.style.scrollBehavior;
  html.style.scrollBehavior = "auto";
  window.scrollTo(0, 0);
  html.style.scrollBehavior = prev;
}

export function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      // The destination may be a lazy page: keep looking for the target for
      // up to ~1.5s (Ask links deep into articles, 2026-11-28), then give up
      // and land at the top.
      let tries = 0;
      let raf = 0;
      const seek = () => {
        const el = document.getElementById(id);
        if (el) { el.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
        if (++tries > 90) { jumpTop(); return; }
        raf = requestAnimationFrame(seek);
      };
      raf = requestAnimationFrame(seek);
      return () => cancelAnimationFrame(raf);
    }
    jumpTop();
  }, [pathname, hash]);
  return null;
}

// Replays a short "settle" animation on every path change so pages arrive
// continuously instead of snapping. Keyed by pathname (hash changes don't
// re-fire). CSS lives in index.css (.route-fade); honors reduced-motion.
export function PageFade({ children }: { children: ReactNode }) {
  const { pathname, key } = useLocation();
  // Skip the settle on the initial document load so first paint doesn't
  // flicker; only animate on client navigations. React Router gives the
  // initial history entry the key "default"; every navigation mints a new one.
  const initial = key === "default";
  return (
    <div key={pathname} className={initial ? undefined : "route-fade"}>
      {children}
    </div>
  );
}
