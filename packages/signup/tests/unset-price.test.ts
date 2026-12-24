// LEDGER 5ca: every price is 0, which means not set yet. A real client
// is stopped before payment and the team is told; a practice order runs
// through at 0 with no provider called; one edit of org/prices.json
// sets a price for the checkout.
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  finishPaid, marketingPriceShown, marketingPriceTableOf,
} from "../src";
import { choiceFor } from "../src/period";
import { signedUp, world } from "./kit";

const here = path.dirname(fileURLToPath(import.meta.url));
const REAL = JSON.parse(readFileSync(path.join(here, "..", "..", "..",
  "org", "prices.json"), "utf8")) as
  { items: { id: string; price: number; held?: boolean }[] };
const URLS = { success: "/ok", cancel: "/no" };

type Opts = NonNullable<Parameters<typeof world>[0]>;
async function ordered(service: string, opts: Opts) {
  const w = world({ paymentsOn: true, ...opts });
  const { client } = await signedUp(w);
  const o = await w.flow.choose(client, "standard",
    choiceFor(service, "2026-12-20", 30)!, service);
  if (!o.ok) throw new Error(o.message);
  if (service === "organic-social") {
    await w.book.saveOrder({ ...o.order, package: 1 });
  }
  w.brief.confirmed = true;
  return { w, client, id: o.order.id };
}

describe("5ca: the real table sets no price", () => {
  it("holds 0 on every row, so nothing is payable", () => {
    expect(REAL.items.map((x) => x.price)).toEqual(
      REAL.items.map(() => 0));
    expect(marketingPriceTableOf(REAL)).toEqual({});
  });
  for (const service of ["organic-social", "website", "logo-identity",
    "search-optimisation"]) {
    it(`stops a live ${service} order before payment`, async () => {
      const told: string[] = [];
      const { w, client, id } = await ordered(service, {
        prices: marketingPriceTableOf(REAL),
        unpriced: (c) => told.push(c) });
      const made = w.pay.pending.size;
      const r = await w.flow.pay(client, id, URLS);
      expect(r).toMatchObject({ ok: false, code: "no-price" });
      expect(r.ok ? "" : r.message).not.toMatch(/\b0\b|AED|free/i);
      expect(w.pay.pending.size).toBe(made);
      expect((await w.book.order(client, id))!.state)
        .toBe("awaiting-payment");
      expect(told).toEqual([client]);
      // a page only asks the state: the team hears of that too
      await w.flow.payState(client, id);
      expect(told).toEqual([client, client]);
    });
  }
  it("runs a practice order through at 0, no provider called",
    async () => {
      const { w, client, id } = await ordered("website",
        { prices: marketingPriceTableOf(REAL), practice: true });
      const made = w.pay.pending.size;
      expect(await w.flow.pay(client, id, URLS))
        .toMatchObject({ ok: true, url: "/ok" });
      const paid = (await w.book.order(client, id))!;
      expect(paid).toMatchObject({ state: "paid", grossFils: 0 });
      expect(paid.invoice).toBeUndefined();
      expect(w.pay.pending.size).toBe(made);
      expect(marketingPriceShown({}, paid)).toBe(false);
      // the hand-over that follows gives it no invoice either
      await finishPaid({ book: w.book, pay: w.pay.port,
        supplier: w.supplier, now: w.now }, client, id);
      expect((await w.book.order(client, id))!.invoice).toBeUndefined();
    });
  it("lets no one else open an order at 0", async () => {
    const { w, client, id } = await ordered("website",
      { prices: marketingPriceTableOf(REAL), practice: false });
    await w.flow.pay(client, id, URLS);
    expect((await w.book.order(client, id))!.state)
      .toBe("awaiting-payment");
  });
});

describe("5ca: one edit of the file sets a price", () => {
  const set = { items: REAL.items.map((x) => x.id === "social-package-1"
    ? { ...x, price: 1234 } : x) };
  it("the checkout asks it and the pages may show it", async () => {
    const prices = marketingPriceTableOf(set);
    const { w, client, id } = await ordered("organic-social",
      { prices });
    expect(await w.flow.pay(client, id, URLS))
      .toMatchObject({ ok: true });
    const o = (await w.book.order(client, id))!;
    expect(o.grossFils).toBe(123_400);
    expect(marketingPriceShown(prices, o)).toBe(true);
  });
  it("a held row stays unpayable even with a figure", () => {
    expect(marketingPriceTableOf({ items: [
      { id: "website", price: 900, held: true }] })).toEqual({});
  });
});
