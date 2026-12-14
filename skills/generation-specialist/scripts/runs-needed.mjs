// Runs per arm to tell a base rate from a hoped rate (two-sided
// 5 per cent, 80 per cent power). Fewer runs show no result.
// Usage: node runs-needed.mjs <base-rate> <hoped-rate>
const Z_ALPHA = 1.96;
const Z_BETA = 0.8416;

export function runsNeeded(base, hoped) {
  const ok = (p) => p > 0 && p < 1;
  if (!ok(base) || !ok(hoped) || hoped <= base) {
    throw new Error('rates must be between 0 and 1, hoped above base');
  }
  const pbar = (base + hoped) / 2;
  const a = Z_ALPHA * Math.sqrt(2 * pbar * (1 - pbar));
  const b = Z_BETA * Math.sqrt(base * (1 - base) + hoped * (1 - hoped));
  const n = (a + b) ** 2 / (hoped - base) ** 2;
  return Math.ceil(n - 1e-9);
}

if (process.argv[1] && process.argv[1].endsWith('runs-needed.mjs')) {
  const [b, h] = process.argv.slice(2).map(Number);
  try {
    const n = runsNeeded(b, h);
    console.log(JSON.stringify({ perArm: n, total: 2 * n }));
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
