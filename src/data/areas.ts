// The four areas, as visitors see them (2026-09-30): one source for the
// homepage spreads (AreasSection), the /services index, and the four area
// pages, so the headline, the one-line promise, and "what we make" read the
// same everywhere. Each area's landing page carries its own deeper copy.
// Canon order: AI & Operations leads.
// 2027-01-02 (Charlie): plain names everywhere a visitor reads one: "AI for
// the routine work", "A brand and website", "An online store", "A new app or
// product". Page titles, descriptions and structured data keep the searched
// words (src/data/siteMeta.mjs, index.html), and no address changed.
// The four area ids (formerly in services.ts, retired 2026-10-05 when every
// area became a landing page with its copy in its own page file).
export type ServiceId = "operations-and-ai" | "brand-and-web" | "ecommerce-and-loyalty" | "new-products";

export interface Area {
  slug: string;          // anchor + CSS hook: #area-<slug>
  serviceId: ServiceId;  // the matching entry in services.ts
  route: string;
  name: string;
  headline: string;      // the outcome, stated; a short form of the area landing page's hero (2026-10-06)
  does: string;          // one line: what we do about it
  makes: string[];       // homepage rail: three plain lines
}

export const AREAS: Area[] = [
  {
    slug: "ai-operations",
    serviceId: "operations-and-ai",
    route: "/services/ai-operations",
    name: "AI for the routine work",
    headline: "The invoices, inbox, and follow-up, handled.",
    does: "Practical AI and tools built on your real workflows, with a person checking anything that matters.",
    makes: ["Bookkeeping and invoicing agents", "Customer inbox triage", "A command center for the business"],
  },
  {
    slug: "brand-website",
    serviceId: "brand-and-web",
    route: "/services/brand-website",
    name: "A brand and website",
    headline: "A website you’re proud to send people to.",
    does: "Brands and websites, designed and built to a high bar.",
    makes: ["Websites, designed and built", "Brand systems and packaging", "Positioning and messaging"],
  },
  {
    // Charlie, 2026-10-01: Ecommerce & Loyalty replaced Growth & Retention.
    // Selling online and earning the second order are one journey, and it is
    // where the studio's background is deepest (agency e-commerce platforms,
    // REI's membership relaunch).
    slug: "ecommerce-loyalty",
    serviceId: "ecommerce-and-loyalty",
    route: "/services/ecommerce-loyalty",
    name: "An online store",
    headline: "Sell online, and turn first orders into regulars.",
    does: "Online stores that make buying easy, and the memberships, rewards, and follow-up that turn first orders into regulars.",
    makes: ["Online stores and Shopify builds", "Memberships and rewards", "Reorders and win-back follow-up"],
  },
  {
    slug: "new-products",
    serviceId: "new-products",
    route: "/services/new-products",
    name: "A new app or product",
    headline: "Turn a good idea into a real product.",
    does: "From prototype to launched product. We build and run our own, so we know what launching takes.",
    makes: [],
  },
];

