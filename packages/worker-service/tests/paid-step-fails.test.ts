// Every paid step of the website order with a seat that always fails,
// ten days of the runner's ticks: a few asks, one item for the team, no
// other step bought; the item answered, it is asked once more.
import { describe, expect, it } from "vitest";
import { finishItem, listQueue } from "../../host-prod/src/team-queue";
import { JOBS } from "../src/jobs-table";
import { PAID_STEPS } from "../src/order-steps";
import { memoryRecords } from "../src/records";
import { SERVICE_DEFAULTS } from "../src/settings";
import { orderJobs } from "../src/website-order";
import type { JobPorts, WebsiteOrderPorts } from "../src/types";

/** One line a paid step: a new step without one fails the first test. */
const TABLE = ["council-record", "concept-cards", "card-preview",
  "website-concept", "concept-preview", "website-concept-pictures",
  "website-visuals", "website-design", "website-motion", "website-build",
  "change-round", "build-match", "bar-compare"];
const MOST_ASKS = 6;
const TICK = 15 * 60_000;
const TEN_DAYS = (10 * 24 * 3_600_000) / TICK;

function rig(step: string) {
  let t = Date.parse("2026-12-07T04:00:00Z");
  const ran: string[] = [];
  const websiteOrders: WebsiteOrderPorts = { orders: async () => ["o1"],
    state: async () => ({ step }), maySpend: async () => ({ ok: true }),
    run: async (_c, _o, s) => {
      ran.push(s);
      throw new Error("the seat failed");
    } };
  const records = memoryRecords();
  const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
    ports: { websiteOrders,
      tellOperations: async () => {} } as unknown as JobPorts,
    host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
      store: { get: async () => ({ ok: false }),
        list: async () => ({ ok: true, records: [] }),
        acquireRunLease: async () => ({ ok: true }),
        renewRunLease: async () => ({ ok: true }),
        releaseRunLease: async () => ({ ok: true }) } } } } as never;
  const row = JOBS.find((j) => j.id === "website-order")!;
  const tick = async (n: number) => {
    for (let i = 0; i < n; i++) {
      t += TICK;
      await orderJobs(e, row, "demo", new Date(t).toISOString(),
        "Asia/Dubai");
    }
  };
  const open = async () => (await listQueue(records))
    .filter((i) => i.state === "open");
  const answer = async (id: string) => finishItem(records, id,
    { id: "p1", name: "A person" }, "Seen to.", new Date(t).toISOString());
  return { ran, tick, open, answer };
}

describe("a paid step whose seat always fails", () => {
  it("every paid step has its line", () => {
    expect([...TABLE].sort()).toEqual([...PAID_STEPS].sort());
  });

  it.concurrent.each(TABLE)("%s", async (step) => {
    const r = rig(step);
    await r.tick(TEN_DAYS);
    const asked = r.ran.length;
    // three tries, then the rests: the step did run
    expect(asked).toBeGreaterThanOrEqual(3);
    expect(asked).toBeLessThanOrEqual(MOST_ASKS);
    expect(r.ran.every((s) => s === step)).toBe(true);
    const items = await r.open();
    expect(items.length).toBe(1);
    await r.answer(items[0]!.id);
    await r.tick(8);
    expect(r.ran.length).toBe(asked + 1);
  }, 60_000);
});
