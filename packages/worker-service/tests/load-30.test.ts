// Thirty made-up clients at once, from intake to the content calendar,
// through the production host: the queue, its worker, the worker
// service and the orchestrator, over an in-process PostgreSQL. The
// model is a stand-in that waits 20 to 90 virtual seconds and submits
// the scripted documents. Skipped unless LOAD_TEST=1. No paid call.
//   LOAD_TEST=1 LOAD_CLIENTS=30 LOAD_SPEED=40 LOAD_SLOTS=4 npx vitest run \
//     tests/load-30.test.ts
import { appendFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { marketingFixture } from "@payroll/marketing/marketing";
import { runWorker } from "../../queue/src";
import { freshDb, host } from "../../host-prod/tests/kit";
import {
  BUILD_DONE, hostServices, serviceHost, serviceJobs,
} from "../../host-prod/src";
import { releaseBudgetHeld } from "../../host-prod/src/budget";
import { createService } from "../src";
import { readWork } from "../src/work";
import { memoryRecords } from "../src/records";
import {
  answerPeople, drawSeconds, refusals, knowTask, OP, OWNER, seeded,
  setUp, speedClock, standIn, T0, timed,
  type Counters,
} from "./load-kit";
import { summarise } from "./load-report";

const ON = process.env.LOAD_TEST === "1";
const N = Number(process.env.LOAD_CLIENTS ?? 30);
const SPEED = Number(process.env.LOAD_SPEED ?? 40);
const SLOTS = Number(process.env.LOAD_SLOTS ?? 4);
const PROCS = Number(process.env.LOAD_PROCS ?? 1);
// Runs are placed in the queue and picked up later (LOAD_BG=0: waited for).
const BG = process.env.LOAD_BG !== "0";
// The most real minutes the run may take before it is called unfinished.
const MAX_MIN = Number(process.env.LOAD_MAX_MIN ?? 40);
describe.skipIf(!ON)("thirty clients at once", () => {
  it("runs them to the content calendar and reports", async () => {
    const clock = speedClock(T0, SPEED);
    const counters: Counters = { runs: [], inside: 0, peak: 0, twice: [] };
    const t = timed(await freshDb());
    const session = standIn(clock, (() => {
      const r = seeded(20261211); return () => drawSeconds(r); })(),
    counters);
    const h = await host(t.db, { session: session as never,
      now: clock.ms }, { queue: { slots: SLOTS, idleMs: 100,
        leaseMs: 120_000, dailyBudgetMicros: 1_000_000_000,
        runCeilingMicros: 5_000_000,
        background: BG } } as never);
    knowTask(h);
    const r = await h.operator.costTable(OP, marketingFixture("cost-table"));
    if (!(r as { ok: boolean }).ok) throw new Error("cost table");
    const svcs = hostServices(h);
    const ids = Array.from({ length: N }, (_, i) =>
      `load-c${String(i + 1).padStart(2, "0")}`);
    const periods = new Map<string, string>();
    const intake = new Map<string, number>();
    for (const c of ids) {
      periods.set(c, await setUp(h, c));
      intake.set(c, clock.ms());
    }
    const sessions = new Map(ids.map((c) => [c, (h.pg.test.identity as any)
      .signIn(OWNER, c).session as string]));
    const stop = new AbortController();
    const reports: Awaited<ReturnType<
      ReturnType<typeof createService>["tick"]>>[] = [];
    const services = Array.from({ length: PROCS }, (_, i) => createService({
      host: serviceHost(h, BUILD_DONE), jobs: serviceJobs(h),
      records: memoryRecords(),
      owner: `proc-${i}`, settings: { idleSeconds: 1 },
      log: () => undefined }));
    const loops = services.flatMap((s, i) => [
      runWorker({ db: h.db, now: h.time.ms, handlers: h.queue.handlers,
        id: `worker-${i}`, slots: SLOTS, idleMs: 100,
        budgetFallback: h.config.queue.dailyBudgetMicros,
        settings: h.queue.settings }, stop.signal),
      (async () => { while (!stop.signal.aborted) {
        await releaseBudgetHeld(h);
        await new Promise((f) => setTimeout(f, 1000)); } })(),
      (async () => { while (!stop.signal.aborted) {
        reports.push(await s.tick());
        await new Promise((f) => setTimeout(f, 500)); } })()]);
    const done = () => new Set(counters.runs.filter((x) =>
      x.artifact === "content-calendar").map((x) => x.client)).size;
    let answers = 0;
    let lastLog = 0;
    const progress = (l: string) => appendFileSync(
      process.env.LOAD_LOG ?? "/tmp/load-30.log", l + "\n");
    const startedReal = Date.now();
    let seen = 0, seenAt = Date.now();
    while (done() < N && Date.now() - startedReal < MAX_MIN * 60_000
      && Date.now() - seenAt < 120_000) {
      if (counters.runs.length !== seen) {
        seen = counters.runs.length; seenAt = Date.now();
      }
      for (const c of ids) answers += await answerPeople(h, svcs as never,
        c, periods.get(c)!, sessions.get(c)!);
      await new Promise((f) => setTimeout(f, 400));
      if (Date.now() - lastLog > 10_000) {
        lastLog = Date.now();
        const w = await Promise.all(ids.slice(0, 3).map(async (c) =>
          (await readWork(h.ports as never, c, periods.get(c)!) as any)
            .work?.waiting.map((x: any) => `${x.kind}:${x.artifact}`)));
        const dl: any = await h.ports.store.list(ids[0]!, "document");
        progress("DOCS " + (dl.records ?? []).map((x: any) => `${
          x.record.envelope.artifact}@${x.record.envelope.status}${
          x.record.envelope.clientApproval ? "+ca" : ""}`).join(" "));
        progress("STEPS " + JSON.stringify(((await readWork(h.ports as never,
          ids[0]!, periods.get(ids[0]!)!)) as any).work?.waiting));
        { const w0: any = (await readWork(h.ports as never, ids[0]!,
            periods.get(ids[0]!)!) as any).work;
          const { marketingStepsOf, marketingTriggers } = await import(
            "@payroll/marketing/marketing");
          const st: any = marketingStepsOf(w0.view, await marketingTriggers(
            h.ports.store as never, w0.view));
          progress("BLOCKED " + JSON.stringify((st.blocked ?? []).map(
            (b: any) => `${b.artifact}: ${b.why}`)).slice(0, 3000));
          progress("LEVEL " + JSON.stringify({ level: w0.view.level,
            hold: w0.view.hold, scope: w0.view.scope })); }
        { const tl: any = await h.ports.store.list(ids[0]!, "task");
          const rl: any = await h.ports.store.list(ids[0]!, "agent-run");
          progress("TASKS " + (tl.records ?? []).map((x: any) =>
            `${x.record.artifact}:${x.record.state ?? x.record.status}`)
            .join(" "));
          progress("RUNS " + JSON.stringify((rl.records ?? []).map(
            (x: any) => [x.record.artifact ?? x.record.task,
              x.record.state ?? x.record.status, x.record.outcome ??
              x.record.reason ?? x.record.stopped])).slice(0, 1500)); }
        { const tl: any = await h.ports.store.list(ids[0]!, "task");
          const rl: any = await h.ports.store.list(ids[0]!, "agent-run");
          const bad = (tl.records ?? []).filter((x: any) =>
            x.record.state === "blocked" || x.record.status === "blocked");
          progress("BLOCKEDTASKS " + JSON.stringify(bad.map(
            (x: any) => x.record)).slice(0, 2500));
          progress("FAILEDRUNS " + JSON.stringify((rl.records ?? []).filter(
            (x: any) => x.record.state === "failed" || x.record.status
              === "failed").map((x: any) => x.record)).slice(0, 2500)); }
        progress("LAST " + JSON.stringify(reports.at(-1)?.waiting));
        progress(`refused ${[...new Set(refusals)].slice(0, 2).join(" | ")}\n`
          + `runs ${counters.runs.length} calendars ${done()} `
          + `answers ${answers} ticks ${reports.length} waiting ${
            JSON.stringify(w)} arts ${[...new Set(counters.runs.map(
            (x) => x.artifact))].length}`);
      }
    }
    stop.abort();
    await Promise.all(loops);
    const got = new Set(counters.runs.filter((x) =>
      x.artifact === "content-calendar").map((x) => x.client));
    const held = await h.db.query("select client, held_reason, "
      + "count(*) n from queue_units where state <> 'done' "
      + "group by 1, 2");
    progress("MISSING " + JSON.stringify(ids.filter((c) => !got.has(c))));
    progress("NOTDONE " + JSON.stringify(held.rows));
    const units = await h.db.query("select client, kind, state, "
      + "created_ms, started_ms, finished_ms, attempts, lease_losses "
      + "from queue_units");
    const out = summarise({ ids, intake, counters, reports, units:
      units.rows as never, db: t.m, speed: SPEED, slots: SLOTS,
    procs: PROCS, answers, clockEnd: clock.ms(), t0: T0,
    realMs: Date.now() - startedReal });
    writeFileSync(process.env.LOAD_OUT ?? "/tmp/load-30.json",
      JSON.stringify(out, null, 1));
    console.log(JSON.stringify(out, null, 1));
    expect(counters.twice).toEqual([]);
    await h.close();
  }, (MAX_MIN + 5) * 60_000);
});
