// Speed guards that do not depend on how busy the machine is.
//
// A job is timed against the same job on a smaller input, in the same
// run, so a busy machine slows both alike. Time is the CPU time of this
// thread, so other programs sharing the machine add little to it. The
// ratio of the two is compared with the ratio measured on an idle
// machine: a job that is linear stays near it, one that goes quadratic
// or does twice the work on the big input does not.

/** CPU time of this thread in ms; the wall clock where it is missing. */
const clock: () => number = (() => {
  const p = process as unknown as { threadCpuUsage?: () =>
    { user: number; system: number } };
  const cpu = p.threadCpuUsage;
  if (typeof cpu !== "function") return () => performance.now();
  return () => { const u = cpu.call(p); return (u.user + u.system) / 1000; };
})();

/** Allowed ratio over the one measured on an idle machine. */
export const SLACK = 1.5;

/**
 * Best CPU time of one run of `f`, in ms. The clock reads to about a
 * millisecond, so a quick job is run in batches of at least 30 ms.
 */
function best(f: () => unknown): number {
  let k = 1;
  for (;;) {
    const t = clock();
    for (let i = 0; i < k; i++) f();
    if (clock() - t >= 30 || k >= 1 << 20) break;
    k *= 2;
  }
  let b = Infinity;
  const end = performance.now() + 600;
  for (let i = 0; i < 40 && (i < 5 || performance.now() < end); i++) {
    const t = clock();
    for (let j = 0; j < k; j++) f();
    b = Math.min(b, (clock() - t) / k);
  }
  return b;
}

/** A planted slow path: the same work done twice. */
export const twice = (f: () => unknown) => () => {
  f();
  f();
};

/**
 * How much longer `big` takes than `small`, both timed in this run. The
 * limit is `base` (the ratio on an idle machine) times SLACK. `planted`
 * is the same ratio with a path twice as slow on the big input, which
 * must be over the limit for the guard to count. The ratios are taken
 * again, three times at most, when they miss, and the best stand.
 */
export function guard(small: () => unknown, big: () => unknown, base: number) {
  const limit = base * SLACK;
  let ratio = Infinity;
  let planted = 0;
  for (let i = 0; i < 3 && (ratio >= limit || planted <= limit); i++) {
    const s = best(small);
    ratio = Math.min(ratio, best(big) / s);
    planted = Math.max(planted, best(twice(big)) / s);
  }
  return { ratio, limit, planted };
}
