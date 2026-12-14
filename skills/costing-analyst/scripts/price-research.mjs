// Price research sums for the costing analyst. Each command prints its
// inputs, its working and its answer. Usage:
//   node price-research.mjs vw survey.csv
//     columns: too_cheap,cheap,expensive,too_expensive (one row each)
//   node price-research.mjs gg survey.csv [--cost N]
//     columns: max_price (highest price each respondent would accept)
//   node price-research.mjs breakeven --margin 0.8 --discount 0.1
//   node price-research.mjs term-cost --days 75 --rate 0.09
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const num = (s) => Number(String(s).trim());
const share = (xs, f) => xs.filter(f).length / xs.length;

export function parseRows(text) {
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  const head = lines[0].split(",").map((h) => h.trim());
  return lines.slice(1).map((l) => {
    const cells = l.split(",").map(num);
    return Object.fromEntries(head.map((h, i) => [h, cells[i]]));
  });
}

export function consistent(rows) {
  const ok = rows.filter((r) => r.too_cheap < r.cheap
    && r.cheap < r.expensive && r.expensive < r.too_expensive);
  return { ok, dropped: rows.length - ok.length };
}

function crossing(grid, a, b) {
  for (let i = 1; i < grid.length; i++) {
    const d0 = a[i - 1] - b[i - 1], d1 = a[i] - b[i];
    if (d0 === 0) return grid[i - 1];
    if (d0 * d1 < 0) {
      return grid[i - 1] + (grid[i] - grid[i - 1]) * d0 / (d0 - d1);
    }
  }
  return null;
}

export function vanWestendorp(rows) {
  const { ok, dropped } = consistent(rows);
  if (!ok.length) return { error: "no consistent respondents", dropped };
  const grid = [...new Set(ok.flatMap((r) => [r.too_cheap, r.cheap,
    r.expensive, r.too_expensive]))].sort((x, y) => x - y);
  const fall = (k) => grid.map((p) => share(ok, (r) => r[k] >= p));
  const rise = (k) => grid.map((p) => share(ok, (r) => r[k] <= p));
  const tc = fall("too_cheap"), ch = fall("cheap");
  const ex = rise("expensive"), te = rise("too_expensive");
  const at = (a, b) => crossing(grid, a, b);
  const pts = { pmc: at(tc, ex), opp: at(tc, te), ipp: at(ch, ex),
    pme: at(ch, te) };
  const inverted = pts.pmc !== null && pts.pme !== null
    && pts.pmc > pts.pme;
  return { n: ok.length, dropped, ...pts, inverted };
}

export function gaborGranger(rows, cost = 0) {
  const prices = [...new Set(rows.map((r) => r.max_price))]
    .sort((a, b) => a - b);
  const table = prices.map((p) => {
    const demand = share(rows, (r) => r.max_price >= p);
    return { price: p, demand, revenue: p * demand,
      profit: (p - cost) * demand };
  });
  const best = (k) => table.reduce((m, t) => (t[k] > m[k] ? t : m));
  const rev = best("revenue"), pro = best("profit");
  const edge = [rev, pro].some((t) =>
    t.price === prices[0] || t.price === prices[prices.length - 1]);
  return { n: rows.length, table, revenuePrice: rev.price,
    profitPrice: pro.price, edge };
}

export function breakeven(margin, discount) {
  if (discount >= margin) return { lift: Infinity };
  return { lift: discount / (margin - discount) };
}

export function termCost(days, rate) {
  return { equivalent: (rate * days) / 365 };
}

function flag(args, name) {
  const i = args.indexOf(`--${name}`);
  return i < 0 ? undefined : num(args[i + 1]);
}

function report(cmd, args) {
  if (cmd === "vw") {
    return vanWestendorp(parseRows(readFileSync(args[0], "utf8")));
  }
  if (cmd === "gg") {
    const rows = parseRows(readFileSync(args[0], "utf8"));
    return gaborGranger(rows, flag(args, "cost") || 0);
  }
  if (cmd === "breakeven") {
    return breakeven(flag(args, "margin"), flag(args, "discount"));
  }
  if (cmd === "term-cost") {
    return termCost(flag(args, "days"), flag(args, "rate"));
  }
  throw new Error("commands: vw, gg, breakeven, term-cost");
}

export function run(argv) {
  const [cmd, ...args] = argv;
  const out = report(cmd, args);
  console.log(JSON.stringify(out, null, 2));
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  run(process.argv.slice(2));
}
