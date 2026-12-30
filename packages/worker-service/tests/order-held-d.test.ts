// A tool run that ends held: one alarm to the account manager, no retry,
// no triage, no delay line; the answer starts the step once more.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingMemoryStore,
} from "@payroll/marketing/marketing";
import { runJobs } from "../src/jobs";
import { memoryRecords } from "../src/records";
import { SERVICE_DEFAULTS } from "../src/settings";
import type { JobPorts, JobResult, WebsiteOrderPorts }
  from "../src/types";

const WHY = "The logo is held: the final seat sent it back three times.";
const HELD: JobResult = { ok: false, code: "held", message: WHY,
  held: [{ order: "WL-15", matter: "logo", why: WHY,
    to: "account-manager",
    at: "2026-12-21T07:00:00Z" }] };

/** The real store, its leases granted: no run context here. */
const leased = (store: ReturnType<typeof marketingMemoryStore>) =>
  Object.assign(Object.create(store), {
    acquireRunLease: async () => ({ ok: true }),
    renewRunLease: async () => ({ ok: true }),
    releaseRunLease: async () => ({ ok: true }) });

function world(result: () => JobResult = () => HELD) {
  const store = marketingMemoryStore();
  const records = memoryRecords();
  const told: unknown[] = [];
  let runs = 0;
  const released: string[][] = [];
  const website: WebsiteOrderPorts = { orders: async () => ["w1"],
    state: async () => ({ step: "build" }),
    maySpend: async () => ({ ok: true }),
    release: async (_c, order, said) => {
      released.push([order, said.matter, said.words, said.by]);
    },
    run: async () => { runs += 1; return result(); } };
  const env = { records, settings: SERVICE_DEFAULTS, owner: "t",
    host: { run: {}, ports: { store: leased(store), notify: { put: async (
      _c: string, n: unknown) => { told.push(n); return { ok: true }; } } } },
    ports: { platforms: async () => [], posts: async () => [],
      websiteOrders: website } as unknown as JobPorts } as never;
  const tick = async (days = 0) => (await runJobs(env, "cafe",
    `2026-12-${21 + days}T08:00:00Z`))
    .find((j) => j.job === "website-order:w1");
  const alarms = async () => {
    const l = await store.list("cafe", "alarm", () => true);
    return l.ok ? l.records.map((r) => r.record) : [];
  };
  const answer = async (subject: string) => marketingAnswerAlarm(store,
    "cafe", "talk-held", subject, "2026-12-22T08:00:00Z",
    "account-manager",
    { kind: "action", words: "The brief is fixed; build it again.",
      goOn: true });
  return { tick, alarms, answer, records, released, told,
    runs: () => runs };
}

describe("an answered row once the step has run", () => {
  it("is closed, none left open on work done", async () => {
    let held = true;
    const w = world(() => (held ? HELD : { ok: true }) as JobResult);
    await w.tick();
    await w.answer((await w.alarms())[0]!.subject);
    held = false;
    for (let day = 1; day < 4; day += 1) await w.tick(day);
    expect(w.runs()).toBeGreaterThan(1);
    expect((await w.alarms()).filter((a) => !a.closedAt)).toEqual([]);
  });
});

describe("a run that ends held", () => {
  it("raises one alarm with the job and the reason", async () => {
    const w = world();
    expect((await w.tick())?.state).toBe("held");
    const [a, ...more] = await w.alarms();
    expect(more).toEqual([]);
    expect(a).toMatchObject({ kind: "talk-held",
      owner: "account-manager", figures: `job WL-15: ${WHY}` });
  });
  it("tells the operations manager once where the row says", async () => {
    const w = world(() => ({ ...HELD, held: [{ ...HELD.held[0]!,
      to: "operations-manager" }] }) as JobResult);
    for (let day = 0; day < 3; day += 1) await w.tick(day);
    expect((await w.alarms()).map((x) => x.owner))
      .toEqual(["operations-manager"]);
  });
  it("is not retried, triaged or told as a delay", async () => {
    const w = world();
    for (let day = 0; day < 8; day += 1) await w.tick(day);
    expect(w.runs()).toBe(1);
    expect(await w.alarms()).toHaveLength(1);
    // other clock jobs have no door here; only the order's own count
    for (const area of ["triage", "team-matter"]) {
      expect(JSON.stringify(await w.records.list(area)))
        .not.toContain("website-order");
    }
    expect(JSON.stringify(w.told)).not.toContain("delay");
    expect((await w.tick(9))?.state).toBe("held");
  });
  it("starts again once on the answer, and reopens the same row",
    async () => {
      const w = world();
      await w.tick();
      await w.answer((await w.alarms())[0]!.subject);
      await w.tick(1);
      await w.tick(2);
      expect(w.runs()).toBe(2);
      const [row, ...more] = await w.alarms();
      expect(more).toEqual([]);
      expect([row!.answer, row!.closedAt]).toEqual([undefined, undefined]);
      expect(row!.figures).toContain("Answered before:");
      expect(w.released).toEqual([["w1", "logo",
        "The brief is fixed; build it again.", "account-manager"]]);
    });
  it("goes on when the released step succeeds", async () => {
    let held = true;
    const w = world(() => (held ? HELD : { ok: true }));
    await w.tick();
    held = false;
    await w.answer((await w.alarms())[0]!.subject);
    await w.tick(1);
    expect(w.runs()).toBeGreaterThan(1);
    expect(await w.alarms()).toHaveLength(1);
  });
});
