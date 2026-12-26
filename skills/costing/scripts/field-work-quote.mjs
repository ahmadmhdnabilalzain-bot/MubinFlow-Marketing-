// LEDGER 4fz: checks one real-world cost line against the field-work
// card. Usage: node field-work-quote.mjs <lines.json>
// A line: { kind, cost, sources: [{ name, date, usd }], note }.
// kinds: service | shoot | statutory. The cost is what the supplier
// charges us, in USD; pricing is parked (4qq, 4qy), so no price, no
// uplift and no multiple of cost is checked or allowed.
import fs from "node:fs";
import { pathToFileURL } from "node:url";

export const MIN_SOURCES = 3;
const dated = (s) => s && s.name && /^\d{4}-\d{2}-\d{2}$/.test(s.date)
  && s.usd > 0;
const close = (a, b) => Math.abs(a - b) < 0.01;

function sourceProblems(line) {
  const need = line.kind === "statutory" ? 1 : MIN_SOURCES;
  const good = (line.sources || []).filter(dated);
  if (good.length < need) {
    return [`needs ${need} named, dated sources, has ${good.length}`];
  }
  return [];
}

function costProblems(line) {
  const usds = (line.sources || []).filter(dated).map((s) => s.usd);
  if (!usds.length) return [];
  const top = Math.max(...usds);
  return close(line.cost, top)
    ? [] : [`cost ${line.cost}, the card gives ${top}`];
}

export function lineProblems(line) {
  return [...sourceProblems(line), ...costProblems(line)];
}

export function quotationProblems(q) {
  const out = [];
  for (const [i, l] of (q.lines || []).entries()) {
    for (const p of lineProblems(l)) out.push(`line ${i + 1}: ${p}`);
  }
  if (q.freeRevisionIncludesReshoot) out.push("free revision holds a reshoot");
  if (q.shoot && !q.shoot.bookedBy) out.push("shoot has no booking date");
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const q = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
  const p = quotationProblems(q);
  console.log(p.length ? p.join("\n") : "ok");
  process.exit(p.length ? 1 : 0);
}
