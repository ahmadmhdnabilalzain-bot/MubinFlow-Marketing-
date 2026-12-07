// How a month of account work (reviews, sign-offs, calendars, reports)
// is spread over the lines of a tier: in proportion to each line's own
// cost, by the largest remainder, so the shares add to the whole. It is
// shown to the operator and never to the client. Whole units only.

/** One line and its own cost, in any whole unit. */
export type MarketingSpreadLine = { id: string; cost: number };

/** The share of `total` each line carries, in the order given. The
 * shares add to `total`. Lines of equal cost share equally; where no
 * line has a cost the total is shared equally. */
export function marketingSpreadByCost(total: number,
  lines: readonly MarketingSpreadLine[]):
  { id: string; share: number }[] {
  if (lines.length === 0) return [];
  const whole = Number.isSafeInteger(total) && total >= 0 ? total : 0;
  const weight = lines.map((l) => Number.isSafeInteger(l.cost)
    && l.cost > 0 ? BigInt(l.cost) : 0n);
  const sum = weight.reduce((a, w) => a + w, 0n);
  const w = sum === 0n ? lines.map(() => 1n) : weight;
  const all = sum === 0n ? BigInt(lines.length) : sum;
  const base = w.map((x) => (BigInt(whole) * x) / all);
  let left = whole - base.reduce((a, b) => a + Number(b), 0);
  const order = w.map((x, i) => ({ i,
    rest: (BigInt(whole) * x) % all })).sort((a, b) =>
    a.rest === b.rest ? a.i - b.i : a.rest > b.rest ? -1 : 1);
  const out = base.map((b) => Number(b));
  for (const o of order) {
    if (left <= 0) break;
    out[o.i]! += 1; left -= 1;
  }
  return lines.map((l, i) => ({ id: l.id, share: out[i]! }));
}
