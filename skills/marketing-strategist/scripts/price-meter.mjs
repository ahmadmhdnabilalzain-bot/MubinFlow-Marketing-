// Van Westendorp price meter. Input: JSON file with four arrays of
// answers in AED, one value per respondent, in the same order:
//   { "tooCheap": [], "cheap": [], "expensive": [], "tooExpensive": [] }
// Usage: node price-meter.mjs answers.json
// Prints the four crossing points; a crossing that does not exist is
// null (the data cannot say), never a guess.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const share = (arr, f) => arr.filter(f).length / arr.length;

export function curves(d, price) {
  return {
    tooCheap: share(d.tooCheap, (v) => v >= price),
    cheap: share(d.cheap, (v) => v >= price),
    expensive: share(d.expensive, (v) => v <= price),
    tooExpensive: share(d.tooExpensive, (v) => v <= price),
  };
}

// First price where the falling curve drops to the rising curve.
function cross(d, fall, rise, grid) {
  let prev = null;
  for (const p of grid) {
    const c = curves(d, p);
    const gap = c[fall] - c[rise];
    if (gap <= 0) {
      if (prev === null) return null;
      const t = prev.gap / (prev.gap - gap);
      return +(prev.p + t * (p - prev.p)).toFixed(2);
    }
    prev = { p, gap };
  }
  return null;
}

export function priceMeter(d) {
  const keys = ['tooCheap', 'cheap', 'expensive', 'tooExpensive'];
  for (const k of keys) {
    if (!Array.isArray(d[k]) || d[k].length < 1) {
      throw new Error(`${k} needs answers`);
    }
    if (d[k].length !== d.tooCheap.length) {
      throw new Error('arrays must be the same length');
    }
  }
  const all = keys.flatMap((k) => d[k]);
  const lo = Math.min(...all);
  const hi = Math.max(...all);
  const grid = [];
  for (let p = lo; p <= hi; p += 0.5) grid.push(p);
  return {
    n: d.tooCheap.length,
    pointOfMarginalCheapness: cross(d, 'tooCheap', 'expensive', grid),
    optimumPricePoint: cross(d, 'tooCheap', 'tooExpensive', grid),
    indifferencePricePoint: cross(d, 'cheap', 'expensive', grid),
    pointOfMarginalExpensiveness: cross(d, 'cheap', 'tooExpensive', grid),
  };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const f = process.argv[2];
  if (!f) {
    console.error("usage: price-meter.mjs answers.json");
    process.exit(2);
  }
  console.log(JSON.stringify(priceMeter(JSON.parse(readFileSync(f, 'utf8'))),
    null, 2));
}
