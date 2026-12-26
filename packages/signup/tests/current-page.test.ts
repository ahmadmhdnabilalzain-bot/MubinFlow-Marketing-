// One rule: only the order's current open page opens it. Money on any
// other page of an unpaid order is held, told with both sums, and no
// second payment is taken.
import { describe, expect, it } from "vitest";
import { heldReasons, marketingPriceTableOf, type Order } from "../src";
import { PERIOD } from "./kit";
import { ordered, URLS } from "./page-kit";

type P = Awaited<ReturnType<typeof ordered>>;
const to = async (p: P, tier: "lean" | "standard", service: string) => {
  expect((await p.w.flow.choose(p.client, tier, PERIOD, service)).ok)
    .toBe(true);
};
const priced = (p: P) => {
  p.prices["logo-identity"] = marketingPriceTableOf(
    { "logo-identity": "5000.00" })["logo-identity"] as number;
};

const LEFT_BEHIND: [string, (p: P) => Promise<unknown>][] = [
  ["the tier changed", (p) => to(p, "lean", "website")],
  ["the service changed", (p) => to(p, "standard", "logo-identity")],
  ["the service changed and changed back", async (p) => {
    await to(p, "standard", "logo-identity");
    await to(p, "standard", "website");
  }],
  ["the page was closed", async (p) => {
    expect((await p.w.flow.closePage(p.client, "website")).ok).toBe(true);
  }],
];

describe.each(LEFT_BEHIND)("money after %s", (_name, change) => {
  it.each([["no new page", false], ["a new page open", true]])(
    "is held and told, with %s", async (_n, again) => {
      const p = await ordered("website");
      priced(p);
      const old = await p.page();
      await change(p);
      const fresh = again ? await p.page() : undefined;
      expect(await p.paid(old, 250_000))
        .toMatchObject({ ok: true, applied: true });
      const o = await p.read();
      expect([o.state, o.held?.session, o.held?.missing, p.started.length])
        .toEqual(["awaiting-payment", old, false, 0]);
      expect(o.notices.filter((n) => n.kind === "held")).toHaveLength(1);
      expect(p.told).toHaveLength(1);
      expect(heldReasons(p.told[0]!).join(" ")).toContain("AED 2500.00 "
        + `was paid; the order now stands at AED ${
          (o.grossFils / 100).toFixed(2)}`);
      expect(await p.w.flow.pay(p.client, p.id, URLS))
        .toMatchObject({ ok: false, code: "paid-waiting" });
      if (fresh) expect(p.w.pay.pending.has(fresh)).toBe(false);
    });
});

describe("the current page", () => {
  it("opens the order", async () => {
    const p = await ordered("website");
    await p.paid(await p.page(), 250_000);
    const o = await p.read();
    expect([o.state, o.held, p.started.length, p.told.length])
      .toEqual(["paid", undefined, 1, 0]);
  });
  it("with no record of what it was made for holds instead", async () => {
    const p = await ordered("website");
    const page = await p.page();
    const s = p.w.host.ports.store;
    const had = await s.get(p.client, "signup-order", p.id);
    if (!had.ok) throw new Error(had.code);
    const { pages: _gone, ...bare } = had.record as Order;
    const r = await s.replace(p.client, "signup-order", bare, had.version);
    expect(r.ok).toBe(true);
    await p.paid(page, 250_000);
    const o = await p.read();
    expect([o.state, o.held?.session, p.started.length])
      .toEqual(["awaiting-payment", page, 0]);
  });
  it("closed for an answer never starts by itself", async () => {
    const p = await ordered("website");
    const page = await p.page();
    await p.w.flow.closePage(p.client, "website");
    await p.paid(page, 250_000);
    await p.paid(page, 250_000, "again");
    expect([(await p.read()).state, p.started.length, p.told.length])
      .toEqual(["awaiting-payment", 0, 1]);
  });
});
