// Sample size and margin of error for a share (a proportion).
// Usage: node sample-size.mjs <margin> [confidence] [population] [p]
//   node sample-size.mjs 0.05 0.95 4000   -> n for +-5 points
// Also: node sample-size.mjs --moe <n> [confidence] [population] [p]
import { pathToFileURL } from 'node:url';

const Z = { 0.8: 1.2816, 0.9: 1.6449, 0.95: 1.96, 0.99: 2.5758 };

function z(conf) {
  if (!(conf in Z)) throw new Error(`confidence must be one of ${
    Object.keys(Z).join(', ')}`);
  return Z[conf];
}

// Infinite-population size first, then the finite correction.
export function sampleSize({ margin, confidence = 0.95, p = 0.5,
  population = Infinity }) {
  if (!(margin > 0 && margin < 1)) throw new Error('margin is 0 to 1');
  if (!(p > 0 && p < 1)) throw new Error('p is 0 to 1');
  const n0 = (z(confidence) ** 2 * p * (1 - p)) / margin ** 2;
  if (!Number.isFinite(population)) return Math.ceil(n0);
  if (population < 1) throw new Error('population below 1');
  return Math.min(Math.ceil(population),
    Math.ceil(n0 / (1 + (n0 - 1) / population)));
}

export function marginOfError({ n, confidence = 0.95, p = 0.5,
  population = Infinity }) {
  if (!(n >= 1)) throw new Error('n is at least 1');
  const fpc = Number.isFinite(population)
    ? Math.sqrt(Math.max(0, (population - n) / (population - 1))) : 1;
  return z(confidence) * Math.sqrt((p * (1 - p)) / n) * fpc;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2);
  const moe = a[0] === '--moe';
  if (moe) a.shift();
  const [x, c, pop, p] = a.map(Number);
  const rest = { confidence: c || 0.95,
    population: pop || Infinity, p: p || 0.5 };
  if (moe) {
    console.log((marginOfError({ n: x, ...rest }) * 100).toFixed(1) +
      ' points');
  } else {
    console.log(sampleSize({ margin: x, ...rest }));
  }
}
