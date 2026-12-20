import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { loadPriceTable, priceKeyOf, showAed } from "../src";
import { choiceFor, nextMonthPeriod } from "../src/period";
import { payByEvent, signedUp, world } from "./kit";

// LEDGER 4vf (the one lift of the price hold 4ro): the content order's
// package 1 is AED 5,000 a month and package 2 AED 8,000, the same for
// every platform choice; the owner's file is the one table; every
// other service has no price.
const here = path.dirname(fileURLToPath(import.meta.url));
const FILE = path.join(here, "..", "texts", "prices.json");
const SERVICE = "organic-social";

async function ordered(pkg?: 1 | 2) {
  const w = world({ prices: loadPriceTable(FILE), paymentsOn: true });
  const { client } = await signedUp(w);
  const o = await w.flow.choose(client, "standard",
    choiceFor(SERVICE, "2026-12-20")!, SERVICE);
  if (!o.ok) throw new Error(o.message);
  if (pkg) await w.book.saveOrder({ ...o.order, package: pkg });
  w.brief.confirmed = true;
  return { w, client, id: o.order.id };
}

describe("4vf: the package names the price", () => {
  it("keys a content order by its package, others by service", () => {
    expect(priceKeyOf({ service: SERVICE, package: 1 }))
      .toBe("organic-social-1");
    expect(priceKeyOf({ service: SERVICE, package: 2 }))
      .toBe("organic-social-2");
    expect(priceKeyOf({ service: SERVICE })).toBeNull();
    expect(priceKeyOf({ service: "website", package: 2 })).toBe("website");
    expect(priceKeyOf({})).toBeNull();
  });
  for (const [pkg, fils, shown] of [[1, 500_000, "AED 5,000.00"],
    [2, 800_000, "AED 8,000.00"]] as const) {
    it(`charges package ${pkg} exactly ${shown}`, async () => {
      const { w, client, id } = await ordered(pkg);
      expect(await w.flow.payState(client, id)).toMatchObject({ ok: true });
      await payByEvent(w, client, id);
      const paid = (await w.book.order(client, id))!;
      expect(paid.state).toBe("paid");
      expect(paid.grossFils).toBe(fils);
      expect(paid.lines).toHaveLength(1);
      expect(showAed(paid.grossFils)).toBe(shown);
    });
  }
  it("waits at payment until a package is picked", async () => {
    const { w, client, id } = await ordered();
    expect(await w.flow.payState(client, id))
      .toMatchObject({ ok: false, code: "no-price" });
  });
  it("prices no other service, with the owner's file", async () => {
    const w = world({ prices: loadPriceTable(FILE), paymentsOn: true });
    const { client } = await signedUp(w);
    for (const service of ["website", "logo-identity",
      "search-optimisation", "paid-social"]) {
      const o = await w.flow.choose(client, "standard",
        choiceFor(service, "2026-12-20", 30)!, service);
      if (!o.ok) throw new Error(o.message);
      w.brief.confirmed = true;
      expect(await w.flow.payState(client, o.order.id))
        .toMatchObject({ ok: false, code: "no-price" });
    }
  });
  it("renews at the price of the first month", async () => {
    const { w, client, id } = await ordered(2);
    await payByEvent(w, client, id);
    const first = (await w.book.order(client, id))!;
    const next = nextMonthPeriod(first.period)!;
    const again = await w.flow.choose(client, "standard",
      { start: next.start, month: true }, SERVICE);
    if (!again.ok) throw new Error(again.message);
    expect(again.order.package).toBe(2);
    await payByEvent(w, client, again.order.id);
    expect((await w.book.order(client, again.order.id))!.grossFils)
      .toBe(800_000);
  });
});
