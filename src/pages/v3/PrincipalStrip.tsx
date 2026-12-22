import { studioProfile } from "../../data/studioProfile";
import { imgProps } from "../../lib/responsiveImage";
import "./home-refactor.css";

// Who you work with, as one strip: the photo, the name, and the credential
// line published on /charlie. First used on the home page (Charlie,
// 2026-11-28); shared with /nonprofits so the two cannot drift.
const PEOPLE_LINE = "Former product leader at Microsoft, REI, and Healthline. Now builds and runs his own apps and products.";

export function PrincipalStrip() {
  return <div className="hw-people-me">
    <img {...imgProps(studioProfile.intro.portraitSrc, "80px")} alt="Charlie Koch" loading="lazy" decoding="async" />
    <div>
      <strong>Charlie Koch <span className="hw-people-role">Principal</span></strong>
      <p>{PEOPLE_LINE}</p>
    </div>
  </div>;
}
