// The simulated day's workload and the durations of scripted runs. Every
// figure here is an assumption of the proof, written beside its basis;
// none is a measurement of the product, because no run record with a
// real duration exists yet (the runner's live proof waits for the
// owner's key).
import { PRIORITY, type NewUnit } from "../types";

/** A small seeded generator, so a day can be run again exactly. */
export function rng(seed: number) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const normal = () => Math.sqrt(-2 * Math.log(1 - next()))
    * Math.cos(2 * Math.PI * next());
  const logn = (median: number, sigma: number) =>
    median * Math.exp(sigma * normal());
  return { next, normal, logn,
    between: (lo: number, hi: number) => lo + (hi - lo) * next() };
}

/** What a scripted unit does when it runs. */
export type Script = { durMs: number; inTok: number; outTok: number };

/** The assumptions, as data. */
export const ASSUME = {
  /** A run's time: lognormal, median 90 s, sigma 0.6 (95th percentile
   * about 240 s), cut at the runner's own limit of 600 s
   * (`packages/runner/scripts/proof.ts`: maxSeconds 600). Median and
   * sigma are an assumption: no run record exists yet. */
  runMedianS: 90, runSigma: 0.6, runCapS: 600,
  /** A job without a model (a platform reading): median 20 s. */
  jobMedianS: 20,
  /** Counted input tokens of a run (uncached plus cache writes, as the
   * provider's page counts them) and its output: assumed medians. */
  inMedian: 28_000, outMedian: 5_500, tokSigma: 0.5,
  /** What each run asks for before it starts: about the 80th
   * percentile of the figures above. */
  planIn: 42_000, planOut: 8_500, planRequests: 14,
  /** A run's most cost, as the runner's own limit. */
  ceilingMicros: 3_000_000,
  /** Runs for an existing client in a day, by what the work is, and
   * for a new client's first hours (the worker service's own cap of
   * 100 runs a day is the ceiling; the shares are assumed). */
  existing: { normal: 25, person: 10, study: 5, jobs: 3 },
  fresh: { normal: 100, person: 15 },
} as const;

const H = 3_600_000;

/** One unit of the day with what it will do. */
export type Item = { at: number; unit: NewUnit; script: Script };

/** The day: arrivals sorted by time. `t0` is midnight, Gulf time. */
export function workload(t0: number, existing: number, fresh: number,
  seed: number): Item[] {
  const r = rng(seed), out: Item[] = [];
  let n = 0;
  const add = (client: string, kind: string, priority: number, at: number,
    job = false) => {
    const dur = job ? r.logn(ASSUME.jobMedianS, 0.5)
      : Math.min(ASSUME.runCapS, r.logn(ASSUME.runMedianS,
        ASSUME.runSigma));
    const script: Script = { durMs: Math.round(dur * 1000),
      inTok: job ? 0 : Math.round(r.logn(ASSUME.inMedian, ASSUME.tokSigma)),
      outTok: job ? 0 : Math.round(r.logn(ASSUME.outMedian,
        ASSUME.tokSigma)) };
    out.push({ at, script, unit: { id: `u${n++}`, client, kind, priority,
      payload: script } });
  };
  for (let i = 0; i < existing; i++) existingClient(r, `old-${i}`, t0, add);
  for (let j = 0; j < fresh; j++) freshClient(r, `new-${j}`, t0, add);
  return out.sort((a, b) => a.at - b.at);
}

type Add = (c: string, k: string, p: number, at: number, job?: boolean) =>
void;
type R = ReturnType<typeof rng>;

function existingClient(r: R, c: string, t0: number, add: Add) {
  const e = ASSUME.existing;
  for (let i = 0; i < e.jobs; i++) add(c, "job", PRIORITY.background,
    t0 + 6 * H + r.between(0, 600_000), true);
  for (let i = 0; i < e.normal; i++) {
    const morning = r.next() < 0.3;
    add(c, "agent-run", PRIORITY.normal, t0 + (morning
      ? r.between(7 * H, 10 * H) : r.between(9 * H, 19 * H)));
  }
  for (let i = 0; i < e.person; i++) add(c, "agent-run", PRIORITY.person,
    t0 + r.between(9 * H, 19 * H));
  for (let i = 0; i < e.study; i++) add(c, "study", PRIORITY.background,
    t0 + r.between(0, 24 * H));
}

function freshClient(r: R, c: string, t0: number, add: Add) {
  const signUp = t0 + r.between(8 * H, 20 * H);
  for (let i = 0; i < ASSUME.fresh.normal; i++) {
    const wave = Math.floor(i / 25);
    add(c, "agent-run", PRIORITY.normal,
      signUp + wave * 45 * 60_000 + r.between(0, 60_000));
  }
  for (let i = 0; i < ASSUME.fresh.person; i++) add(c, "agent-run",
    PRIORITY.person, signUp + r.between(10 * 60_000, 3 * H));
}
