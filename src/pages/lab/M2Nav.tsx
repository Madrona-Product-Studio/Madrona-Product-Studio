import { openAsk } from "../../lib/ask";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import MadronaLogo from "./MadronaLogo";
import SkySwitcher from "./SkySwitcher";
import { ctaClick, track } from "../../lib/analytics";
import { useFocusTrap } from "./useFocusTrap";

type NavKey = "apps" | "resources" | "services" | "nonprofits" | "open" | "about";

// Functional labels: Services · Apps · Resources (Charlie 2026-09-30:
// Services first; Tools and Articles merged into Resources). ("Products" became
// "Apps" 2026-09-10, Charlie — the /apps route always matched.)
// "Tools" is the deployable-agent gallery (moved from /agents). Nav links stay
// ink; only the active page carries the bark accent.
const LINKS: { href: string; label: string; key: NavKey; primary?: boolean }[] = [
  { href: "/services", label: "Services", key: "services" },
  // Nonprofits (site audit, 2026-12-21): the one audience the positioning
  // adds, between Services and Apps.
  { href: "/nonprofits", label: "Nonprofits", key: "nonprofits" },
  { href: "/apps", label: "Apps", key: "apps" },
  { href: "/resources", label: "Resources", key: "resources" },
  // "Open" is out of the nav while the /open page gets redesigned (2026-08-15).
  // The page stays live — /thinking essays and /services still deep-link it.
  { href: "/about", label: "About", key: "about" },
];

const SERVICE_LINKS = [
  { href: "/services/ai-operations", label: "AI & automation" },
  { href: "/services/brand-website", label: "Branding & web design" },
  { href: "/services/ecommerce-loyalty", label: "Ecommerce & loyalty" },
  { href: "/services/new-products", label: "App & product development" },
];

export default function M2Nav({ active }: { active?: NavKey }) {
  const [open, setOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const servicesRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);

  // The drawer is a modal: focus lands on its close button, Tab stays
  // inside, and the burger gets focus back on close.
  useFocusTrap(menuRef, open, { initial: ".m2-navmenu-close", returnTo: burgerRef });

  // Lock body scroll + close on Escape while the mobile menu is open.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!servicesRef.current?.contains(event.target as Node)) setServicesOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setServicesOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <>
      <header className="m2-nav">
        <a className="m2-skip" href="#main">Skip to content</a>
        <Link className="m2-logo-link" to="/" aria-label="Madrona Product Studio home"><MadronaLogo decorative /></Link>
        <nav aria-label="Primary">
          {LINKS.map((l) => l.key === "services" ? (
            <div ref={servicesRef} className={`m2-nav-dd${servicesOpen ? " is-open" : ""}`} key={l.key} onMouseEnter={() => setServicesOpen(true)} onMouseLeave={() => setServicesOpen(false)} onBlur={(e) => { if (!servicesRef.current?.contains(e.relatedTarget as Node)) setServicesOpen(false); }}>
              <button className={`m2-nav-dd-trigger${active === "services" ? " is-active" : ""}`} type="button" aria-expanded={servicesOpen} aria-controls="m2-nav-services" onClick={() => setServicesOpen(o => !o)}>Services <span className="m2-nav-caret" aria-hidden="true">⌄</span></button>
              <div className="m2-nav-dd-menu" id="m2-nav-services">{SERVICE_LINKS.map(item => <Link to={item.href} key={item.href} tabIndex={servicesOpen ? 0 : -1} onClick={() => setServicesOpen(false)}>{item.label}</Link>)}<Link className="m2-nav-dd-all" to="/services" tabIndex={servicesOpen ? 0 : -1} onClick={() => setServicesOpen(false)}>All services <span aria-hidden="true">→</span></Link></div>
            </div>
          ) : <Link key={l.key} to={l.href} className={l.primary ? "is-primary" : undefined} aria-current={active === l.key ? "page" : undefined}>{l.label}</Link>)}
        </nav>
        <SkySwitcher />
        <Link className="m2-button m2-nav-cta" to="/connect" onClick={ctaClick("Tell us about your project", "/connect", "nav")}>Tell us about your project</Link>
        <button ref={burgerRef} className="m2-nav-burger" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}>
          <span className="m2-burger" aria-hidden="true"><span /><span /><span /></span>
        </button>
      </header>

      <div ref={menuRef} className={`m2-navmenu${open ? " is-open" : ""}`} role="dialog" aria-modal="true" aria-label="Menu" aria-hidden={!open}>
        <div className="m2-navmenu-bar">
          <Link className="m2-navmenu-logo" to="/" aria-label="Madrona Product Studio home" onClick={() => setOpen(false)}><MadronaLogo decorative /></Link>
          <button className="m2-navmenu-close" aria-label="Close menu" onClick={() => setOpen(false)}>
            <span className="m2-burger is-x" aria-hidden="true"><span /><span /><span /></span>
          </button>
        </div>
        <nav className="m2-navmenu-links" aria-label="Menu">
          <Link className="m2-navmenu-parent" to="/services" aria-current={active === "services" ? "page" : undefined} onClick={() => setOpen(false)}>Services</Link>
          <div className="m2-navmenu-children">{SERVICE_LINKS.map(item => <Link to={item.href} key={item.href} onClick={() => setOpen(false)}>{item.label}</Link>)}</div>
          <Link className="m2-navmenu-parent" to="/nonprofits" aria-current={active === "nonprofits" ? "page" : undefined} onClick={() => setOpen(false)}>Nonprofits</Link>
          <Link className="m2-navmenu-parent" to="/apps" aria-current={active === "apps" ? "page" : undefined} onClick={() => setOpen(false)}>Apps</Link>
          <Link className="m2-navmenu-parent" to="/resources" aria-current={active === "resources" ? "page" : undefined} onClick={() => setOpen(false)}>Resources</Link>
          <Link className="m2-navmenu-parent" to="/about" aria-current={active === "about" ? "page" : undefined} onClick={() => setOpen(false)}>About</Link>
          <button type="button" className="m2-navmenu-parent m2-navmenu-ask" onClick={() => { setOpen(false); openAsk(); }}>Ask a question</button>
        </nav>
        <div className="m2-navmenu-foot">
          <h2 className="m2-navmenu-title">Get started.</h2>
          <p className="m2-navmenu-invite">Tell us what you’re working on. We reply within two business days.</p>
          <Link className="m2-button m2-navmenu-primary" to="/connect#send" onClick={() => { ctaClick("Tell us about your project", "/connect#send", "nav-drawer")(); setOpen(false); }}>Tell us about your project</Link>
          <a className="m2-navmenu-email" href="mailto:hello@madronaproduct.com" onClick={() => { track("email_click", { source: "nav-drawer" }); setOpen(false); }}>or email hello@madronaproduct.com</a>
        </div>
      </div>
    </>
  );
}
