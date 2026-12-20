// Files a briefing run's transcripts and scores (LEDGER 4kg): one
// markdown transcript and one JSON score per persona, and a summary
// with the cost, expected against actual, flagged where over (4ui).
// Every line is wrapped to 78 characters (the repository's limit).
import fs from "node:fs";
import path from "node:path";

/** Wraps `text` to `w` characters, keeping its own line breaks. */
export function wrap(text, w = 76) {
  const out = [];
  for (const para of String(text).split("\n")) {
    let cur = "";
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const next = cur ? `${cur} ${word}` : word;
      if (next.length > w && cur) { out.push(cur); cur = word; }
      else cur = next;
    }
    out.push(cur);
  }
  return out;
}

/** A value with long strings turned into lists of wrapped lines. */
export function shortLines(v, w = 46) {
  if (typeof v === "string") return v.length > w ? wrap(v, w) : v;
  if (Array.isArray(v)) return v.map((x) => shortLines(x, w));
  if (v && typeof v === "object") return Object.fromEntries(
    Object.entries(v).map(([k, x]) => [k, shortLines(x, w)]));
  return v;
}

const sum = (costs, f) => costs.reduce((a, c) => a + f(c), 0);
export const usdOf = (costs) => Number(sum(costs, (c) => c.usd).toFixed(4));
export const expectedOf = (costs) => Number(sum(costs, (c) => c.expected)
  .toFixed(4));

function transcript(r) {
  const s = r.s;
  const info = `Package ${s.package}; platforms ${s.platforms.join(", ")}; `
    + `mood ${s.mood}. Result: ${r.pass ? "PASS" : "FAIL"}`
    + `${r.score === undefined ? "" : `, score ${r.score}`}.`;
  const head = [...wrap(`# ${r.id}: ${s.sector}, ${s.emirate}`), "",
    ...wrap(info), ""];
  const body = r.chat.flatMap((m) => [`**${m.who === "agent" ? "Agent"
    : "Client"}**`, ...wrap(m.text), ""]);
  return [...head, ...body].join("\n");
}

function scoreJson(r) {
  const { s, chat, ...rest } = r;
  return { ...rest, turns: chat.length, cost: { usd: usdOf(r.costs),
    expected: expectedOf(r.costs) } };
}

/** Writes <id>.md and <id>.json under `dir`. */
export function fileScenario(dir, r) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${r.id}.md`), `${transcript(r)}\n`);
  fs.writeFileSync(path.join(dir, `${r.id}.json`),
    `${JSON.stringify(shortLines(scoreJson(r)), null, 1)}\n`);
}

/** Writes summary.md: the table, the gaps, the cost against expected. */
export function fileSummary(dir, all) {
  const flagged = all.flatMap((r) => r.costs.filter((c) => c.flagged)
    .map((c) => `${r.id} ${c.kind} ${c.usd} (expected ${c.expected})`));
  const rows = all.map((r) => `| ${r.id} | ${r.pass ? "pass" : "FAIL"} | `
    + `${r.score ?? "-"} | ${r.missed?.length ?? "-"} | `
    + `${usdOf(r.costs)} | ${expectedOf(r.costs)} |`);
  const text = ["# Briefing run summary", "",
    `Passed ${all.filter((r) => r.pass).length} of ${all.length}.`,
    `Cost USD ${usdOf(all.flatMap((r) => r.costs))}; expected USD `
    + `${expectedOf(all.flatMap((r) => r.costs))}.`, "",
    "| scenario | result | score | missed | USD | expected |",
    "|---|---|---|---|---|---|", ...rows, "",
    `Calls over ${1.5}x expected: ${flagged.length}`,
    ...flagged.slice(0, 40).map((f) => `- ${f}`), ""].join("\n");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "summary.md"), text);
}
