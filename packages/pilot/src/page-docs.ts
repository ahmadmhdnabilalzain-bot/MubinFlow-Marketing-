// The documents, in the order they were made.
import { marketingFieldText } from "@payroll/contract";
import type { RunData } from "./page-data";
import { esc, fold, kv, section, verbatim } from "./page-html";

type Rec = Record<string, any>;

/** The anchor of a document version, `artifact@version`. */
export const docId = (key: string) => `doc-${key.replace("@", "-v")}`;

const AGENT = (d: RunData, key: string) => d.tasks.filter((t) =>
  `${t.task.artifact}@${t.task.version}` === key)
  .map((t) => `${t.task.agent} (${t.task.step})`).join(", ");

function people(e: Rec): string {
  const out: string[] = [];
  out.push(`<p>Made by <b>${esc(e.author)}</b> on ${esc(e.date)}.</p>`);
  const rev = (e.reviews ?? []) as Rec[];
  out.push(rev.length === 0 ? "<p class=n>No review is recorded.</p>"
    : `<p>Reviewed by ${rev.map((r) => `<b>${esc(r.by)}</b>`)
      .join(", ")}.</p>${rev.map((r) =>
      `<div class=card>${kv(r)}</div>`).join("")}`);
  const steps: [string, unknown][] = [["Signed off", e.signOff],
    ["Approved by the client", e.clientApproval],
    ["Released", e.release], ["Approval", e.approval]];
  for (const [name, v] of steps) {
    if (v) out.push(`<p><b>${name}:</b></p><div class=card>${kv(v)}`
      + "</div>");
  }
  return out.join("");
}

/** The proposal's fields as the client reads them: what is not set
 * says "not set". */
function proposalFields(body: Rec): string {
  const rows = Object.entries(body).flatMap(([sec, v]) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.entries(v as Rec).map(([f, x]) =>
        `<dt>${esc(sec)}: ${esc(f)}</dt><dd>${esc(marketingFieldText(
          x))}</dd>`) : []);
  return `<dl>${rows.join("")}</dl>`;
}

function one(d: RunData, x: RunData["docs"][number]): string {
  const e = x.record.envelope as Rec;
  const by = AGENT(d, x.key);
  const head = `<span class=tag>${esc(e.status)}</span> ${esc(e.artifact)}`
    + ` version ${esc(e.version)}`;
  return `<div class=card id="${docId(x.key)}"><details>`
    + `<summary>${head}</summary>`
    + `${by ? `<p>Made in the run of: ${esc(by)}.</p>` : ""}${people(e)}`
    + `${e.artifact === "proposal" ? fold("Its fields, as the client "
      + "reads them", proposalFields(x.record.body)) : ""}`
    + `${fold("What it says, as written", verbatim(x.record.body))}`
    + `${fold("The envelope, whole", verbatim(e))}</details></div>`;
}

/** The documents section. */
export function documentsSection(d: RunData): string {
  const body = d.docs.length === 0 ? "<p class=n>No document yet.</p>"
    : d.docs.map((x) => one(d, x)).join("");
  return section("documents", "Documents",
    "Every version, in the order it was made: who made it, who "
    + "reviewed and signed it, and what the people said.", body);
}
