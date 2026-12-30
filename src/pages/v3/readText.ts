// The read as plain text: what the emailed copy carries. Same plan as the
// card, in order, with the link URLs spelled out. No HTML on purpose;
// a read is a document, and plain text survives every mail client.

import { REPORT_READING, type OpportunityReportData } from "./opportunityEngine.js";

export const SITE_ORIGIN = "https://madronaproduct.com";

export function renderReadText(report: OpportunityReportData, opts: { permalink: string; today: string }): string {
  const lines: string[] = [];
  const url = (path: string) => `${SITE_ORIGIN}${path}`;

  lines.push("AI OPPORTUNITY ASSESSMENT");
  lines.push(`Madrona Product Studio · ${opts.today}`);
  lines.push("");
  if (report.moves.length) {
    lines.push("WHERE TO START");
    lines.push("");
    report.moves.forEach(({ move }, i) => {
      lines.push(`${i + 1}. ${move.headline}${i === 0 ? " (start here)" : ""}`);
      lines.push(`   ${move.support}`);
      for (const res of move.resources) lines.push(`   ${res.linkLabel}: ${url(res.href)}`);
      lines.push("");
    });
  } else {
    lines.push("Nothing urgent flagged. Worth retaking in a month if the week changes.");
    lines.push("");
  }

  if (report.also.length) {
    lines.push("FOR LATER");
    for (const item of report.also) lines.push(`- ${item.label}${item.afterStep ? `, after step ${item.afterStep}` : ""}. ${item.proofLabel}: ${url(item.proofHref)}`);
    lines.push("");
  }

  if (report.map.staysYours.length) {
    lines.push("WHAT STAYS YOURS");
    lines.push(report.map.staysYours.join(" "));
    lines.push("");
  }
  if (report.notes.length) {
    lines.push("YOU ALSO TOLD US");
    for (const line of report.notes) lines.push(line);
    lines.push("");
  }

  lines.push("WORTH READING");
  for (const res of REPORT_READING) lines.push(`- ${res.linkLabel}: ${url(res.href)}`);
  lines.push("");

  lines.push("This report lives at:");
  lines.push(opts.permalink);
  lines.push("");
  lines.push("WANT IT SET UP FOR YOU?");
  lines.push("Madrona Product Studio is a small, senior product studio in the Pacific Northwest. We set up AI for owner-run businesses, starting with the first step in this report.");
  lines.push(`Web: ${SITE_ORIGIN}`);
  lines.push("Email: hello@madronaproduct.com");
  lines.push(`Tell us about your project: ${url("/connect")}`);
  lines.push("");
  lines.push("Built from your answers. A free report from Madrona Product Studio.");
  return lines.join("\n");
}
