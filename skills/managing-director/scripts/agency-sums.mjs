// Agency sums for the managing director. Every command prints its
// inputs, its working and its answer. Usage:
//   node agency-sums.mjs cost-to-serve --sheet N --price N [--checks N]
//        [--reruns N] --pieces N
//   node agency-sums.mjs break-even-churn --fee F --cut D --cost C
//   node agency-sums.mjs ageing --today YYYY-MM-DD id:date:days:aed ...
//   node agency-sums.mjs source-loss --revenue N --gp PCT --profit N
//   node agency-sums.mjs tally --limit N client:aed:date ...
import { pathToFileURL } from "node:url";

const DAY = 86400000;
const aed = (n) => `AED ${Math.round(n * 100) / 100}`;
const ts = (s) => Date.parse(`${s}T00:00:00Z`);

export function flags(args) {
  const f = { _: [] };
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith("--")) f[args[i].slice(2)] = +args[++i];
    else f._.push(args[i]);
  }
  return f;
}

export function costToServe(f) {
  const sheet = f.sheet, extra = (f.checks || 0) + (f.reruns || 0);
  if (!(f.price > 0)) throw new Error("no price: the owner sets it");
  const price = f.price; // the owner's fixed price, never sheet x n (4ml)
  const cost = sheet + extra;
  const gap = Math.max(0, cost - price);
  return { sheet, extra, price, cost, gap, perPiece: gap / f.pieces,
    lines: [
      `inputs: sheet ${aed(sheet)}, checks and re-runs ${aed(extra)},`
      + ` pieces ${f.pieces}`,
      `price = the owner's fixed price = ${aed(price)}`,
      `cost to serve = ${aed(sheet)} + ${aed(extra)} = ${aed(cost)}`,
      `gap per month = ${aed(gap)}; per piece = ${aed(gap / f.pieces)}`,
      gap ? "answer: below cost to serve; cut the scope, the price stays"
        : "answer: no gap; price covers cost to serve" ] };
}

export function breakEvenChurn(f) {
  const { fee: F, cut: d, cost: C } = f;
  const p = 1 - (F * (1 - d) - C) / (F - C);
  const keep = F * (1 - d) - C, hold = (1 - p) * (F - C);
  return { p, keep, hold, lines: [
    `inputs: annual fee ${aed(F)}, cut ${d}, annual cost ${aed(C)}`,
    `p = 1 - (F x (1 - d) - C) / (F - C) = ${p.toFixed(4)}`,
    `give the cut: ${aed(keep)}; hold: (1 - p) x (F - C) = ${aed(hold)}`,
    `answer: break-even churn chance ${(p * 100).toFixed(1)}%;`
    + " evidence only, no cut is given" ] };
}

export function ageing(today, rows) {
  const out = rows.map((r) => {
    const [id, date, days, amount] = r.split(":");
    const due = ts(date) + days * DAY;
    const late = Math.round((ts(today) - due) / DAY);
    return { id, amount: +amount, due, late, overdue: late > 0 };
  });
  const sum = (a) => a.reduce((s, r) => s + r.amount, 0);
  const over = out.filter((r) => r.overdue);
  return { rows: out, overdue: sum(over),
    notDue: sum(out.filter((r) => !r.overdue)), lines: [
      `today ${today}`,
      ...out.map((r) => `${r.id}: due ${new Date(r.due).toISOString()
        .slice(0, 10)}, ${r.overdue ? `${r.late} days overdue`
        : r.late === 0 ? "due today, not yet overdue"
        : "not yet due"}, ${aed(r.amount)}`),
      `answer: overdue ${aed(sum(over))}; not yet due `
      + aed(sum(out.filter((r) => !r.overdue))) ] };
}

export function sourceLoss(f) {
  const gp = f.revenue * (f.gp / 100);
  const share = (gp / f.profit) * 100;
  return { gp, share, lines: [
    `inputs: annual flow ${aed(f.revenue)}, gross profit ${f.gp}%,`
    + ` agency profit ${aed(f.profit)}`,
    `gross profit lost = ${aed(f.revenue)} x ${f.gp}% = ${aed(gp)}`,
    `answer: ${aed(gp)} a year beside profit ${aed(f.profit)}`
    + ` (${share.toFixed(1)}% of it)` ] };
}

export function tally(limit, rows) {
  const by = {};
  for (const r of rows) {
    const [client, amount, date] = r.split(":");
    (by[client] ||= []).push({ amount: +amount, date });
  }
  const res = Object.entries(by).map(([client, list]) => {
    const total = list.reduce((s, x) => s + x.amount, 0);
    return { client, total, over: total > limit, list };
  });
  return { res, lines: [
    `limit ${aed(limit)} (over it is a control failure; on it is not)`,
    ...res.map((r) => `${r.client}: ${r.list.map((x) =>
      `${aed(x.amount)} on ${x.date}`).join(" + ")} = ${aed(r.total)}`
      + (r.over ? " -> CONTROL FAILURE, block" : " -> within limit")) ] };
}

export function run(argv) {
  const [cmd, ...rest] = argv, f = flags(rest);
  const r = cmd === "cost-to-serve" ? costToServe(f)
    : cmd === "break-even-churn" ? breakEvenChurn(f)
    : cmd === "ageing" ? ageing(rest[1], rest.slice(2))
    : cmd === "source-loss" ? sourceLoss(f)
    : cmd === "tally" ? tally(f.limit, f._) : null;
  if (!r) throw new Error(`unknown command: ${cmd}`);
  return r.lines.join("\n");
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(run(process.argv.slice(2)));
}
