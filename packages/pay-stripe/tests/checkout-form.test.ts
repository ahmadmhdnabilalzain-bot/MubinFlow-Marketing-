import { describe, expect, it } from "vitest";
import { createHmac } from "node:crypto";
import { eventOf, SELLER, sessionForm, stripePay } from "../src";

const input = { client: "c-1", period: "c-1-2026-12-website",
  email: "a@b.test", idempotencyKey: "k1", amount: 150_000,
  successUrl: "https://x.test/ok", cancelUrl: "https://x.test/no",
  lines: [{ description: "Website", quantity: 1, unit: 150_000 }] };
const form = () => new URLSearchParams(sessionForm(input));
const INV = "invoice_creation[invoice_data]";

describe("the session form", () => {
  it("asks Stripe for an invoice naming the seller, no tax line", () => {
    const f = form();
    expect(f.get("invoice_creation[enabled]")).toBe("true");
    expect(f.get(`${INV}[custom_fields][0][value]`))
      .toBe("quotesdone technologies");
    expect(f.get(`${INV}[custom_fields][1][value]`))
      .toBe("Dubai DET licence 1633275");
    expect(f.get(`${INV}[footer]`)).toBe("quotesdone technologies, "
      + "Dubai DET licence 1633275. Product: MubinFlow.");
    expect([...f.keys()].some((k) => /tax/i.test(k))).toBe(false);
    expect(SELLER.licence).toBe("1633275");
  });
  it("starts every line name with MubinFlow - ", () => {
    expect(form().get(
      "line_items[0][price_data][product_data][name]"))
      .toBe("MubinFlow - Website");
  });
  it("turns adaptive pricing off", () => {
    expect(form().get("adaptive_pricing[enabled]")).toBe("false");
  });
  it("sets the statement suffix", () => {
    expect(form().get(
      "payment_intent_data[statement_descriptor_suffix]"))
      .toBe("MUBINFLOW");
  });
  it("carries the order id three ways", () => {
    const f = form();
    expect(f.get("client_reference_id")).toBe(input.period);
    expect(f.get("metadata[order]")).toBe(input.period);
    expect(f.get("metadata[period]")).toBe(input.period);
  });
});

const ev = (meta: Record<string, string>, invoice?: string) =>
  JSON.stringify({ id: "evt_1", type: "checkout.session.completed",
    data: { object: { id: "cs_1", payment_status: "paid",
      amount_total: 150_000, currency: "aed", metadata: meta,
      ...(invoice ? { invoice } : {}) } } });

describe("eventOf", () => {
  it("prefers order over period", () => {
    expect(eventOf(ev({ client: "c", order: "o-1", period: "p-1" })))
      .toMatchObject({ ok: true, event: { period: "o-1" } });
  });
  it("still reads an event with only period", () => {
    expect(eventOf(ev({ client: "c", period: "p-1" })))
      .toMatchObject({ ok: true, event: { period: "p-1" } });
  });
  it("carries the invoice id of a paid session", () => {
    expect(eventOf(ev({ client: "c", order: "o" }, "in_1")))
      .toMatchObject({ event: { invoice: { id: "in_1" } } });
  });
});

describe("verify keeps the hosted invoice address", () => {
  const SECRET = "whsec_t", NOW = 1_800_000_000_000;
  const body = ev({ client: "c", order: "o" }, "in_1");
  const sig = `t=${NOW / 1000},v1=${createHmac("sha256", SECRET)
    .update(`${NOW / 1000}.${body}`).digest("hex")}`;
  const make = (answer: { status: number; body: string } | Error) =>
    stripePay({ key: async () => "sk_test_x",
      webhookSecret: async () => SECRET,
      http: async (r) => {
        expect(r.url).toContain("/v1/invoices/in_1");
        if (answer instanceof Error) throw answer;
        return answer;
      } });
  it("reads hosted_invoice_url", async () => {
    const p = make({ status: 200, body: JSON.stringify({
      hosted_invoice_url: "https://invoice.stripe.com/i/x" }) });
    expect(await p.verify(body, sig, NOW)).toMatchObject({ event: {
      invoice: { id: "in_1", url: "https://invoice.stripe.com/i/x" } } });
  });
  it("keeps the id alone when Stripe gives no address", async () => {
    for (const a of [new Error("down"), { status: 404, body: "{}" }]) {
      const r = await make(a).verify(body, sig, NOW);
      expect(r).toMatchObject({ ok: true, event: {
        invoice: { id: "in_1" } } });
      expect(JSON.stringify(r)).not.toContain("url");
    }
  });
});
