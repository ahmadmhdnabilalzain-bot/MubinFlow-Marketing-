// Speed guards that do not depend on how busy the machine is: the work
// is timed against a fixed reference job run on the same machine just
// before and after it, and the best of a few runs is kept.
const SAMPLE = "ab,1 00ال x".repeat(20_000);

function reference(): number {
  const t = performance.now();
  let n = SAMPLE.replace(/\d/g, "0").split(" ").join("-").length;
  const seen = new Map<string, { i: number; tag: string }>();
  for (let i = 0; i < 60_000; i++) {
    seen.set("k" + (i % 20_000), { i, tag: "t" + i });
  }
  for (const v of seen.values()) n += v.i;
  if (n < 0) throw new Error("unreachable");
  return performance.now() - t;
}

/** Cost of the reference job on this machine right now, in ms. */
export function unit(runs = 5): number {
  let best = Infinity;
  for (let i = 0; i < runs; i++) best = Math.min(best, reference());
  return best;
}

/**
 * Best time of `f` in ms: at least `runs` runs and at least a second
 * of running, so a short job gets as many quiet slots as the reference.
 */
function best(f: () => unknown, runs: number): number {
  let b = Infinity;
  const end = performance.now() + 1000;
  for (let i = 0; i < 60 && (i < runs || performance.now() < end); i++) {
    const t = performance.now();
    f();
    b = Math.min(b, performance.now() - t);
  }
  return b;
}

/** Times of `fs` as multiples of the reference job on this machine. */
export function costs(fs: (() => unknown)[], runs = 5): number[] {
  let ref = unit(25);
  const ms = fs.map((f) => best(f, runs));
  ref = Math.min(ref, unit(25));
  return ms.map((m) => m / ref);
}

/** Allowed slack over the cost measured on an idle machine. */
export const SLACK = 1.75;

/** Run `f` n times as one job, to lift a tiny job above timer noise. */
export const rep = (n: number, f: () => unknown) => () => {
  for (let i = 0; i < n; i++) f();
};

/** A planted slow path: the same work done twice. */
export const twice = (f: () => unknown) => () => {
  f();
  f();
};

/**
 * Cost of `f` in reference jobs, the limit it must stay under, and the
 * cost of a planted path twice as slow. `base` is its cost on an idle
 * machine, so the planted path must fail the limit. A burst of noise
 * passes in a moment and a real slow-down does not, so a miss is
 * measured again, four times at most, and the best figures stand.
 */
export function measure(f: () => unknown, base: number, runs = 5) {
  const limit = base * SLACK;
  let cost = Infinity;
  let planted = 0;
  for (let i = 0; i < 5 && (cost >= limit || planted <= limit); i++) {
    const [c, p] = costs([f, twice(f)], runs);
    cost = Math.min(cost, c!);
    planted = Math.max(planted, p!);
  }
  return { cost, limit, planted };
}

/**
 * How much longer `big` takes than `small`, both timed in this run on
 * this machine, so load slows both alike. A linear job over a list ten
 * times as long gives about 10; the limit leaves 1.75 times that.
 */
export function growth(small: () => unknown, big: () => unknown, linear: number,
  runs = 3) {
  const limit = linear * SLACK;
  let ratio = Infinity;
  for (let i = 0; i < 3 && ratio >= limit; i++) {
    const [s, b] = costs([small, big], runs);
    ratio = Math.min(ratio, b! / s!);
  }
  return { ratio, limit };
}
