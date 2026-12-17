// LEDGER 4nq: Stripe holds with manual capture; capture takes it,
// cancelling the PaymentIntent lets it go. Nothing here refunds.
import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { stripePay, type Http, type HttpRequest } from "../src";

const NOW = 1_800_000_000_000;
const SECRET = "whsec_test";
const input = { client: "c-1", period: "ugc-0001", email: "a@b.test",
  idempotencyKey: "hold-k1", amount: 30_000, successUrl: "https://x.test/ok",
  cancelUrl: "https://x.test/no", lines: [
    { description: "UGC clip", quantity: 1, unit: 30_000 }] };
const sign = (body: string, t = NOW / 1000) =>
  `t=${t},v1=${createHmac("sha256", SECRET).update(`${t}.${body}`)
    .digest("hex")}`;
const held = (type = "checkout.session.completed", hold = "1") =>
  JSON.stringify({ id: "evt_h1", type, data: { object: { id: "cs_h1",
    payment_status: "unpaid", payment_intent: "pi_3Hold12345",
    amount_total: 30_000, currency: "aed",
    metadata: { client: "c-1", order: "ugc-0001", request: "ugc-0001",
      hold } } } });
const ok = (b: object = {}) => ({ status: 200, body: JSON.stringify(b) });
const make = (http?: Http, key: string | null = "sk_test_x") =>
  stripePay({ key: async () => key, webhookSecret: async () => SECRET,
    ...(http ? { http } : {}) });
const hold = (p: ReturnType<typeof make>) => p.hold!;

describe("the hold page", () => {
  it("is a session that authorises only", async () => {
    const seen: HttpRequest[] = [];
    const p = make(async (r) => { seen.push(r);
      return ok({ id: "cs_h1", url: "https://pay.test/h" }); });
    expect(await hold(p).createHold(input)).toEqual({ ok: true,
      session: "cs_h1", url: "https://pay.test/h" });
    const f = new URLSearchParams(seen[0]!.body);
    expect(f.get("payment_intent_data[capture_method]")).toBe("manual");
    expect(f.get("metadata[hold]")).toBe("1");
    expect(seen[0]!.headers["idempotency-key"]).toBe("hold-k1");
    expect(seen[0]!.headers.authorization).toBe("Bearer sk_test_x");
  });
  it("says a hold lasts seven days, as Stripe's page does", () => {
    expect(hold(make()).windowDays).toBe(7);
  });
  it("is refused with no key, and nothing is sent", async () => {
    const seen: HttpRequest[] = [];
    const p = make(async (r) => { seen.push(r); return ok(); }, null);
    expect(await hold(p).createHold(input)).toMatchObject(
      { ok: false, code: "not-connected" });
    expect(seen).toEqual([]);
  });
});

describe("the hold call-back", () => {
  it("reads a signed held session, with the intent to capture", async () => {
    const body = held();
    expect(await hold(make()).verifyHold(body, sign(body), NOW))
      .toMatchObject({ ok: true, event: { kind: "held",
        request: "ugc-0001", ref: "pi_3Hold12345", amount: 30_000 } });
  });
  it("refuses an unsigned one", async () => {
    expect(await hold(make()).verifyHold(held(), "t=1,v1=00", NOW))
      .toMatchObject({ ok: false, code: "bad-signature" });
  });
  it("leaves a plain paid order to the plain port, and the reverse",
    async () => {
      const body = held("checkout.session.completed", "");
      expect(await hold(make()).verifyHold(body, sign(body), NOW))
        .toMatchObject({ ok: false, code: "not-for-us" });
      const h = held();
      expect(await make().verify(h, sign(h), NOW))
        .toMatchObject({ ok: false, code: "not-for-us" });
    });
});

describe("capture and release", () => {
  const ref = { ref: "pi_3Hold12345", amount: 30_000,
    idempotencyKey: "cap-1" };
  it("capture posts the amount to the intent's capture address",
    async () => {
      const seen: HttpRequest[] = [];
      const p = make(async (r) => { seen.push(r); return ok(); });
      expect(await hold(p).capture(ref)).toEqual({ ok: true });
      expect(seen[0]!.url).toBe(
        "https://api.stripe.com/v1/payment_intents/pi_3Hold12345/capture");
      expect(seen[0]!.body).toBe("amount_to_capture=30000");
      expect(seen[0]!.headers["idempotency-key"]).toBe("cap-1");
    });
  it("release cancels the intent: a hold let go, not a refund",
    async () => {
      const seen: HttpRequest[] = [];
      const p = make(async (r) => { seen.push(r); return ok(); });
      expect(await hold(p).release({ ...ref, idempotencyKey: "rel-1" }))
        .toEqual({ ok: true });
      expect(seen[0]!.url).toBe(
        "https://api.stripe.com/v1/payment_intents/pi_3Hold12345/cancel");
      expect(seen.map((s) => s.url).join()).not.toMatch(/refund/);
    });
  it("passes a provider's refusal on, and refuses a bad reference",
    async () => {
      const no = make(async () => ({ status: 400, body: JSON.stringify(
        { error: { message: "not capturable" } }) }));
      expect(await hold(no).capture(ref)).toMatchObject(
        { ok: false, code: "provider-refused", message: "not capturable" });
      const seen: HttpRequest[] = [];
      const p = make(async (r) => { seen.push(r); return ok(); });
      expect(await hold(p).capture({ ...ref, ref: "../refunds" }))
        .toMatchObject({ ok: false, code: "bad-input" });
      expect(seen).toEqual([]);
    });
  it("times out as a timeout", async () => {
    const p = make(async () => { throw new Error("net"); });
    expect(await hold(p).release(ref)).toMatchObject(
      { ok: false, code: "timeout" });
  });
});
