// What the client wrote at intake, sorted by what each statement is,
// and each use of "let the expert decide": who decided, on whose
// choice, and why. Both are read from the host's records as kept.
import type { FileNote } from "./ledger";
import type { RunData } from "./page-data";
import { esc, kv, section } from "./page-html";
import { questionsLine } from "./questions";

type Rec = Record<string, any>;

const cost = (m: number) => `$${(m / 1_000_000).toFixed(3)}`;

/** The intake record's account of a paper: its parts and fields. */
function kept(d: RunData, id: string): { parts: string; found: string } {
  const rec = ((d.intake?.reads ?? []) as Rec[]).find((x) =>
    String(x.ref).includes(id));
  if (!rec) return { parts: "", found: "" };
  const held = (rec.parts as Rec[]).filter((p) => p.held).length;
  return { parts: `; kept whole in ${rec.parts.length} parts (${held} held)`,
    found: (rec.fields as Rec[]).map((f) => `${f.field}: ${f.value} `
      + `(page ${f.page}, ${f.basis})`).join("; ") };
}

function readRow(r: FileNote, name: string, d: RunData): string {
  const k = kept(d, r.id);
  const how = (r.pages.length === 0 ? "nothing read" : r.pages.map((p) =>
    `page ${p.page} ${p.how}`).join(", ")) + k.parts;
  const found = k.found || r.fields.map((f) => `${f.field}: ${f.value} `
    + `(page ${f.page})`).join("; ");
  const model = r.model ? `${r.model}, ${r.ms} ms, ${cost(r.costMicros)}`
    : "none needed";
  const left = [...r.leftOut, r.unreadableMarks > 0
    ? `${r.unreadableMarks} parts marked unreadable` : ""]
    .filter((x) => x !== "").join("; ") || "nothing";
  return `<tr><td>${esc(name)}</td><td>${esc(r.purpose)} / ${esc(r.kind)}`
    + `</td><td>${esc(r.outcome)}: ${esc(how)}</td><td>${esc(model)}`
    + `</td><td>${esc(found || "none")}</td><td>${esc(left)}</td></tr>`;
}

/** Each attached file: how it was read, and what was found in it. */
export function readsSection(d: RunData): string {
  const latest = new Map(d.reads.map((r) => [r.id, r]));
  const rows = [...latest.values()].map((r) => readRow(r,
    d.attached.find((a) => a.id === r.id)?.path ?? r.id, d)).join("");
  return section("reads", "What the client's papers say",
    "Each file the client attached: how it was read (taken from the "
    + "file, or seen as a picture), by which model, and the fields it "
    + "states. These are the client's own papers saying so; nothing "
    + "here is checked.", rows === "" ? "<p class=n>No files were "
    + "attached.</p>" : `<table><tr><th>File</th><th>Purpose / kind</th>`
    + `<th>How read</th><th>Model, time, cost</th><th>Found</th>`
    + `<th>Left out</th></tr>${rows}</table>`);
}

/** The sorted statements of the intake notes, with their kinds. */
export function intakeSection(d: RunData): string {
  const sorted = (d.intake?.sorted ?? []) as Rec[];
  const rows = sorted.map((x) => `<tr><td>${esc(x.kind)}</td><td>${esc(
    x.held ? "held for a person" : "sorted")}</td><td>${esc(x.text)}`
    + "</td></tr>").join("");
  const none = d.intake ? "<p class=n>The notes were not sorted.</p>"
    : "<p class=n>No intake was entered.</p>";
  return section("intake", "What the client wrote",
    "The notes, statement by statement, with what each is: a fact, a "
    + "wish, a limit or a claim that needs proof. A held statement "
    + "counts as a claim until a person has looked.",
  sorted.length === 0 ? none : `<table><tr><th>Kind</th><th>State</th>`
    + `<th>Statement</th></tr>${rows}</table>`);
}

/** Each use of the client's choice to let the expert decide. */
export function expertUseCards(d: RunData): string {
  return d.expertUses.map((u) => `<div class=card id="use-${esc(u.id)}">`
    + `<b>The expert decided ${esc(u.covers)} ${esc(u.ref?.artifact)} `
    + `version ${esc(u.ref?.version)}</b> on ${esc(u.on)}, on the choice `
    + `of ${esc(u.restsOn?.name)} (${esc(u.restsOn?.role)}). Given as `
    + `${esc(u.givenAs?.name)}, ${esc(u.givenAs?.role)}. Why:`
    + `${kv(u.why)}Who took part:${kv(u.chain)}</div>`).join("");
}

/** One line on what the client was asked of the newest signed brief. */
export function questionsSection(d: RunData): string {
  const top = d.docs.filter((x) => x.record.envelope.artifact
    === "client-brief" && ["signed-off", "released"].includes(
    x.record.envelope.status)).sort((a, b) =>
    b.record.envelope.version - a.record.envelope.version)[0];
  const line = top ? questionsLine(top.record.body,
    top.record.envelope.version) : "";
  return line === "" ? "" : section("questions", "Questions for the client",
    "Asked once, in the client's words. The file names what waits for "
    + "each answer.", `<p>${esc(line)}</p>`);
}
