// Earned value from items. Usage: node earned-value.mjs items.json
// items.json: {pv, ac, bac, etc?, rule: {conditional: 0.9, preview: 0},
//   items: [{name, weight, state, service?, hoursSince?, regulated?}]}
// state: accepted | conditional | preview | notstarted.
// A social piece's preview unanswered 48 hours, final or not, counts as
// approved from that hour (service "social", 4ry). A website or a logo
// is never approved by silence (4rm), nor is a regulated review.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const round = (x) => Math.round(x * 100) / 100;

export function credit(item, rule = {}) {
  if (item.state === "accepted") return { c: 1, why: "accepted" };
  if (item.state === "conditional") {
    return { c: rule.conditional ?? 0.9, why: "conditional" };
  }
  if (item.state !== "preview") return { c: 0, why: item.state };
  const limit = 48;
  const silent = item.service === "social" && !item.regulated
    && item.hoursSince >= limit;
  if (silent) {
    const at = item.hoursSince - limit;
    return { c: 1, why: `silence: sent hour 0, counted hour ${limit}`
      + ` (${at}h ago)` };
  }
  return { c: rule.preview ?? 0, why: "preview open" };
}

export function earnedValue(d) {
  const lines = d.items.map((i) => ({ ...i, ...credit(i, d.rule) }));
  const ev = lines.reduce((s, i) => s + i.weight * i.c, 0);
  const { pv, ac, bac } = d;
  const cpi = ev / ac;
  const eac = d.etc === undefined ? bac / cpi : ac + d.etc;
  return { lines, pv, ev, ac, sv: ev - pv, cv: ev - ac, spi: ev / pv,
    cpi, bac, eac, etc: eac - ac, vac: bac - eac,
    basis: d.etc === undefined ? "BAC / CPI" : "AC + bottom-up ETC" };
}

export function report(r) {
  const out = r.lines.map((l) => `${l.name}: ${l.c} (${l.why})`);
  const f = (k) => `${k.toUpperCase()}: ${round(r[k])}`;
  const row = ["pv", "ev", "ac", "sv", "cv", "spi", "cpi", "eac", "etc",
    "vac"].map(f);
  return [...out, ...row, `EAC basis: ${r.basis}`].join("\n");
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const d = JSON.parse(readFileSync(process.argv[2], "utf8"));
  console.log(report(earnedValue(d)));
}
