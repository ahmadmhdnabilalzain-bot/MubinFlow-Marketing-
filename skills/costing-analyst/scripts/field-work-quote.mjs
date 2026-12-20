// LEDGER 4fz: checks one real-world line on a quotation against the
// field-work card. Usage: node field-work-quote.mjs <lines.json>
// A line: { kind, price, sources: [{ name, date, aed }], cost, note,
//   sanity }. kinds: service | shoot | statutory.
import fs from "node:fs";
import { pathToFileURL } from "node:url";

export const MIN_SOURCES = 3;
const dated = (s) => s && s.name && /^\d{4}-\d{2}-\d{2}$/.test(s.date)
  && s.aed > 0;
const close = (a, b) => Math.abs(a - b) < 0.01;

function sourceProblems(line) {
  const need = line.kind === "statutory" ? 1 : MIN_SOURCES;
  const good = (line.sources || []).filter(dated);
  if (good.length < need) {
    return [`needs ${need} named, dated sources, has ${good.length}`];
  }
  return [];
}

function priceProblems(line) {
  const aeds = (line.sources || []).filter(dated).map((s) => s.aed);
  if (!aeds.length) return [];
  const top = Math.max(...aeds);
  const want = line.kind === "shoot" ? top * 1.2 : top;
  const out = [];
  if (!close(line.price, want)) {
    out.push(`price ${line.price}, the card gives ${want}`);
  }
  if (line.cost > 0 && line.price / line.cost >= 5 - 1e-9) {
    out.push("price is x 5 on cost");
  }
  return out;
}

function sanityProblems(line) {
  if (line.kind !== "shoot" || !(line.sanity > 0)) return [];
  const far = Math.abs(line.price - line.sanity) / line.sanity > 0.25;
  return far && !line.note ? ["far from the sanity check, no note"] : [];
}

export function lineProblems(line) {
  return [...sourceProblems(line), ...priceProblems(line),
    ...sanityProblems(line)];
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
