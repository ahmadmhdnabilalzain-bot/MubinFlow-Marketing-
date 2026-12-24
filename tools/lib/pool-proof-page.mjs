// The measure as two files: the page a person reads and the list of
// files behind each number. Figures and file names only.
import { RECORD } from "./pool-proof-record-files.mjs";

const pad = (cells) => `|${cells.join("|")}|`;
const table = (head, rows) => [pad(head), pad(head.map(() => "---")),
  ...rows.map(pad)];

const agentRows = (agents) => agents.map((a) => [a.id, a.verdict,
  a.served, a.calls, a.whole.length, a.part.length, a.used.length,
  a.said.length, a.named.length, a.unshown.length,
  a.false.length]);

const serviceRows = (agents) => agents.flatMap((a) => [...a.services]
  .map(([s, v]) => [a.id, s, v.calls, v.files.size]));

function evidence(agents) {
  return agents.flatMap((a) => a.used.flatMap(([file, words]) => [
    `- ${a.id}: \`${file}\``, `  "${words.slice(0, 74)}"`]));
}

function jobLines(cover, cost) {
  return ["An agent is counted for a job when a document of its route names "
    + "it as maker,", "reviewer or signer. The order must buy every service"
    + " of the route, video and", "paid ads included, or those agents are "
    + "not called.", "",
    ...table(["job (one order)", "new agents", "cost on record"],
      cover.jobs.map((j) => [j.job, j.adds.length,
        cost[j.job] ?? "none on record"])), "",
    "Cost of the stored jobs, the only prices on record:",
    ...Object.entries(cost).map(([r, c]) => `- ${r}: ${c}`), "",
  `No route's documents name: ${cover.uncovered.join(", ") || "none"}.`];
}

export function page(m, cover, cost, notes) {
  const n = (v) => m.agents.filter((a) => a.verdict === v).length;
  return ["# Pool use: proof from real records", "", ...notes.head, "",
    `Agents: ${m.agents.length}.`, `- proved: ${n("proved")}`,
    `- reached but not seen used: ${n("reached but not seen used")}`,
    `- no real record: ${n("no real record")}`, "",
    `Pool files: ${m.pool}.`, `- reached some real call: ${m.reached}`,
    `- never reached: ${m.never.length}`,
    `- no seat can be served: ${m.noSeat.length}`, "", "## Per agent", "",
    ...table(["agent", "verdict", "served", "calls", "whole", "part",
      "used", "said", "named",
      "unshown", "false"], agentRows(m.agents)), "",
    "## Per service", "",
    ...table(["agent", "service", "calls", "files"],
      serviceRows(m.agents)), "",
    "## Searches that ran weaker than the full search", "",
    ...(m.weaker?.length ? m.weaker.map((w) => `- ${w.slice(0, 76)}`)
      : ["None on record."]), "",
    "## Evidence for each file counted as used", "",
    ...evidence(m.agents), "", "## Files no seat reads: kept as record", "",
    ...m.noSeat.flatMap((f) => [`- \`${f}\``,
      `  ${RECORD[f] ?? "no reason on file"}`]), "",
    "## Smallest set of real jobs for a record of every agent", "",
    ...jobLines(cover, cost), "", ...notes.tail, ""].join("\n");
}

export function fileList(m) {
  const rows = m.agents.flatMap((a) => [
    ...a.whole.map((f) => [a.id, "whole", f]),
    ...a.part.map(([f, why]) => [a.id, why, f]),
    ...a.used.map(([f]) => [a.id, "used", f]),
    ...a.said.map((f) => [a.id, "said followed", f]),
    ...a.named.map((f) => [a.id, "named, shown", f]),
    ...a.unshown.map((f) => [a.id, "named, not shown", f]),
    ...a.false.map((f) => [a.id, "false claim", f])]);
  return `${[...rows, ...m.noSeat.map((f) => ["-", "no seat", f])]
    .map((r) => r.join("\t")).join("\n")}\n`;
}
