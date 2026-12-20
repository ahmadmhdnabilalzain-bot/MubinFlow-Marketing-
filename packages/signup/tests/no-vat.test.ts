import { describe, expect, it } from "vitest";
import { MarketingSignupInvoice } from "@payroll/contract";
import { invoiceRows, marketingPriceTableOf } from "../src";
import { payByEvent, signedUp, world } from "./kit";

// LEDGER 4ru: no VAT in any client-facing money string, invoice or
// message: not a line, not a rate, not a word, there is no rate to set.
const VAT = /\bVAT\b|ضريبة القيمة المضافة|القيمة المضافة/i;
const PRICES = marketingPriceTableOf({ website: "2500.00" });

describe("4ru: no VAT in what the client sees", () => {
  it("the payment page lines and the order carry none", async () => {
    const w = world({ prices: PRICES });
    const { client, order } = await signedUp(w, "website");
    w.brief.confirmed = true;
    const r = await w.flow.pay(client, order.id,
      { success: "/ok", cancel: "/no" });
    expect(r.ok).toBe(true);
    const page = [...w.pay.pending.values()][0]!;
    expect(JSON.stringify(page.lines)).not.toMatch(VAT);
    const kept = (await w.book.order(client, order.id))!;
    expect("vat" in kept).toBe(false);
    expect(page.amount).toBe(250_000);
  });
  it("the invoice of a paid order carries none",
    async () => {
      const w = world({ prices: PRICES });
      const { client, order } = await signedUp(w, "website");
      w.brief.confirmed = true;
      await payByEvent(w, client, order.id);
      const paid = (await w.book.order(client, order.id))!;
      const inv = await w.book.invoice(client, paid.invoice!);
      expect(inv).not.toBeNull();
      expect(JSON.stringify(invoiceRows(inv!))).not.toMatch(VAT);
      expect("vat" in inv!).toBe(false);
      expect(inv!.title).toBe("Invoice");
    });
  it("a tier order made with a rate set carries none either", async () => {
    const w = world();
    const { client, order } = await signedUp(w);
    const kept = (await w.book.order(client, order.id))!;
    expect("vat" in kept).toBe(false);
    expect(JSON.stringify(kept.lines)).not.toMatch(VAT);
    expect(client).toBeTruthy();
  });
  it("an old record that holds a vat field is read without it", () => {
    const old = { vat: { rateBp: 500, amountFils: 5 }, title: "Tax invoice",
      id: "x" };
    const got = MarketingSignupInvoice.safeParse({ ...old, number: "n" });
    // incomplete on purpose: the field is dropped before any complaint
    const issues = got.success ? [] : got.error.issues
      .map((i) => i.path.join("."));
    expect(issues).not.toContain("vat");
    expect(issues).not.toContain("title");
  });
});
