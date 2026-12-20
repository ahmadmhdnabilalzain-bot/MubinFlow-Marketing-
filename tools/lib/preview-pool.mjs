// Runs the concepts of the preview step side by side (a small pool),
// each as its own task, and returns the results in the order given,
// whichever finished first. `done(result, index, finished, total)` is
// called as each one ends, so a long run shows its progress.

/** The pool size: a positive whole number, else the default of 5. */
export function sizeOf(n) {
  const v = Math.floor(Number(n));
  return Number.isFinite(v) && v >= 1 ? v : 5;
}

/** `work(item, index)` over `items`, at most `size` at once. */
export async function runPool(items, size, work, done = () => {}) {
  const out = new Array(items.length);
  let next = 0;
  let finished = 0;
  const lane = async () => {
    while (next < items.length) {
      const at = next++;
      out[at] = await work(items[at], at);
      finished += 1;
      done(out[at], at, finished, items.length);
    }
  };
  const lanes = Math.min(sizeOf(size), items.length);
  await Promise.all(Array.from({ length: lanes }, lane));
  return out;
}
