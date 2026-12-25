// The hold is joined to each order type: on the real host, with a tool
// reported missing, an order of that type that exists is not listed (or
// not allowed to spend), and with every tool there it is.
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  openAdsOrder, openLogoOrder,
} from "@payroll/marketing-worker-service";
import {
  adsDoorsOf, hostServices, serviceJobs, websiteOrders,
} from "../src";
import { pgRecords } from "../src/kv";
import { logoWiring } from "../src/logo-wiring";
import { CLIENT, freshDb, host } from "./kit";

const lacking = vi.hoisted(() => ({ tools: [] as { tool: string }[] }));
vi.mock("../../../tools/lib/outside-tools.mjs", () => ({
  missingOutside: async () => lacking.tools }));

const need = (missing: boolean) => {
  vi.stubEnv("MARKETING_OUTSIDE_TOOLS", "required");
  lacking.tools = missing ? [{ tool: "claude" }] : [];
};
afterEach(() => { vi.unstubAllEnvs(); lacking.tools = []; });
const aHost = async () => host(await freshDb());

describe("the hold is wired into each order type", () => {
  it("social orders", async () => {
    const h = await aHost();
    const w = await hostServices(h).signup();
    await w.book.saveOrder({ id: "s1", client: CLIENT, tier: "standard",
      service: "organic-social", lines: [{ kind: "service", description:
        "Posts", quantity: 1, unitFils: 5000, netFils: 5000 }],
      netFils: 5000, grossFils: 5000, creditFils: 0, state: "paid",
      notices: [], createdAt: h.time.iso(),
      period: { start: "2026-12-08", end: "2026-12-08", days: 1 } });
    const port = serviceJobs(h).socialOrders!;
    need(false);
    expect(await port.orders(CLIENT)).toEqual(["s1"]);
    need(true);
    expect(await port.orders(CLIENT)).toEqual([]);
  });
  it("logo orders", async () => {
    const h = await aHost();
    await openLogoOrder(pgRecords(h.db, h.time.iso), { client: CLIENT,
      order: "l1", at: h.time.iso(), regulated: false });
    // real makers given, so only the tool hold is in question
    const port = logoWiring(h, () => ({}) as never, "t", {} as never)
      .jobs.logoOrders!;
    need(false);
    expect(await port.orders(CLIENT)).toEqual(["l1"]);
    need(true);
    expect(await port.orders(CLIENT)).toEqual([]);
  });
  it("ads orders", async () => {
    const h = await aHost();
    const ads = await adsDoorsOf(h);
    await openAdsOrder(ads.env(), { client: CLIENT, order: "a1",
      at: h.time.iso(), event: { id: "evt-1" } }, false);
    need(false);
    expect(await ads.ports.order.orders(CLIENT)).toEqual(["a1"]);
    need(true);
    expect(await ads.ports.order.orders(CLIENT)).toEqual([]);
  });
  it("website orders, at their paid step", async () => {
    const h = await aHost();
    const port = websiteOrders(h, { files: () => ({}), tools: {
      picks: () => null, flow: null, namedInbox: () => null,
        jobNumberOf: () => "MF-1",
      port: () => ({ maySpend: async () => ({ ok: true }) }),
    } as never });
    need(false);
    expect(await port.maySpend(CLIENT, "w1", "website-build" as never))
      .toMatchObject({ ok: true });
    need(true);
    expect(await port.maySpend(CLIENT, "w1", "website-build" as never))
      .toMatchObject({ ok: false,
        reason: expect.stringContaining("missing-tool") });
  });
});
