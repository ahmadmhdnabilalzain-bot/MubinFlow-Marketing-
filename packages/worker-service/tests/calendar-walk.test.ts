// One made-up client walked from intake to an approved content
// calendar, through the production host (queue, worker, worker service,
// orchestrator) over an in-process PostgreSQL, with the stand-in model.
// Not behind LOAD_TEST: the thirty-client test found that no client ever
// reached the calendar, and this fails at once if the walk stalls again.
import { describe, expect, it } from "vitest";
import { marketingFixture } from "@payroll/marketing/marketing";
import { runWorker } from "../../queue/src";
import { freshDb, host } from "../../host-prod/tests/kit";
import {
  BUILD_DONE, hostServices, serviceHost, serviceJobs,
} from "../../host-prod/src";
import { createService } from "../src";
import { memoryRecords } from "../src/records";
import {
  answerPeople, knowTask, OP, OWNER, refusals, setUp, speedClock, standIn,
  T0, type Counters,
} from "./load-kit";

const CLIENT = "walk-c01";
const SPEED = 200;
const STALL_MS = 90_000;

describe("one client, intake to a released content calendar", () => {
  it("makes the calendar and it reaches the client", async () => {
    const clock = speedClock(T0, SPEED);
    const counters: Counters = { runs: [], inside: 0, peak: 0, twice: [] };
    const session = standIn(clock, () => 2, counters);
    const h = await host(await freshDb(), { session: session as never,
      now: clock.ms }, { queue: { slots: 4, idleMs: 50,
      leaseMs: 120_000, dailyBudgetMicros: 1_000_000_000,
      runCeilingMicros: 5_000_000 } } as never);
    knowTask(h);
    const ct = await h.operator.costTable(OP, marketingFixture("cost-table"));
    expect((ct as { ok: boolean }).ok).toBe(true);
    const svcs = hostServices(h);
    const period = await setUp(h, CLIENT);
    const sid = (h.pg.test.identity as any).signIn(OWNER, CLIENT)
      .session as string;
    const stop = new AbortController();
    const svc = createService({ host: serviceHost(h, BUILD_DONE),
      jobs: serviceJobs(h),
      records: memoryRecords(), owner: "proc-0",
      settings: { idleSeconds: 1 }, log: () => undefined });
    const loops = [runWorker({ db: h.db, now: h.time.ms,
      handlers: h.queue.handlers, id: "worker-0", slots: 4, idleMs: 50,
      budgetFallback: h.config.queue.dailyBudgetMicros,
      settings: h.queue.settings }, stop.signal),
    (async () => { while (!stop.signal.aborted) {
      await svc.tick();
      await new Promise((f) => setTimeout(f, 25)); } })()];
    const calendar = async () => {
      const l = await h.ports.store.list(CLIENT, "document");
      if (!l.ok) return null;
      return l.records.map((x) => x.record).filter((d) =>
        d.envelope.artifact === "content-calendar"
        // one yes and a paid order: no approval of its own (5dw)
        && d.envelope.status === "released")[0] ?? null;
    };
    let seen = -1, seenAt = Date.now(), answers = 0;
    let made = await calendar();
    while (made === null && Date.now() - seenAt < STALL_MS) {
      answers += await answerPeople(h, svcs as never, CLIENT, period, sid);
      const now = counters.runs.length + answers;
      if (now !== seen) { seen = now; seenAt = Date.now(); }
      await new Promise((f) => setTimeout(f, 25));
      made = await calendar();
    }
    stop.abort();
    await Promise.all(loops);
    const ran = [...new Set(counters.runs.map((r) => r.artifact))];
    expect(made, `the walk stalled after ${counters.runs.length} runs `
      + `(${ran.join(", ")}); refused: ${[...new Set(refusals)]
        .slice(0, 3).join(" | ")}`).not.toBeNull();
    expect(counters.twice).toEqual([]);
    await h.close();
  }, 180_000);
});
