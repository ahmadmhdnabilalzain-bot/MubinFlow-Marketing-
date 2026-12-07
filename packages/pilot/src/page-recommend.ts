// "The agency's recommendation": each of the nine assessments under its
// maker and its signer, the six reviewers' positions and the signer's
// decision, as the records say them. Nothing is added to them.
import type { RunData } from "./page-data";
import { docId } from "./page-docs";
import { esc, section } from "./page-html";

type Rec = Record<string, any>;
const DISCIPLINES = ["social", "copy", "design", "arabic", "search",
  "paid", "conversion", "lifecycle", "website"];

const latest = (d: RunData, artifact: string) => d.docs
  .filter((x) => x.record.envelope.artifact === artifact)
  .sort((a, b) => a.record.envelope.version - b.record.envelope.version)
  .at(-1);

function topThree(body: Rec): string {
  const byId = new Map<string, Rec>((body.opportunities ?? []).map(
    (o: Rec) => [o.id, o]));
  const rows = ((body.topThree ?? []) as string[]).map((id) =>
    `<li>${esc(byId.get(id)?.action ?? id)} <span class=n>(${esc(
      byId.get(id)?.canStart ?? "")})</span></li>`);
  return rows.length === 0 ? "" : `<ol>${rows.join("")}</ol>`;
}

function assessment(d: RunData, kind: string): string {
  const id = `assessment-${kind}`;
  const x = latest(d, id);
  if (!x) return `<div class=card><b>${esc(kind)}</b>: <span class=n>`
    + "not made yet.</span></div>";
  const e = x.record.envelope as Rec;
  const at = e.signOff ? `signed by <b>${esc(e.signOff.by)}</b> on ${esc(
    e.signOff.date)}` : `<b class=bad>not signed</b> (${esc(e.status)})`;
  return `<div class=card><b>${esc(kind)}</b>: made by <b>${esc(e.author)}`
    + `</b>, ${at}. <a href="#${docId(x.key)}">The document</a>`
    + `${topThree(x.record.body)}</div>`;
}

function positions(e: Rec): string {
  const rev = (e.reviews ?? []) as Rec[];
  if (rev.length === 0) return "<p class=n>No reviewer has spoken yet.</p>";
  return `<ul>${rev.map((r) => `<li><b>${esc(r.by)}</b> ${esc(r.verdict)}`
    + `: ${esc(r.note ?? "no note")}</li>`).join("")}</ul>`;
}

function budgetOf(d: RunData): string {
  const b = d.budgets.at(-1);
  if (!b) return "<p>No budget is entered.</p>";
  const how = b.via === "tier-choice" ? "written from the client's choice"
    : "entered by the client";
  return `<p>The budget, ${how}: AED ${esc(b.budgets.contentCreating)} for `
    + `content and AED ${esc(b.budgets.boostingAndOthers)} for boosting `
    + `(${esc(b.period)}).</p>`;
}

function decision(e: Rec): string {
  const sign = e.signOff ? `The ${esc(e.signOff.by)} signed it on ${esc(
    e.signOff.date)}.` : "It is not signed.";
  const ca = e.clientApproval
    ? ` The client chose on ${esc(e.clientApproval.date)}: ${esc(
      e.clientApproval.proof)}.`
    : " It waits for the client to read it and choose.";
  return `<p>${sign}${ca}</p>`;
}

/** The recommendation section; empty when no assessment was made. */
export function recommendationSection(d: RunData): string {
  const rec = latest(d, "agency-recommendation");
  const made = DISCIPLINES.filter((k) => latest(d, `assessment-${k}`));
  if (!rec && made.length === 0) return "";
  const e = rec?.record.envelope as Rec | undefined;
  const inner = `<h3>The nine assessments</h3>${DISCIPLINES.map((k) =>
    assessment(d, k)).join("")}<h3>The recommendation</h3>`
    + (rec && e ? `<p><a href="#${docId(rec.key)}">The document</a>, made by `
      + `<b>${esc(e.author)}</b>, status ${esc(e.status)}.</p>`
      + `<h4>The reviewers' positions</h4>${positions(e)}`
      + `<h4>The signer's decision</h4>${decision(e)}${budgetOf(d)}`
      : "<p class=n>It starts when all nine are signed.</p>");
  return section("recommendation", "The agency's recommendation",
    "What each discipline saw from outside, who signed it, what the "
    + "other heads said and what the managing director decided.", inner);
}
