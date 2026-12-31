// Money taken for an order, paid or held: what it bought never changes.
import { describe, expect, it } from "vitest";
import {
  handleCallback, marketingPriceTableOf, type Order,
} from "../src";
import { PERIOD, signedUp, world } from "./kit";

const PRICES = marketingPriceTableOf({ website: "2500.00",
  "logo-identity": "2500.00", "organic-social-1": "1000.00",
  "organic-social-2": "1800.00" });
const urls = { success: "/ok", cancel: "/no" };

/** A content order with package 1, its page paid: paid, or held when
 * the brief is missing as the money lands. */
async function taken(held: boolean) {
  const w = world({ prices: PRICES });
  const { client, order } = await signedUp(w, "organic-social");
  const read = async () => (await w.book.order(client, order.id))!;
  await w.flow.stampPackage(client, order.id, 1);
  const r = await w.flow.pay(client, order.id, urls);
  if (!r.ok) throw new Error(r.message);
  if (held) w.brief.confirmed = false;
  const c = w.pay.call({ id: "evt-1", kind: "paid", client,
    session: (await read()).session!, period: order.id,
    amount: 100_000, currency: "AED" });
  const done = await handleCallback({ book: w.book, pay: w.pay.port,
    supplier: w.supplier, now: w.now, owed: w.flow.owed },
  c.body, c.signature);
  if (!done.ok) throw new Error(done.code);
  return { w, client, id: order.id, read };
}

describe.each([["paid", false], ["held", true]])("a %s order", (_, held) => {
  it("refuses another package and keeps the one paid for", async () => {
    const t = await taken(held as boolean);
    const before = await t.read();
    expect(await t.w.flow.stampPackage(t.client, t.id, 2))
      .toMatchObject({ ok: false, code: "already-paid" });
    expect(await t.read()).toEqual(before);
    expect((await t.w.flow.stampPackage(t.client, t.id, 1)).ok).toBe(true);
  });
  it("lets no write change what the money bought", async () => {
    const t = await taken(held as boolean);
    const before = await t.read();
    const changes: Partial<Order>[] = [{ service: "website" },
      { service: "logo-identity" }, { package: 2 }, { grossFils: 1 }];
    for (const more of changes) {
      await expect(t.w.book.amend(t.client, t.id, more)).rejects.toThrow();
      await t.w.book.saveOrder({ ...before, ...more });
    }
    expect(await t.read()).toEqual(before);
    await t.w.flow.choose(t.client, PERIOD, "organic-social");
    expect(await t.read()).toEqual(before);
  });
});
