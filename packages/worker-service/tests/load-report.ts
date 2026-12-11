// The figures of a load run, computed from what the run kept.
import { pct, type Counters } from "./load-kit";

type Unit = { client: string; kind: string; state: string;
  created_ms: number | string; started_ms: number | string | null;
  finished_ms: number | string | null; attempts: number | string;
  lease_losses: number | string };
type In = { ids: string[]; intake: Map<string, number>; counters: Counters;
  reports: { ran: number; waiting: { client: string; why: string }[];
    clients: number }[];
  units: Unit[]; db: { n: number; people: number; ms: number[]; peak: number;
    callers?: Map<string, number>;
    byKind: Map<string, { n: number; ms: number; max: number }> };
  speed: number; slots: number; procs: number; answers: number;
  clockEnd: number; t0: number; realMs: number };

const min = (ms: number) => Math.round(ms / 600) / 100;

export function summarise(i: In) {
  const runs = i.counters.runs;
  const end = runs.reduce((a, r) => Math.max(a, r.end), 0);
  const span = end - i.t0;
  const cal = new Map<string, number>();
  for (const r of runs) if (r.artifact === "content-calendar"
    && !cal.has(r.client)) cal.set(r.client, r.end);
  const last = new Map<string, number>();
  for (const r of runs) last.set(r.client, Math.max(last.get(r.client)
    ?? 0, r.end));
  const toLast = [...last].map(([c, e]) => e - i.intake.get(c)!);
  const toCal = [...cal].map(([c, e]) => e - i.intake.get(c)!);
  const by = new Map<string, { n: number; sec: number; max: number }>();
  for (const r of runs) {
    const x = by.get(r.artifact) ?? { n: 0, sec: 0, max: 0 };
    x.n += 1; x.sec += r.sec; x.max = Math.max(x.max, r.sec);
    by.set(r.artifact, x);
  }
  const agent = i.units.filter((u) => u.kind === "agent-run"
    && u.started_ms !== null && u.finished_ms !== null);
  const waits = agent.map((u) => Number(u.started_ms) - Number(
    u.created_ms));
  const why = new Map<string, number>();
  for (const r of i.reports) for (const w of r.waiting) why.set(w.why,
    (why.get(w.why) ?? 0) + 1);
  const perMin = (a: number, b: number) => runs.filter((r) =>
    r.end >= a && r.end < b).length / ((b - a) / 60_000);
  return {
    config: { clients: i.ids.length, speed: i.speed, slotsPerWorker:
      i.slots, serviceProcesses: i.procs },
    virtualMinutes: min(span), realSeconds: Math.round(i.realMs / 1000),
    modelRuns: runs.length, peakInsideModel: i.counters.peak,
    twice: i.counters.twice.length, personAnswers: i.answers,
    tasksPerMinute: { overall: Math.round(runs.length / (span / 60_000)
      * 100) / 100,
    busiest10min: Math.max(...Array.from({ length: Math.ceil(span
      / 600_000) }, (_, k) => perMin(i.t0 + k * 600_000,
      i.t0 + (k + 1) * 600_000))) },
    intakeToLastRunMin: { n: toLast.length, p50: min(pct(toLast, 0.5)),
      p95: min(pct(toLast, 0.95)), max: min(Math.max(...toLast)),
      min: min(Math.min(...toLast)) },
    calendarsMade: cal.size,
    intakeToCalendarMin: { n: toCal.length, p50: min(pct(toCal, 0.5)),
      p95: min(pct(toCal, 0.95)), max: min(Math.max(0, ...toCal)),
      min: min(Math.min(0, ...toCal)) },
    queueWaitSec: { p50: pct(waits, 0.5) / 1000, p95: pct(waits, 0.95)
      / 1000, max: waits.reduce((a, b) => Math.max(a, b), 0) / 1000 },
    byArtifact: Object.fromEntries([...by].sort((a, b) =>
      b[1].sec - a[1].sec).map(([k, v]) => [k, { runs: v.n,
      meanSec: Math.round(v.sec / v.n), maxSec: Math.round(v.max) }])),
    unitStates: Object.fromEntries(i.units.reduce((m, u) =>
      m.set(`${u.kind}:${u.state}`, (m.get(`${u.kind}:${u.state}`) ?? 0)
        + 1), new Map<string, number>())),
    leaseLosses: i.units.reduce((a, u) => a + Number(u.lease_losses), 0),
    attemptsOver1: i.units.filter((u) => Number(u.attempts) > 1).length,
    serviceWaits: Object.fromEntries(why),
    ticks: i.reports.length,
    store: { queries: i.db.n, peopleQueries: i.db.people,
    perRun: Math.round(i.db.n
      / Math.max(1, runs.length)),
    byStatement: Object.fromEntries([...i.db.byKind].sort((a, b) =>
      b[1].n - a[1].n).slice(0, 25).map(([k, v]) => [k, v.n])),
    p50Ms: Math.round(pct(i.db.ms, 0.5) * 10)
      / 10, p95Ms: Math.round(pct(i.db.ms, 0.95) * 10) / 10,
    maxMs: Math.round(i.db.ms.reduce((a, b) => Math.max(a, b), 0)),
    peakInFlight: i.db.peak,
    totalSec: Math.round(i.db.ms.reduce((a, b) => a + b, 0) / 1000),
    callers: Object.fromEntries([...(i.db.callers ?? [])].sort((a, b) =>
      b[1] - a[1]).slice(0, 120)),
    slowestKinds: [...i.db.byKind].sort((a, b) => b[1].ms - a[1].ms)
      .slice(0, 8).map(([k, v]) => ({ k, n: v.n, totalSec: Math.round(
        v.ms / 1000), maxMs: Math.round(v.max) })) },
  };
}
