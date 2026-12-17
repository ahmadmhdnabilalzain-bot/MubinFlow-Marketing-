// Cost a generated piece: one line per kept shot (LEDGER 4de, 4ml).
// Usage: node price-line.mjs <unit-cost> <shots> [observed-accept-rate]
// Line = unit cost / 0.9, a cost shown beside the owner's price, never
// a price. The observed rate never moves it.
const RULE_RATE = 0.9;
const round = (n) => Math.round(n * 100) / 100;

export function priceLine(unit, shots, observed) {
  if (!(unit > 0) || !Number.isInteger(shots) || shots < 1) {
    throw new Error('unit must be above 0 and shots a whole number');
  }
  const line = round(unit / RULE_RATE);
  const out = { line, shots, total: round(line * shots) };
  if (observed === undefined) return out;
  if (!(observed > 0 && observed <= 1)) {
    throw new Error('observed rate must be above 0 and at most 1');
  }
  const perKept = unit / observed;
  const gap = Math.max(0, perKept - unit / RULE_RATE);
  out.observedCostPerKept = round(perKept);
  out.gapPerShot = round(gap);
  out.gapTotal = round(gap * shots);
  out.ready = observed >= 0.5;
  return out;
}

if (process.argv[1] && process.argv[1].endsWith('price-line.mjs')) {
  const [u, s, r] = process.argv.slice(2);
  const rate = r === undefined ? undefined : Number(r);
  try {
    console.log(JSON.stringify(priceLine(Number(u), Number(s), rate)));
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
