// The cost report (LEDGER 4ro): what each service and each order cost,
// from the usage records the flow already files (usage.jsonl of every
// job folder), plus the paid calls that are not metered yet. Read
// only: it never writes into the jobs folder.
//   node tools/cost-report.mjs [--root jobs] [--repo .] [--json]
//     [--out docs/cost/report-2026-12-20]   (writes .md and .json)
import 'tsx';
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readUsage } from "./lib/usage.mjs";
import { kindOf } from "./lib/usage-kind.mjs";
import { findGaps, meteredFiles } from "./lib/cost-gaps.mjs";
import { byOrderType } from "./lib/cost-types.mjs";

const n6 = (n) => Number(n.toFixed(6));
const known = (l) => typeof l.costUsd === "number";

/** Every folder under a jobs root that holds a usage file. */
export function usageDirs(root, depth = 6) {
  if (!fs.existsSync(root) || depth < 0) return [];
  const here = fs.existsSync(path.join(root, "usage.jsonl"))
    ? [root] : [];
  const kids = fs.readdirSync(root, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !/^(node_modules|\.)/.test(e.name))
    .flatMap((e) => usageDirs(path.join(root, e.name), depth - 1));
  return [...here, ...kids].sort();
}

/** One row of a group: calls, known cost by basis, unknown calls. */
function add(map, key, l) {
  const g = map.get(key) ?? { name: key, calls: 0, costUsd: 0,
    reportedUsd: 0, estimatedUsd: 0, unknown: 0, unclosed: 0 };
  g.calls++;
  if (l.outcome === "pending") g.unclosed++;
  if (known(l)) {
    g.costUsd += l.costUsd;
    if (l.basis === "reported") g.reportedUsd += l.costUsd;
    else g.estimatedUsd += l.costUsd;
  } else g.unknown++;
  map.set(key, g);
}

const finish = (map) => [...map.values()].map((g) => ({ ...g,
  costUsd: n6(g.costUsd), reportedUsd: n6(g.reportedUsd),
  estimatedUsd: n6(g.estimatedUsd) }))
  .sort((a, b) => a.name < b.name ? -1 : 1);

/** The figures of one order from its lines. */
export function summariseOrder(order, lines) {
  const by = { step: new Map(), service: new Map(), kind: new Map() };
  for (const l of lines) {
    add(by.step, l.step ?? "none", l);
    add(by.service, `${l.provider}/${l.model}`, l);
    add(by.kind, kindOf(l), l);
  }
  const total = new Map();
  lines.forEach((l) => add(total, order, l));
  return { order, ...finish(total)[0], byStep: finish(by.step),
    byService: finish(by.service), byKind: finish(by.kind),
    unknownCalls: lines.filter((l) => !known(l)).map((l) => ({
      step: l.step, service: `${l.provider}/${l.model}`,
      outcome: l.outcome, requestId: l.requestId ?? null })) };
}

/** The whole report: orders, services, gaps. */
export function buildReport({ root, repo = "." }) {
  const lines = usageDirs(root).flatMap((d) => readUsage(d));
  const orders = new Map();
  for (const l of lines) {
    const k = l.order ?? l.job ?? "none";
    orders.set(k, [...(orders.get(k) ?? []), l]);
  }
  const service = new Map();
  lines.forEach((l) => add(service, `${l.provider}/${l.model}`, l));
  const all = new Map();
  lines.forEach((l) => add(all, "all", l));
  const summaries = [...orders].map(([o, ls]) => summariseOrder(o, ls));
  return { root, calls: lines.length, total: finish(all)[0] ?? null,
    orders: summaries,
    services: finish(service), gaps: findGaps(repo),
    metered: meteredFiles(repo),
    orderTypes: byOrderType(summaries, (o) => orders.get(o)) };
}

const usd = (n) => n.toFixed(4);
const row = (g) => `| ${g.name} | ${g.calls} | ${usd(g.costUsd)} `
  + `| ${usd(g.reportedUsd)} | ${usd(g.estimatedUsd)} | ${g.unknown} |`;
const HEAD = ["| Name | Calls | Cost USD | Reported | Estimated "
  + "| Unknown |", "|---|---|---|---|---|---|"];
const table = (title, rows) => ["", `### ${title}`, "", ...HEAD,
  ...rows.map(row)];

const money = (g) => `| ${g.name} | ${usd(g.costUsd)} `
  + `| ${usd(g.perOrderUsd)} |`;

/** The per order type section: cost per kind and service, with the
 * dated price rows behind it. */
function typeMarkdown(types) {
  const out = ["", "## Cost per order type", "",
    "Mean cost of one order of the type, from the orders filed so far."];
  for (const t of types) {
    out.push("", `### ${t.type}: ${t.orders} order(s), ${t.calls} calls`,
      "", `Total USD ${usd(t.costUsd)}; per order USD `
      + `${usd(t.perOrderUsd)}; unknown-cost calls ${t.unknownCalls}.`,
      "", "| Kind | Total USD | Per order USD |", "|---|---|---|",
      ...t.byKind.map(money), "", "| Service | Total USD "
      + "| Per order USD |", "|---|---|---|", ...t.byService.map(money),
      "", "Price rows used:");
    for (const p of t.priceRows) {
      out.push(`- ${p.row}`, `  ${p.micros} micros per ${p.unit}`,
        `  read ${p.readAt ?? "-"}: ${p.source ?? ""}`);
    }
  }
  return out;
}

/** The report as markdown. */
export function toMarkdown(r) {
  const out = ["# Cost report", "",
    `Read from \`${r.root}\`: ${r.calls} metered calls. Cost in USD.`,
    "Reported: the provider's own figure. Estimated: tokens or",
    "seconds times a dated price row. A call with an unknown cost is",
    "counted in Calls and Unknown, and adds nothing to Cost.",
    ...(r.total ? table("All orders", [{ ...r.total, name: "all" }])
      : ["", "No usage records."])];
  for (const o of r.orders) {
    out.push("", `## Order ${o.order}`,
      ...table("By service", o.byService), ...table("By step", o.byStep),
      ...table("By kind", o.byKind));
    if (o.unknownCalls.length) {
      out.push("", "Unknown-cost calls: " + o.unknownCalls.map((c) =>
        `${c.service} at ${c.step} (${c.outcome})`).join("; "));
    }
  }
  out.push(...typeMarkdown(r.orderTypes));
  out.push("", "## Paid calls not metered (gaps)", "");
  for (const g of r.gaps) {
    out.push(`- \`${g.file}:${g.line}\``, `  ${g.vendor}: ${g.what}`,
      `  ${g.price}`);
  }
  return out.join("\n") + "\n";
}

function main(argv) {
  const a = Object.fromEntries(argv.map((x, i) => [x, argv[i + 1]]));
  const root = a["--root"] ?? "jobs";
  const r = buildReport({ root, repo: a["--repo"] ?? "." });
  if (a["--out"]) {
    fs.mkdirSync(path.dirname(a["--out"]), { recursive: true });
    fs.writeFileSync(`${a["--out"]}.md`, toMarkdown(r));
    fs.writeFileSync(`${a["--out"]}.json`, JSON.stringify(r, null, 1));
  }
  process.stdout.write(argv.includes("--json")
    ? JSON.stringify(r, null, 1) + "\n" : toMarkdown(r));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2));
}
