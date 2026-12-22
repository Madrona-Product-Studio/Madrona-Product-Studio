import { AI_CLOSER, commitmentsFor, type CommitmentOverrides } from "../../data/aiCommitments";
import "./home-refactor.css";

// "How we use AI, and how we don't" (site audit, 2026-12-21). The section is
// the site's two-column spread (rail and hairline list), on the tokens every
// other section uses. The rules live in data/aiCommitments.ts; a page may
// override the wording of one rule by id. `id` doubles as the anchor.
export function HowWeUseAi({ id = "how-we-use-ai", overrides }: { id?: string; overrides?: CommitmentOverrides }) {
  return <section id={id} className="v3-section v3-shell v3-depth ha" aria-labelledby={`${id}-h`}>
    <div className="v3-depth-rail">
      <p className="v3-kicker">Ground rules</p>
      <h2 id={`${id}-h`}>How we use AI, and how we don’t.</h2>
    </div>
    <div>
      <ol className="v3-depth-list ha-list">{commitmentsFor(overrides).map((c, i) => <li key={c.id}>
        <span aria-hidden="true">0{i + 1}</span>
        <div><strong>{c.lead}</strong><p>{c.body}</p></div>
      </li>)}</ol>
      <p className="ha-closer">{AI_CLOSER}</p>
    </div>
  </section>;
}
