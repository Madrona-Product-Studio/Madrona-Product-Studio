// What the nav menus show (Charlie, 2026-12-29: Services, Apps and Resources
// each open a panel with the top few things to explore, a line on each, and
// one featured next step). Everything here is drawn from the site's own data,
// so a renamed app or article follows through.
import { studioProducts, sortProducts, STAGE_META } from "../../data/studioProducts";
import { SETUP_SPRINT } from "../../data/offer";
import { agents } from "../../data/agents";

export type NavSectionKey = "services" | "apps" | "resources";
export type NavItem = { title: string; desc: string; href: string; tag?: string; external?: boolean };
export type NavSection = {
  key: NavSectionKey; label: string; items: NavItem[];
  all: { label: string; href: string };
  feature: { kicker: string; title: string; desc: string; cta: string; href: string };
};

const apps = sortProducts(studioProducts);

export const NAV_SECTIONS: NavSection[] = [
  {
    key: "services", label: "Services",
    items: [
      { title: "AI for the routine work", desc: "Invoices, inbox, follow-up and reports", href: "/services/ai-operations" },
      { title: "A brand and website", desc: "A site you are proud to send people to", href: "/services/brand-website" },
      { title: "An online store", desc: "Take orders online and bring customers back", href: "/services/ecommerce-loyalty" },
      { title: "A new app or product", desc: "From an idea to a first version people use", href: "/services/new-products" },
    ],
    all: { label: "All services", href: "/services" },
    feature: { kicker: "A first project", title: SETUP_SPRINT.name, desc: SETUP_SPRINT.promise, cta: "See what is included", href: SETUP_SPRINT.href },
  },
  {
    key: "apps", label: "Apps",
    items: apps.slice(0, 4).map((p) => ({
      title: p.name, desc: p.shortDescription, tag: STAGE_META[p.stage].label,
      href: p.primaryAction?.href ?? "/apps", external: !!p.primaryAction?.external,
    })),
    all: { label: `All ${apps.length} apps`, href: "/apps" },
    feature: { kicker: "How we build", title: "The engine behind everything we ship.", desc: "The platform every app here is built on.", cta: "Read the piece", href: "/thinking/under-the-hood" },
  },
  {
    key: "resources", label: "Resources",
    // The Resources page's own three sections, in page order (Charlie,
    // 2026-12-29), with the assessment as the featured step.
    items: [
      { title: "Getting started with AI", desc: "Start here: the pieces we point people to first", href: "/resources#start" },
      { title: "Tools we deploy", desc: `${agents.length} interactive demos of AI doing real jobs`, href: "/resources#tools" },
      { title: "How we think about building", desc: "Essays, guides, and artifacts from the studio", href: "/resources#articles" },
    ],
    all: { label: "All resources", href: "/resources" },
    feature: { kicker: "Free · 2 minutes", title: "Where does your week actually go?", desc: "A short, honest map of where AI can help. No email needed.", cta: "Take the assessment", href: "/ai-opportunities" },
  },
];

