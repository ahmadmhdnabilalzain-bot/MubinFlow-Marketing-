// A step that says done and stands still is raised; a catalogue step
// that keeps failing stops and the client is told.
import { describe, expect, it } from "vitest";
import { adsCommerceJobs, type CatalogueDoor } from "../src/ads-commerce";
import { queuedMessages } from "../src/client-messages";
import { JOBS } from "../src/jobs-table";
import { orderJobs } from "../src/website-order";
import { memoryRecords } from "../src/records";
import { SERVICE_DEFAULTS } from "../src/settings";
import type { OrderState, WebsiteOrderPorts } from "../src/types";
import { approvedOrder, world } from "./commerce-kit";
import { at, C } from "./ads-kit";

function stood(still: boolean) {
  let step = "website-concept";
  let runs = 0;
  const mails: string[] = [];
  const ports: WebsiteOrderPorts = {
    orders: async () => ["o1"],
    state: async (): Promise<OrderState> => ({ step }),
    maySpend: async () => ({ ok: true }),
    run: async () => {
      runs += 1;
      if (!still) step = "pick";
      return { ok: true };
    },
  };
  const e = { records: memoryRecords(), settings: SERVICE_DEFAULTS,
    owner: "t", ports: { websiteOrders: ports,
      tellOperations: async (m: { text: string }) => {
        mails.push(m.text); } },
    host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
      store: { get: async () => ({ ok: false }),
        list: async () => ({ ok: true, records: [] }),
        acquireRunLease: async () => ({ ok: true }),
        renewRunLease: async () => ({ ok: true }),
        releaseRunLease: async () => ({ ok: true }) } } } } as never;
  const row = JOBS.find((j) => j.id === "website-order")!;
  const tick = () => orderJobs(e, row, "demo-bakery",
    "2026-12-21T06:00:00Z", "Asia/Dubai");
  return { tick, mails, runs: () => runs };
}

describe("a step that says done", () => {
  it("and did not move the order is raised, once run", async () => {
    const r = stood(true);
    const first = await r.tick();
    expect(first.at(-1)).toMatchObject({ state: "gave-up",
      why: expect.stringContaining("did not move") });
    await r.tick();
    expect(r.runs()).toBe(1);
  });
  it("and moved it raises nothing", async () => {
    const r = stood(false);
    expect((await r.tick()).map((x) => x.state)).not.toContain("gave-up");
  });
});

describe("a catalogue step that keeps failing", () => {
  it("stops after three tries and says so to the client", async () => {
    const w = world();
    await approvedOrder(w.r);
    let calls = 0;
    const door: CatalogueDoor = { build: async () => {
      calls += 1;
      throw new Error("platform is down");
    } };
    const d = { ports: w.r.ports, feed: w.feed, door };
    for (let i = 4; i < 10; i++) await adsCommerceJobs(w.r.e, d, C, at(i));
    expect(calls).toBe(3);
    const said = (await queuedMessages(w.r.records, C))
      .filter((m) => m.key.includes("commerce"));
    expect(said).toHaveLength(1);
    expect(said[0]!.en).toMatch(/could not finish/);
    expect(said[0]!.en).not.toMatch(/platform is down/);
  });
});
