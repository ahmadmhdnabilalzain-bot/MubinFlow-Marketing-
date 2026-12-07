// What the client wrote at intake, sorted by what each statement is,
// and each use of "let the expert decide": who decided, on whose
// choice, and why. Both are read from the host's records as kept.
import type { RunData } from "./page-data";
import { esc, kv, section } from "./page-html";
import { questionsLine } from "./questions";

type Rec = Record<string, any>;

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
