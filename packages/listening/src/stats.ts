// Plain statistics the pack names: the 95 percent Wilson interval for
// a share (Wilson 1927) and Cohen's kappa for two labellers (Cohen
// 1960), computed here from the formulas, not from a library.

export type Interval = { low: number; high: number };

/** 95 percent Wilson score interval for `k` of `n`. */
export function wilson(k: number, n: number): Interval {
  if (n <= 0) return { low: 0, high: 0 };
  const z = 1.959964;
  const p = k / n;
  const d = 1 + (z * z) / n;
  const c = p + (z * z) / (2 * n);
  const r = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return { low: Math.max(0, (c - r) / d), high: Math.min(1, (c + r) / d) };
}

/** Cohen's kappa for two equal-length label lists. */
export function cohenKappa(a: readonly string[], b: readonly string[]):
  number {
  if (a.length !== b.length || a.length === 0) {
    throw new Error("kappa needs two lists of the same, non-zero length");
  }
  const n = a.length;
  const ca = new Map<string, number>();
  const cb = new Map<string, number>();
  let agree = 0;
  a.forEach((x, i) => {
    const y = b[i] as string;
    if (x === y) agree++;
    ca.set(x, (ca.get(x) ?? 0) + 1);
    cb.set(y, (cb.get(y) ?? 0) + 1);
  });
  let chance = 0;
  for (const [k, v] of ca) chance += (v / n) * ((cb.get(k) ?? 0) / n);
  const po = agree / n;
  return chance === 1 ? 1 : (po - chance) / (1 - chance);
}

export const round = (x: number, d = 4): number => {
  const m = 10 ** d;
  return Math.round(x * m) / m;
};
