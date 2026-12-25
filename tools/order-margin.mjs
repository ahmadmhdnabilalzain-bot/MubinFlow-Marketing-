// The margin of one order (LEDGER 4lt): its price, each metered cost by
// kind, the total, the margin and per cent, from the usage files of the
// jobs that belong to it. Costs of jobs with no order are shown as
// unassigned. Dollars are turned into dirhams at the peg.
//   node --import tsx tools/order-margin.mjs <order> --price <AED>
//     [--client <id>] [--root <jobs-root>] [--json]
import 'tsx';
import { AED_PER_USD, costLines, orderUsage } from "./lib/order-usage.mjs";

const arg = (a, k) => (a.includes(k) ? a[a.indexOf(k) + 1] : undefined);

function render(r, order, unknown, loose) {
  const o = r.orders[0];
  const out = [`Order ${order} (${o.client})`,
    `  price    AED ${o.price}`];
  for (const [k, v] of Object.entries(o.byKind)) {
    out.push(`  ${k.padEnd(9)}AED ${v}`);
  }
  out.push(`  cost     AED ${o.cost}`, `  margin   AED ${o.margin} `
    + `(${o.marginPercent === null ? "no price" : `${o.marginPercent}%`})`);
  if (unknown > 0) out.push(`  ${unknown} call(s) of unknown cost, `
    + 'not priced here');
  out.push(`  unassigned (jobs with no order): AED ${r.unassigned.total}`
    + (loose > 0 ? ` and ${loose} call(s) of unknown cost` : ''));
  return out.join("\n");
}

async function main(a) {
  const order = a[0];
  const price = arg(a, "--price");
  if (!order || order.startsWith("--") || !price) {
    console.error("usage: order-margin <order> --price <AED> "
      + "[--client id] [--root jobs-root] [--json]");
    return 2;
  }
  const root = arg(a, "--root") ?? process.env.MF_JOBS_ROOT;
  if (!root) { console.error("order-margin: set --root or MF_JOBS_ROOT");
    return 2; }
  const { marketingOrderMargins } = await import(
    "../packages/engine/src/marketing/agency-margin.ts");
  const { own, loose } = orderUsage(root, order);
  const mine = costLines(own, order);
  const free = costLines(loose, null);
  const r = marketingOrderMargins({
    sales: [{ order, client: arg(a, "--client") ?? "client", price }],
    costs: [...mine.costs, ...free.costs] });
  if (!r.ok) { console.error(`order-margin: ${r.message}`); return 1; }
  console.log(a.includes("--json") ? JSON.stringify({ ...r,
    rate: AED_PER_USD, unknownCalls: mine.unknown,
    unassignedUnknownCalls: free.unknown }, null, 2)
    : render(r, order, mine.unknown, free.unknown));
  return 0;
}

process.exitCode = await main(process.argv.slice(2));
