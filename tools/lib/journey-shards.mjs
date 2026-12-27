// The journey files split into CI shards of even measured time. Vitest's
// own split goes by a hash of the path, which put the two longest walks
// in one job. Every file given lands in exactly one shard.

/** Seconds taken for a file with no measured time yet. */
export const UNMEASURED = 60;

/** `count` lists of `names`: longest first, each to the lightest list. */
export function splitByTime(names, times, count) {
  const cost = (n) => times[n] ?? UNMEASURED;
  const bins = Array.from({ length: count }, () => ({ sum: 0, names: [] }));
  const order = [...names].sort((a, b) => cost(b) - cost(a)
    || a.localeCompare(b));
  for (const name of order) {
    const bin = bins.reduce((x, y) => (y.sum < x.sum ? y : x));
    bin.sum += cost(name);
    bin.names.push(name);
  }
  return bins.map((b) => b.names);
}
