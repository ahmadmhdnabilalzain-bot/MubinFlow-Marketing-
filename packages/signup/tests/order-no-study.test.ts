// LEDGER 5dw, the new way: no study and no recommendation comes before
// payment, so an order of a named service needs neither. A new client
// with nothing on file orders, and its price is the table's own.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { loadPriceTable, maySpend } from "../src";
import { choiceFor } from "../src/period";
import { PERIOD, payByEvent, newClient, world } from "./kit";

const here = path.dirname(fileURLToPath(import.meta.url));
const prices = loadPriceTable(path.join(here, "fixtures", "prices.json"));

describe("an order with no recommendation on file", () => {
  for (const service of ["organic-social", "website", "logo-identity",
    "search-optimisation", "paid-social"]) {
    it(`takes an order for ${service}`, async () => {
      const w = world({ prices, paymentsOn: true });
      const client = await newClient(w);
      const o = await w.flow.choose(client, "",
        choiceFor(service, PERIOD.start, 30)!, service);
      expect(o).toMatchObject({ ok: true,
        order: { service, state: "awaiting-payment" } });
      expect(o.ok && o.job).toBeTruthy();
    });
  }
  it("charges the package's own price, nothing from a tier", async () => {
    const w = world({ prices, paymentsOn: true });
    const client = await newClient(w);
    const o = await w.flow.choose(client, "",
      choiceFor("organic-social", PERIOD.start)!, "organic-social");
    if (!o.ok) throw new Error(o.message);
    await w.book.saveOrder({ ...o.order, package: 2 });
    w.brief.confirmed = true;
    await payByEvent(w, client, o.order.id);
    expect(await w.book.order(client, o.order.id))
      .toMatchObject({ state: "paid", grossFils: 800_000 });
  });
  it("opens nothing while no price is set", async () => {
    const w = world({ prices: {}, paymentsOn: true });
    const client = await newClient(w);
    const o = await w.flow.choose(client, "",
      choiceFor("website", PERIOD.start, 30)!, "website");
    if (!o.ok) throw new Error(o.message);
    w.brief.confirmed = true;
    expect(o.order).toMatchObject({ grossFils: 0,
      state: "awaiting-payment" });
    expect(await w.flow.payState(client, o.order.id))
      .toMatchObject({ ok: false, code: "no-price" });
    expect((await w.flow.pay(client, o.order.id,
      { success: "/ok", cancel: "/no" })).ok).toBe(false);
  });
  // set-up takes 30 days; a social month from that day has 31
  it("is found under the period entered for the same day", async () => {
    const planned = `${PERIOD.start}-30d`;
    const w = world({ prices, paymentsOn: true, planned });
    const client = await newClient(w);
    const o = await w.flow.choose(client, "",
      { start: PERIOD.start, month: true }, "organic-social");
    if (!o.ok) throw new Error(o.message);
    await w.book.saveOrder({ ...o.order, package: 1 });
    w.brief.confirmed = true;
    await payByEvent(w, client, o.order.id);
    expect(await maySpend(w.book, client, planned))
      .toMatchObject({ ok: true });
  });
});
