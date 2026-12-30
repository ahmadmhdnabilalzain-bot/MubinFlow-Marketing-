// A paid order step whose seat gives no answer is neither failed nor given
// up: it is run again by the order's clock (10 minutes, 1 hour, 6 hours,
// then every 6 hours) for as long as the order is open. A real failure is
// tried three times and then stands as the team's item.
import { describe, expect, it } from "vitest";
import { JOBS } from "../src/jobs-table";
import { orderJobs } from "../src/website-order";
import { memoryRecords } from "../src/records";
import { SERVICE_DEFAULTS } from "../src/settings";
import type { OrderState, WebsiteOrderPorts } from "../src/types";

const H = 3_600_000;
const START = Date.parse("2026-12-21T06:00:00Z");

/** One order at a paid step; the seat answers from `back` hours on. */
function order(back: number, silent = true,
  fault: object = silent ? { noAnswer: true } : {}) {
  const records = memoryRecords();
  const runs: number[] = [];
  let step = "website-build";
  let now = 0;
  const ports: WebsiteOrderPorts = {
    orders: async () => ["o1"],
    state: async (): Promise<OrderState> => ({ step }),
    maySpend: async () => ({ ok: true }),
    run: async () => {
      runs.push(now);
      if (now < back) {
        throw Object.assign(new Error("the seat gave no answer"), fault);
      }
      step = "pick";
      return { ok: true };
    },
  };
  // each tick is a fresh process over the same records
  const tick = async (hours: number) => {
    now = hours;
    const e = { records, settings: SERVICE_DEFAULTS, owner: `t${hours}`,
      ports: { websiteOrders: ports, tellOperations: async () => {} },
      host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
        store: { get: async () => ({ ok: false }),
          list: async () => ({ ok: true, records: [] }),
          create: async () => ({ ok: true }),
          acquireRunLease: async () => ({ ok: true }),
          renewRunLease: async () => ({ ok: true }),
          releaseRunLease: async () => ({ ok: true }) } } } } as never;
    const row = JOBS.find((j) => j.id === "website-order")!;
    await orderJobs(e, row, "demo-bakery",
      new Date(START + hours * H).toISOString(), "Asia/Dubai");
  };
  return { tick, runs, records, done: () => step === "pick" };
}

describe("a seat with no answer", () => {
  for (const days of [5, 10, 30]) {
    it(`is asked again until it is back after ${days} days`, async () => {
      const back = days * 24;
      const o = order(back);
      for (let h = 0; h < back + 7 && !o.done(); h += 0.5) await o.tick(h);
      expect(o.done()).toBe(true);
      expect(o.runs.at(-1)! - back).toBeLessThanOrEqual(6);
      expect(o.runs.slice(0, 4)).toEqual([0, 0.5, 1, 6]);
      // never more than one asking each six hours after that
      expect(o.runs.filter((h) => h > 6 && h < back).length)
        .toBeLessThanOrEqual(back / 6);
    });
  }
  it("is not a failure; a real failure stops after three", async () => {
    const o = order(1e9, false);
    for (let h = 0; h < 72; h += 0.5) await o.tick(h);
    // today's rule, unchanged: three tries, then only now and then
    expect(o.runs).toEqual([0, 0.5, 1.5, 2.5, 6.5, 30.5]);
  });

  const items = async (o: ReturnType<typeof order>) =>
    (await o.records.list<{ done?: unknown }>("senior-queue", "")).length;

  it("after a real failure leaves an item whose done wakes one more run",
    async () => {
      const o = order(1e9, false);
      for (let h = 0; h <= 1.5; h += 0.5) await o.tick(h);
      expect(o.runs.length).toBe(3);
      expect(await items(o)).toBe(1);
      const [m] = await o.records.list<{ at: string }>("senior-queue", "");
      await o.records.put("senior-queue-work", m!.key,
        { of: m!.value.at, done: { at: m!.value.at } });
      await o.tick(1.6);
      await o.tick(1.7);
      expect(o.runs).toEqual([0, 0.5, 1.5, 1.6]);
    });
  it("whose key or credit is refused is the team's item, no try burnt",
    async () => {
      const o = order(1e9, false, { account: true });
      await o.tick(0);
      expect(await items(o)).toBe(1);
      for (let h = 0.5; h < 24; h += 0.5) await o.tick(h);
      expect(o.runs).toEqual([0]);
      const state = await o.records.list<{ failures: number }>(
        "job-state", "");
      expect(state[0]!.value.failures).toBe(0);
      const [m] = await o.records.list<{ at: string }>("senior-queue", "");
      await o.records.put("senior-queue-work", m!.key,
        { of: m!.value.at, done: { at: m!.value.at } });
      await o.tick(24);
      expect(o.runs).toEqual([0, 24]);
    });
});
