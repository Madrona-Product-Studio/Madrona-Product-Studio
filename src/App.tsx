import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ScrollToTop, PageFade } from "./components/RouteMotion";
// The home, the services overview, the four service doors (the most-clicked
// links off the home), the products page and /connect stay eager so the
// core path never waits on a chunk. Everything else is route-split so that
// only its own CSS (playbook.css, agent-demo.css, charlie.css...) rides
// along; those were previously render-blocking on every page.
import ServicesV3 from "./pages/v3/ServicesV3";
import HomeV3 from "./pages/v3/HomeV3";
import MadronaV2Apps from "./pages/lab/MadronaV2Apps";
import MadronaV2Connect from "./pages/lab/MadronaV2Connect";
import RouteGround from "./components/RouteGround";
import AskMadrona from "./components/AskMadrona";
const MadronaV2About = lazy(() => import("./pages/lab/MadronaV2About"));
// Resources: Tools + Articles in one place (2026-09-30). /tools and
// /thinking 301 here in vercel.json; their detail pages keep their URLs.
const Resources = lazy(() => import("./pages/lab/Resources"));
// AI & Operations is a landing page (2026-10-05; /ai-setup 301s here).
const AiSetupPage = lazy(() => import("./pages/v3/AiSetupPage"));
const BrandLandingPage = lazy(() => import("./pages/v3/BrandLandingPage"));
const CommerceLandingPage = lazy(() => import("./pages/v3/CommerceLandingPage"));
const ProductLandingPage = lazy(() => import("./pages/v3/ProductLandingPage"));
const GettingStartedNote = lazy(() => import("./pages/lab/GettingStartedNote"));
const PromptPackNote = lazy(() => import("./pages/lab/PromptPackNote"));
const CharliePage = lazy(() => import("./pages/v3/CharliePage"));
const MadronaV2Thesis = lazy(() => import("./pages/lab/MadronaV2Thesis"));
const MadronaV2EngineNote = lazy(() => import("./pages/lab/MadronaV2EngineNote"));
const MadronaV2AgenticNote = lazy(() => import("./pages/lab/MadronaV2AgenticNote"));
const MadronaV2StarterGuideNote = lazy(() => import("./pages/lab/MadronaV2StarterGuideNote"));
const MadronaV2SystemNote = lazy(() => import("./pages/lab/MadronaV2SystemNote"));
const MadronaV2InventoryNote = lazy(() => import("./pages/lab/MadronaV2InventoryNote"));
const MadronaV2Open = lazy(() => import("./pages/lab/MadronaV2Open"));
const MadronaSystem = lazy(() => import("./pages/lab/MadronaSystem"));
const AskPage = lazy(() => import("./pages/v3/AskPage"));
const NotFound = lazy(() => import("./pages/NotFound"));
const WhereToStart = lazy(() => import("./pages/v3/WhereToStart"));
const PitchKit = lazy(() => import("./pages/lab/PitchKit"));
const AgentDemoPage = lazy(() => import("./pages/lab/AgentDemoPage"));
// TEMP (2026-12-06): Ask Madrona design options lab. Remove before merging.
const AskLab = lazy(() => import("./pages/lab/AskLab"));

// Retired URLs (old /agents, /pov, /current, /work, /how-it-works, the /v3
// previews, the old assessment slugs, and the /lab/madrona-v2 pages) are
// 301'd by vercel.json before the app ever loads, so they are not mirrored
// here. Add a redirect there, not a client-side <Navigate>.

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <PageFade>
      <Suspense fallback={<RouteGround />}>
      <Routes>
        {/* V3 promoted 2026-08-29: the redesign is the live site. */}
        <Route path="/" element={<HomeV3 />} />
        <Route path="services/ai-operations" element={<AiSetupPage />} />
        <Route path="services/brand-website" element={<BrandLandingPage />} />
        <Route path="services/ecommerce-loyalty" element={<CommerceLandingPage />} />
        <Route path="services/new-products" element={<ProductLandingPage />} />
        {/* Charlie's public positioning page — sendable, out of the nav.
            Sibling of the internal /pitch-kit rehearsal surface. */}
        <Route path="charlie" element={<CharliePage />} />
        <Route path="services" element={<ServicesV3 />} />
        <Route path="apps" element={<MadronaV2Apps />} />
        <Route path="connect" element={<MadronaV2Connect />} />
        <Route path="ask" element={<AskPage />} />
        <Route path="about" element={<MadronaV2About />} />
        {/* Thinking — the studio feed (renamed from Our POV 2026-08-07). */}
        <Route path="resources" element={<Resources />} />
        <Route path="thinking/getting-started-with-ai" element={<GettingStartedNote />} />
        <Route path="thinking/ai-prompt-starter-pack" element={<PromptPackNote />} />
        <Route path="thinking/under-the-hood" element={<MadronaV2EngineNote />} />
        <Route path="thinking/the-era-of-agentic-operations" element={<MadronaV2AgenticNote />} />
        <Route path="thinking/starter-guide-to-building-with-ai" element={<MadronaV2StarterGuideNote />} />
        <Route path="thinking/solve-the-system-not-the-symptom" element={<MadronaV2SystemNote />} />
        <Route path="thinking/ai-tools-for-small-business" element={<MadronaV2InventoryNote />} />
        <Route path="open" element={<MadronaV2Open />} />
        {/* Tools — the deployable-agent gallery + one interactive demo per
            agent, all one data-driven page (data/agents.ts + data/agentDemos)
            on the AgentConsole engine. Unknown slugs redirect to /tools from
            old URLs redirect below. */}
        <Route path="tools/:slug" element={<AgentDemoPage />} />
        <Route path="thesis" element={<MadronaV2Thesis />} />
        {/* AI Opportunity Assessment — the refocused free assessment
            (docs/redesign-2026-08/ai-opportunity-spec.md). Canonical URL is
            /ai-opportunities (Charlie sign-off 2026-09-01). */}
        <Route path="ai-opportunities" element={<WhereToStart />} />
        {/* Internal design-system study — kept routable for working sessions,
            but never linked from the public site. */}
        <Route path="lab/madrona-system" element={<MadronaSystem />} />
        {/* TEMP (2026-12-06): Ask design options, noindex, unlinked. Remove before merging. */}
        <Route path="lab/ask-options" element={<AskLab />} />
        {/* Charlie's positioning kit — internal, unlinked, noindex. Source of
            truth: charlie-hq/job-search/pitch-kit.md. */}
        <Route path="pitch-kit" element={<PitchKit />} />

        {/* Unknown URLs get a real 404 (the prerender emits dist/404.html
            from the same copy for direct hits). */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
      </PageFade>
      <AskMadrona />
    </BrowserRouter>
  );
}
