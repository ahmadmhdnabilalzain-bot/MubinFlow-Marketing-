// The renders, the stops for a person and the totals.
import type { RunData } from "./page-data";
import { expertUseCards } from "./page-intake";
import { esc, fold, kv, section, usd, verbatim } from "./page-html";

type Rec = Record<string, any>;

const MEASURE = ["technical", "loudness", "shotBoundaries",
  "clippingAndSilence"];

/** What the viewer answered, and what is held for the client. */
function viewerTable(v: Rec | undefined): string {
  if (!v || v.status !== "present") {
    return `<p class=bad>The viewer gave no report: ${esc(v?.why
      ?? "none was asked")}. Every question is held for the client.</p>`;
  }
  const rows = (v.report.answers as Rec[]).map((x) => `<tr><td>${esc(
    x.question)}</td><td>${esc(x.result)}</td><td>${esc(x.confidence
    ?? "")}</td><td>${esc(x.problemFound ?? "")}</td><td>${esc(
    x.reasonData ?? "")}</td></tr>`).join("");
  const held = (v.report.answers as Rec[]).filter((x) =>
    x.result !== "answered").map((x) => esc(x.question));
  return `<table><tr><th>Question</th><th>Result</th><th>Confidence</th>`
    + `<th>Problem found</th><th>Reason</th></tr>${rows}</table>`
    + `<p>Held for the client's own look and listen: ${held.join(", ")
      || "none"}.</p>`;
}

function analysisCard(a: Rec, pictures: Map<string, string>): string {
  const frames = (a.parts?.frames?.frames ?? []) as Rec[];
  const pics = frames.map((f) => pictures.get(f.ref)).filter(Boolean)
    .map((p) => `<img alt="a sampled frame" src="${esc(p)}">`).join("");
  const said = MEASURE.map((k) => `<dt>${esc(k)}</dt><dd>${kv(
    a.parts?.[k])}</dd>`).join("");
  return `<div class=card id="analysis-${esc(a.id)}"><b>File `
    + `${esc(a.file)}</b><p>Frames sampled:</p>${pics || "<p class=n>"
    + "none were kept</p>"}<p>Measured:</p><dl>${said}</dl>`
    + `<p>What the viewer answered:</p>${viewerTable(
      a.parts?.viewerReport)}${fold("The analysis, whole", kv(a.parts))}`
    + "</div>";
}

/** Renders: each job and file, with frames, measures and answers. */
export function rendersSection(d: RunData, pictures: Map<string, string>):
  string {
  const m = d.media;
  const parts: string[] = [];
  for (const j of m.jobs) {
    parts.push(`<div class=card><span class=tag>${esc(j.state)}</span> `
      + `job for ${esc(j.piece)}, ${esc(j.kind)}, model ${esc(j.model)}`
      + `${fold("The job, whole", kv(j))}</div>`);
  }
  for (const a of m.assets) {
    parts.push(`<div class=card><span class=tag>${esc(a.state)}</span> `
      + `file ${esc(a.master)}${fold("The file, whole", kv(a))}</div>`);
  }
  for (const a of m.analyses) parts.push(analysisCard(a, pictures));
  for (const x of d.docs.filter((y) =>
    y.record.envelope.artifact === "video-deliverable")) {
    const hold = (x.record.body as Rec).stillToConfirm ?? [];
    parts.push(`<div class=card>${esc(x.key)} carries these holds for the`
      + ` client: ${kv(hold)}</div>`);
  }
  return section("renders", "Renders",
    "Each picture or video that was made, its sampled frames, what was "
    + "measured, and what the viewer answered.",
  parts.join("") || "<p class=n>No render was made in this run.</p>");
}

/** The stops for a person and what was entered at each. */
export function stopsSection(d: RunData): string {
  const rows: { at: string; html: string; id?: string }[] = [];
  let last = "";
  for (const w of d.walks) {
    const key = w.waiting.join("|");
    if (w.waiting.length === 0 || key === last) continue;
    last = key;
    rows.push({ at: w.at, html: `<b>Stopped for a person.</b> Waiting `
      + `for: ${esc(w.waiting.join("; "))}.` });
  }
  for (const e of d.entered) {
    rows.push({ at: e.enteredAt, id: e.id, html: `<b>${esc(e.person)}</b>`
      + ` (${esc(e.by)}) gave "${esc(e.kind)}" on ${esc(e.givenAt)}`
      + `${e.authority ? ` under: "${esc(e.authority)}"` : ""}; `
      + `entered ${esc(e.enteredAt)}: ${esc(e.result)}.`
      + `${e.note ? ` Note: ${esc(e.note)}` : ""}` });
  }
  rows.sort((a, b) => a.at.localeCompare(b.at));
  const uses = expertUseCards(d);
  const body = (uses ? "<h3>Approved under \"let the expert decide\"</h3>"
    + uses : "") + rows.map((r) => `<div class=card${r.id
    ? ` id="dec-${esc(r.id)}"` : ""}>${esc(r.at)} ${r.html}`
    + "</div>").join("");
  return section("stops", "Stops for a person",
    "Where the work waited for a person, and the decision that was "
    + "entered, with who gave it and when.",
  body || "<p class=n>Nothing has waited yet.</p>");
}

/** Totals. */
export function totalsSection(d: RunData): string {
  const runs = d.tasks.flatMap((t) => t.run);
  const sum = (f: (r: Rec) => number) => runs.reduce((a, r) => a + f(r), 0);
  const secs = runs.reduce((a, r) => a + (Date.parse(r.endedAt)
    - Date.parse(r.startedAt)) / 1000, 0);
  const refused = d.tasks.flatMap((t) => t.attempts).flatMap((a) =>
    a.events).filter((e) => e.kind === "tool" && !e.accepted).length;
  const list = [["Documents (versions)", d.docs.length],
    ["Agent runs", runs.length],
    ["Runs that failed", runs.filter((r) => r.state !== "done").length],
    ["Tool calls refused", refused],
    ["Words in (tokens)", sum((r) => r.usage.inputTokens)],
    ["Words out (tokens)", sum((r) => r.usage.outputTokens)],
    ["Time in runs (seconds)", secs.toFixed(1)],
    ["Cost of the runs", usd(sum((r) => Number(r.actualCost)))],
    ["Decisions entered", d.entered.length]];
  return section("totals", "Totals", "Added up from the records above.",
    `<dl>${list.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`)
      .join("")}</dl>${fold("Audit trail of the client",
      verbatim(d.audit))}`);
}
