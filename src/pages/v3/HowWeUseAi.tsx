import { AI_COMMITMENTS } from "../../data/aiCommitments";
import "./home-refactor.css";

// "How we use AI, and how we don't" (site audit, 2026-12-21). The section is
// the site's two-column spread (rail and hairline list), on the tokens every
// other section uses. The five lines live in data/aiCommitments.ts. `id`
// doubles as the anchor.
export function HowWeUseAi({ id = "how-we-use-ai" }: { id?: string }) {
  return <section id={id} className="v3-section v3-shell v3-depth ha" aria-labelledby={`${id}-h`}>
    <div className="v3-depth-rail">
      <p className="v3-kicker">How we use AI</p>
      <h2 id={`${id}-h`}>How we use AI, and how we don’t.</h2>
    </div>
    <ol className="v3-depth-list ha-list">{AI_COMMITMENTS.map((c, i) => <li key={c.lead}>
      <span aria-hidden="true">0{i + 1}</span>
      <div><strong>{c.lead}</strong>{c.body && <p>{c.body}</p>}</div>
    </li>)}</ol>
  </section>;
}
