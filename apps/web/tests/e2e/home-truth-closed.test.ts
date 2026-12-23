// The same walk for an order closed because the client went silent
// (LEDGER 4rg), by the close the app runs.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { marketingCloseForSilence } from "@payroll/marketing/marketing";
import { payOrder } from "../concept-seed";
import { chromium, CLIENT, jobWorld, moveOn, save, walk, type World }
  from "./home-truth-kit";

const log: string[] = [];
let browser: Awaited<ReturnType<typeof chromium.launch>>;
let world: World;

beforeAll(async () => {
  browser = await chromium.launch();
  world = await jobWorld();
  await payOrder(world.kit, world.orderId);
  await world.kit.close();
}, 120_000);
afterAll(async () => {
  await browser?.close();
  save(process.env["HOME_TRUTH_WALK_CLOSED"], log);
});

describe("an order closed for silence", () => {
  it("says so, and asks nothing", async () => {
    await moveOn(async (k) => {
      const r = await k.ports.store.transaction(CLIENT, (tx) =>
        marketingCloseForSilence(tx, () => new Date().toISOString(),
          { client: CLIENT, job: world.job,
            by: { kind: "system", id: "walk" } }));
      if (!r.ok) throw new Error(r.message);
    });
    const { en } = await walk(browser, world.job, "closed", 3184, log);
    expect(en["orders"]).toMatch(/Closed: no reply for 30 days/);
    expect(en["job"]).toMatch(/Closed: no reply for 30 days/);
    expect(en["job"]).not.toMatch(
      /minutes left|Ask for this change|Approve this version/i);
    expect(en["home"]).not.toMatch(/Now\n\(Now\)|Go to payment/);
    expect(en["home"]).toMatch(/Closed: no reply for 30 days/);
    expect(en["home"]).not.toMatch(/all caught up/);
  }, 400_000);
});
