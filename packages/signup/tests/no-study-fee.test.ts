// LEDGER 5dq, 5dr: there is no study fee. A record written while there
// was one still reads, and its fee and credit do nothing.
import {
  MarketingOperatorSettings, MarketingSignupInvoice, MarketingSignupOrder,
} from "@payroll/contract";
import { marketingFixture } from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import * as signup from "../src";
import { signedUp, supplier, world } from "./kit";

describe("5dq 5dr: no study fee", () => {
  it("reads a stored setting that holds a fee, without the fee", () => {
    const rec = marketingFixture("operator-settings-record");
    const read = MarketingOperatorSettings.parse({
      ...(rec.settings as object), studyFee: "250.00" });
    expect("studyFee" in read).toBe(false);
  });

  it("opens no fee order for a new client, fee stored or not", async () => {
    const w = world();
    const rec = marketingFixture("operator-settings-record");
    await w.host.ports.store.create(supplier.issuer, "operator-settings",
      { ...rec, settings: { ...(rec.settings as object),
        studyFee: "250.00" } });
    const { client, order } = await signedUp(w);
    expect((await w.book.orders(client)).map((o) => o.id))
      .toEqual([order.id]);
    expect(order).not.toHaveProperty("creditFils");
  });

  it("reads an order and an invoice written with a credit", async () => {
    const w = world();
    const { order } = await signedUp(w);
    const old = MarketingSignupOrder.parse({ ...order, creditFils: 100,
      creditFrom: "a-study", creditedTo: "b" });
    expect(old).not.toHaveProperty("creditFils");
    expect(old).not.toHaveProperty("creditFrom");
    expect(old).not.toHaveProperty("creditedTo");
    const inv = MarketingSignupInvoice.parse({ number: "INV-1",
      client: order.client, order: order.id, issuedOn: "2026-12-07",
      customer: { name: "A" },
      supplier: { issuer: supplier.issuer, name: supplier.tradeName,
        address: supplier.address, placeholder: true }, lines: order.lines,
      netFils: order.netFils, grossFils: order.grossFils,
      creditFils: 100, creditFrom: "a-study", currency: "AED",
      title: "Invoice" });
    expect(inv).not.toHaveProperty("creditFils");
  });

  it("has no fee left to ask for", () => {
    expect(Object.keys(signup).filter((n) =>
      /studyFee|studyOrder|mayStudy|credit/i.test(n))).toEqual([]);
  });
});
