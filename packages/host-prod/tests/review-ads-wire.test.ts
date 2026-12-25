// Review of the ads wiring on the host (w-review, LEDGER 4vd): what the
// Meta build asks Meta for, a reply read that failed, and a door that
// failed once. Recorded stand-ins only: no real ad account.
import { describe, expect, it, vi } from "vitest";
import {
  ADS_ORDER_STATE, ADS_ORDERS, type AdsInbound, type ReplyDoor,
} from "@payroll/marketing-worker-service";
import { adsDoorsOf, metaInputsOf } from "../src";
import { adsFormStore } from "../src/ads-form";
import { pgRecords } from "../src/kv";
import { freshDb, host } from "./kit";

const CLIENT = "demo-bakery", ORDER = "o1";
const FIELDS = { platforms: [{ platform: "meta", adAccount: null }],
  goal: "enquiries", emirates: ["dubai"], languages: ["english"],
  monthlyAdBudgetAed: 3000, tier: null,
  accounts: { "meta-page": "yes" },
  destination: { kind: "instant-form", pageId: "100200300",
    formId: "400500600", link: "https://bakery.example/enquire" } };
const PLAN = { platform: "meta" as const, adAccountId: "act_1",
  dailyAed: 50, days: 6, totalAed: 300 };
const CR = { id: "cr-meta", platform: "meta" as const,
  text: { en: "Fresh", ar: "طازج" } };

// What Meta accepts as the goal of an ad set for each plan objective
// that is made from a Page post (connect-meta ads-goal.ts FROM_POST).
const FITS: Record<string, string[]> = {
  awareness: ["REACH", "IMPRESSIONS", "AD_RECALL_LIFT"],
  traffic: ["LINK_CLICKS", "LANDING_PAGE_VIEWS"],
  engagement: ["POST_ENGAGEMENT", "PAGE_LIKES", "THRUPLAY"] };

describe("the Meta build's optimisation goal", () => {
  it.each(["awareness", "followers", "visits"] as const)(
    "for the goal %s is one Meta takes for its objective", async (goal) => {
      const h = await host(await freshDb());
      await adsFormStore(h.db, h.time.iso).save(CLIENT, ORDER,
        { ...FIELDS, goal });
      const rec = pgRecords(h.db, h.time.iso);
      await rec.put("ads-posts", `${CLIENT}/${ORDER}`,
        { "cr-meta": "1001_501" });
      // the build reads the order's stored start: the order is open
      await rec.put(ADS_ORDERS, `${CLIENT}/${ORDER}`,
        { paid: true, paidAt: h.time.iso(), event: "evt-1" });
      const r = await metaInputsOf(h)(CLIENT, ORDER, PLAN, [CR]);
      if (!r.ok) throw new Error(r.why);
      expect(FITS[r.objective]).toContain(r.optimizationGoal);
    });
});

describe("the replies step after an inbox that could not be read", () => {
  it("reads the same window again, so no message is lost", async () => {
    const h = await host(await freshDb());
    const rec = pgRecords(h.db, h.time.iso);
    const since: string[] = [];
    let down = true;
    const m: AdsInbound = { id: "m1", platform: "meta", kind: "comment",
      from: "Sam", text: "Thank you", at: "2026-12-20" };
    const door: ReplyDoor = { read: async (_c, _o, s) => {
      since.push(s);
      if (down) throw new Error("the platform is down");
      return [m];
    }, write: async () => true };
    const ads = await adsDoorsOf(h, { doors: { meta: door } });
    await rec.put(ADS_ORDER_STATE, `${CLIENT}/${ORDER}`, { step: "running",
      launched: { meta: { at: "2026-12-01T00:00:00.000Z" } } });
    await rec.put(ADS_ORDERS, `${CLIENT}/${ORDER}`, { paid: true,
      paidAt: "2026-12-01T00:00:00.000Z" });
    vi.spyOn(h.ports.store, "operatorViewClientIds").mockResolvedValue(
      { ok: true, clients: [CLIENT] } as never);
    await ads.step.run();
    down = false;
    await ads.step.run();
    expect(since).toHaveLength(2);
    expect(since[1]).toBe(since[0]);
  });
});

describe("a door that failed once", () => {
  it("is made again by the next caller, not kept as a failure", async () => {
    const h = await host(await freshDb());
    const open = vi.spyOn(h.vault, "open")
      .mockRejectedValueOnce(new Error("the database blinked"));
    (h.config.vendors.zernio as { on: boolean; keySecret?: string })
      .on = true;
    (h.config.vendors.zernio as { keySecret?: string }).keySecret = "k";
    (h.config as { app?: { origin: string } }).app =
      { origin: "https://app.example" };
    await expect(adsDoorsOf(h)).rejects.toThrow(/blinked/);
    open.mockResolvedValue(undefined as never);
    await expect(adsDoorsOf(h)).resolves.toBeDefined();
  });
});
