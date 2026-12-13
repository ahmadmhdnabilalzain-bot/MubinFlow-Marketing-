// Nine-in-ten budget of a plan. Usage:
//   node nine-in-ten.mjs <cost:rate> [<cost:rate> ...]
// cost = AED of one attempt from the supplied rate table; rate = first
// attempt share (0 to 1). Cap: two attempts. Each asset costs c with
// probability s, else 2c. Exact distribution; the budget is the
// smallest sum that covers at least nine runs in ten.
import { pathToFileURL } from "node:url";

export function nineInTen(assets) {
  let dist = new Map([[0, 1]]);
  let expected = 0;
  let ceiling = 0;
  for (const { cost, rate } of assets) {
    if (!(cost > 0) || rate < 0 || rate > 1) throw new Error("bad asset");
    expected += cost * (2 - rate);
    ceiling += 2 * cost;
    const next = new Map();
    for (const [sum, p] of dist) {
      next.set(sum + cost, (next.get(sum + cost) ?? 0) + p * rate);
      const k = sum + 2 * cost;
      next.set(k, (next.get(k) ?? 0) + p * (1 - rate));
    }
    dist = next;
  }
  let acc = 0;
  let budget = 0;
  for (const sum of [...dist.keys()].sort((a, b) => a - b)) {
    acc += dist.get(sum);
    if (acc >= 0.9 - 1e-9) { budget = sum; break; }
  }
  return { expected, nineInTen: budget, ceiling };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const assets = process.argv.slice(2).map((s) => {
    const [cost, rate] = s.split(":").map(Number);
    return { cost, rate };
  });
  const o = nineInTen(assets);
  console.log(`expected AED ${o.expected.toFixed(1)}`);
  console.log(`nine-in-ten AED ${o.nineInTen.toFixed(1)}`);
  console.log(`ceiling AED ${o.ceiling.toFixed(1)}`);
}
