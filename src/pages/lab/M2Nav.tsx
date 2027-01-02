import { openAsk } from "../../lib/ask";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import MadronaLogo from "./MadronaLogo";
import SkySwitcher from "./SkySwitcher";
import { ctaClick, track } from "../../lib/analytics";
import { useFocusTrap } from "./useFocusTrap";
import { NAV_SECTIONS, type NavItem, type NavSectionKey } from "./navSections";

type NavKey = "apps" | "resources" | "services" | "open" | "about";

// Functional labels: Services · Apps · Resources (Charlie 2026-09-30:
// Services first; Tools and Articles merged into Resources). ("Products" became
// "Apps" 2026-09-10, Charlie — the /apps route always matched.)
// "Tools" is the deployable-agent gallery (moved from /agents). Nav links stay
// ink; only the active page carries the bark accent.
const LINKS: { href: string; label: string; key: NavKey; primary?: boolean }[] = [
  { href: "/services", label: "Services", key: "services" },
  { href: "/apps", label: "Apps", key: "apps" },
  { href: "/resources", label: "Resources", key: "resources" },
  // "Open" is out of the nav while the /open page gets redesigned (2026-08-15).
  // The page stays live — /thinking essays and /services still deep-link it.
  { href: "/about", label: "About", key: "about" },
];

// One link in a menu: in-site routes go through the router, an app's own site
// opens in a new tab.
function MenuLink({ item, className, onGo, children }: { item: NavItem; className: string; onGo: () => void; children: ReactNode }) {
  return item.external
    ? <a className={className} href={item.href} target="_blank" rel="noopener noreferrer" onClick={onGo}>{children}</a>
    : <Link className={className} to={item.href} onClick={onGo}>{children}</Link>;
}

export default function M2Nav({ active }: { active?: NavKey }) {
  const [open, setOpen] = useState(false);
  // Desktop: which panel is open. Phone drawer: which section is unfolded
  // (the page you are on, else Services).
  const [dd, setDd] = useState<NavSectionKey | null>(null);
  const [fold, setFold] = useState<NavSectionKey | null>(NAV_SECTIONS.some(s => s.key === active) ? (active as NavSectionKey) : "services");
  const navRef = useRef<HTMLElement>(null);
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
      if (!navRef.current?.contains(event.target as Node)) setDd(null);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDd(null);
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
        <nav ref={navRef} aria-label="Primary" onMouseLeave={() => setDd(null)} onBlur={(e) => { if (!navRef.current?.contains(e.relatedTarget as Node)) setDd(null); }}>
          {LINKS.map((l) => {
            const sec = NAV_SECTIONS.find(s => s.key === l.key);
            if (!sec) return <Link key={l.key} to={l.href} className={l.primary ? "is-primary" : undefined} aria-current={active === l.key ? "page" : undefined} onMouseEnter={() => setDd(null)}>{l.label}</Link>;
            const isOpen = dd === sec.key;
            const close = () => setDd(null);
            return (
              <div className={`m2-nav-dd${isOpen ? " is-open" : ""}`} key={sec.key} onPointerEnter={(e) => { if (e.pointerType === "mouse") setDd(sec.key); }}>
                <button className={`m2-nav-dd-trigger${active === sec.key ? " is-active" : ""}`} type="button" aria-expanded={isOpen} aria-controls={`m2-nav-${sec.key}`} onClick={() => setDd(o => (o === sec.key ? null : sec.key))}>{sec.label} <span className="m2-nav-caret" aria-hidden="true">⌄</span></button>
                <div className="m2-nav-pop" id={`m2-nav-${sec.key}`}>
                  <div className="m2-nav-panel">
                    <div className="m2-nav-list">
                      {sec.items.map(item => (
                        <MenuLink item={item} className="m2-nav-row" key={item.title} onGo={close}>
                          <span className="m2-nav-row-text"><strong>{item.title}</strong><span>{item.desc}</span></span>
                          {item.tag ? <span className="m2-nav-tag">{item.tag}</span> : <span className="m2-nav-go" aria-hidden="true">→</span>}
                        </MenuLink>
                      ))}
                      <Link className="m2-nav-all" to={sec.all.href} onClick={close}>{sec.all.label} <span aria-hidden="true">→</span></Link>
                    </div>
                    <Link className="m2-nav-feature" to={sec.feature.href} onClick={() => { ctaClick(sec.feature.cta, sec.feature.href, `nav-${sec.key}`)(); close(); }}>
                      <span className="m2-nav-feature-kicker">{sec.feature.kicker}</span>
                      <strong>{sec.feature.title}</strong>
                      <span className="m2-nav-feature-desc">{sec.feature.desc}</span>
                      <span className="m2-nav-feature-cta">{sec.feature.cta} <span aria-hidden="true">→</span></span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
          {/* The way into Ask on every page (2027-01: the corner button is gone). */}
          <button type="button" className="m2-nav-ask" onMouseEnter={() => setDd(null)} onClick={() => openAsk(undefined, { source: "nav" })}>Ask a question</button>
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
          {NAV_SECTIONS.map(sec => {
            const isOpen = fold === sec.key;
            return (
              <div className={`m2-navmenu-sec${isOpen ? " is-open" : ""}`} key={sec.key}>
                <button type="button" className={`m2-navmenu-parent m2-navmenu-toggle${active === sec.key ? " is-active" : ""}`} aria-expanded={isOpen} aria-controls={`m2-navmenu-${sec.key}`} onClick={() => setFold(f => (f === sec.key ? null : sec.key))}>
                  {sec.label}<span className="m2-navmenu-sign" aria-hidden="true" />
                </button>
                <div className="m2-navmenu-fold" id={`m2-navmenu-${sec.key}`} inert={!isOpen}>
                  <div>
                    {sec.items.map(item => (
                      <MenuLink item={item} className="m2-navmenu-row" key={item.title} onGo={() => setOpen(false)}><strong>{item.title}</strong><span>{item.desc}</span></MenuLink>
                    ))}
                    <Link className="m2-navmenu-all" to={sec.all.href} onClick={() => setOpen(false)}>{sec.all.label} <span aria-hidden="true">→</span></Link>
                  </div>
                </div>
              </div>
            );
          })}
          <Link className="m2-navmenu-parent" to="/about" aria-current={active === "about" ? "page" : undefined} onClick={() => setOpen(false)}>About</Link>
          <button type="button" className="m2-navmenu-parent m2-navmenu-ask" onClick={() => { setOpen(false); openAsk(undefined, { source: "nav-drawer", returnTo: burgerRef.current }); }}>Ask a question</button>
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
