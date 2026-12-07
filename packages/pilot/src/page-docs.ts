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

const STATE: Record<string, string> = { open: "open", fixed: "fixed",
  withdrawn: "withdrawn", recorded: "recorded as an open item" };

/** The points of a review, with who closed each and how, and what the
 * maker answered. Nothing is dropped: a closed point stays listed. */
export function pointsBlock(e: Rec): string {
  const led = (e.ledger ?? []) as Rec[];
  const ans = (e.answers ?? []) as Rec[];
  if (led.length === 0 && ans.length === 0) return "";
  const row = (p: Rec) => `<tr><td>${esc(p.id)}</td><td>${esc(p.by)}`
    + `</td><td>${esc(p.kind)}${p.ground ? ` (${esc(p.ground)})` : ""}`
    + `</td><td>${esc(p.text)}<br><span class=n>${esc(p.rule)}</span></td>`
    + `<td>v${esc(p.version)}</td><td>${esc(STATE[p.state] ?? p.state)}`
    + `${p.closedBy ? ` by ${esc(p.closedBy)} in v${esc(p.closedIn)}` : ""}`
    + `${p.notFixed ? `, kept ${esc(p.notFixed)} time(s)` : ""}</td></tr>`;
  const table = led.length === 0 ? "" : "<table><tr><th>Point</th>"
    + "<th>By</th><th>Kind</th><th>Words</th><th>Raised</th>"
    + `<th>State</th></tr>${led.map(row).join("")}</table>`;
  const made = ans.length === 0 ? "" : "<p><b>The maker answered:</b></p>"
    + `<ul>${ans.map((a) => `<li>${esc(a.point)}: ${esc(a.done)}</li>`)
      .join("")}</ul>`;
  const back = e.returns ? `<p>Returned ${esc(e.returns)} time(s).</p>` : "";
  return `<p><b>Points:</b></p>${back}${table}${made}`;
}

function people(e: Rec): string {
  const out: string[] = [];
  out.push(`<p>Made by <b>${esc(e.author)}</b> on ${esc(e.date)}.</p>`);
  const rev = (e.reviews ?? []) as Rec[];
  out.push(rev.length === 0 ? "<p class=n>No review is recorded.</p>"
    : `<p>Reviewed by ${rev.map((r) => `<b>${esc(r.by)}</b>`)
      .join(", ")}.</p>${rev.map((r) =>
      `<div class=card>${kv(r)}</div>`).join("")}`);
  out.push(pointsBlock(e));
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
