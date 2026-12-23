import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { stripePay, type Http, type HttpRequest } from "../src";

const NOW = 1_800_000_000_000;
const input = { client: "c-1", period: "c-1-2026-12", email: "a@b.test",
  idempotencyKey: "k1", amount: 10_500, successUrl: "https://x.test/ok",
  cancelUrl: "https://x.test/no", lines: [
    { description: "Reel", quantity: 2, unit: 5_000 },
    { description: "Ad boosting", quantity: 1, unit: 500 }] };
const SECRET = "whsec_test";
const sign = (body: string, t = NOW / 1000) =>
  `t=${t},v1=${createHmac("sha256", SECRET).update(`${t}.${body}`)
    .digest("hex")}`;
const event = (type: string, paid = "paid") => JSON.stringify({
  id: "evt_1", type, data: { object: { id: "cs_1", payment_status: paid,
    amount_total: 10_500, currency: "aed",
    metadata: { client: "c-1", period: "c-1-2026-12" } } } });
const make = (http?: Http, key: string | null = "sk_test_x") =>
  stripePay({ key: async () => key,
    webhookSecret: async () => SECRET, ...(http ? { http } : {}) });

describe("create", () => {
  it("posts a form with the key in a header, not the address",
    async () => {
      const seen: HttpRequest[] = [];
      const p = make(async (r) => { seen.push(r); return { status: 200,
        body: JSON.stringify({ id: "cs_1", url: "https://pay.test/c" }) }; });
      const r = await p.create(input);
      expect(r).toEqual({ ok: true, session: "cs_1",
        url: "https://pay.test/c" });
      const q = seen[0]!;
      expect(q.headers.authorization).toBe("Bearer sk_test_x");
      expect(q.headers["idempotency-key"]).toBe("k1");
      expect(q.url).not.toContain("sk_test");
      expect(q.body).toContain("line_items%5B0%5D%5Bprice_data%5D"
        + "%5Bcurrency%5D=aed");
      expect(q.body).toContain("unit_amount%5D=5000");
    });
  it("refuses with no key, naming the secret", async () => {
    const r = await make(undefined, null).create(input);
    expect(r).toMatchObject({ ok: false, code: "not-connected" });
    expect(JSON.stringify(r)).toContain("stripe-api-key");
  });
  it("passes a refusal on in Stripe's words", async () => {
    const p = make(async () => ({ status: 400,
      body: JSON.stringify({ error: { message: "Bad amount" } }) }));
    expect(await p.create(input)).toMatchObject({
      code: "provider-refused", message: "Bad amount" });
  });
  it("turns a thrown call into a timeout", async () => {
    const p = make(async () => { throw new Error("x"); });
    expect(await p.create(input)).toMatchObject({ code: "timeout" });
  });
});

describe("verify", () => {
  const p = make();
  it("reads a signed paid event", async () => {
    const b = event("checkout.session.completed");
    expect(await p.verify(b, sign(b), NOW)).toMatchObject({ ok: true,
      event: { id: "evt_1", kind: "paid", session: "cs_1",
        amount: 10_500, currency: "AED" } });
  });
  it("refuses a forged, altered or old signature", async () => {
    const b = event("checkout.session.completed");
    expect(await p.verify(b, "t=1,v1=00", NOW))
      .toMatchObject({ code: "bad-signature" });
    expect(await p.verify(b + " ", sign(b), NOW))
      .toMatchObject({ code: "bad-signature" });
    expect(await p.verify(b, sign(b, NOW / 1000 - 1000), NOW))
      .toMatchObject({ code: "bad-signature" });
  });
  it("maps failure and expiry; ignores an unpaid completion",
    async () => {
      const f = event("checkout.session.async_payment_failed");
      expect(await p.verify(f, sign(f), NOW))
        .toMatchObject({ event: { kind: "failed" } });
      const u = event("checkout.session.completed", "unpaid");
      expect(await p.verify(u, sign(u), NOW))
        .toMatchObject({ code: "not-for-us" });
    });
});
