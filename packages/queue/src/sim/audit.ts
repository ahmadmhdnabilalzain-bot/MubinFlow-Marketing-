// What the day is judged by, computed from the day's own log and apart
// from the queue's counters.
import type { SimRun } from "./day";

const q = (xs: number[], p: number) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))]! : 0;
};

export type Report = ReturnType<typeof report>;

/** The sliding minute: the most taken in any 60 seconds, by dimension,
 * from the log of what each unit took at its start. */
export function peakWindow(takes: SimRun["takes"], pick:
(x: SimRun["takes"][number]) => number): number {
  const ts = [...takes].sort((a, b) => a.at - b.at);
  let sum = 0, lo = 0, peak = 0;
  for (let i = 0; i < ts.length; i++) {
    sum += pick(ts[i]!);
    while (ts[lo]!.at <= ts[i]!.at - 60_000) sum -= pick(ts[lo++]!);
    peak = Math.max(peak, sum);
  }
  return peak;
}

export function report(r: SimRun, workers: number, slots: number) {
  const secs = (xs: number[]) => xs.map((x) => x / 1000);
  const wait = (p: number) => secs(r.starts.filter((s) => s.priority === p)
    .map((s) => s.at - s.createdAt));
  const person = wait(6), normal = wait(3), study = wait(1);
  const runs = new Map<string, number>();
  for (const s of r.starts) runs.set(s.id, (runs.get(s.id) ?? 0) + 1);
  const twice = [...runs.values()].filter((n) => n > 1).length;
  const peaks = { requests: peakWindow(r.takes, (x) => x.req),
    input: peakWindow(r.takes, (x) => x.inp),
    output: peakWindow(r.takes, (x) => x.out) };
  const day = Math.max(r.endMs - r.t0, 86_400_000);
  return { workers, slots, units: r.starts.length, states: r.states,
    tally: r.tally, ranTwice: twice,
    personWaitS: { n: person.length, p50: q(person, 0.5),
      p95: q(person, 0.95), max: Math.max(0, ...person) },
    normalWaitS: { p50: q(normal, 0.5), p95: q(normal, 0.95),
      max: Math.max(0, ...normal) },
    studyWaitS: { p50: q(study, 0.5), max: Math.max(0, ...study) },
    peaks, limits: r.limits,
    limitPassed: peaks.requests > r.limits.requests
      || peaks.input > r.limits.input || peaks.output > r.limits.output,
    maxRunning: Math.max(0, ...r.samples.map((s) => s.running)),
    claimMsAvg: r.claims ? r.claimMs / r.claims : 0, claims: r.claims,
    maxReady: Math.max(0, ...r.samples.map((s) => s.ready)),
    maxDelayed: Math.max(0, ...r.samples.map((s) => s.delayed)),
    endHours: (r.endMs - r.t0) / 3_600_000,
    utilisation: r.busySlotMs / (workers * slots * day) };
}
