import { describe, expect, it } from "vitest";
import { cartIdOf, majorOf, orderRefOf } from "../src";
import { AUTH, input, ok, rig, STORE } from "./kit";

describe("create", () => {
  it("posts JSON in test mode, key in the body and not the address",
    async () => {
      const { pay, seen } = rig();
      const r = await pay.create(input);
      expect(r).toEqual({ ok: true, session: cartIdOf(input),
        url: "https://secure.telr.com/gateway/process.html?o=REF123456789" });
      const q = seen[0]!, b = JSON.parse(q.body);
      expect(q.url).toBe("https://secure.telr.com/gateway/order.json");
      expect(q.url).not.toContain(AUTH);
      expect(b).toMatchObject({ method: "create", store: Number(STORE),
        authkey: AUTH, order: { test: "1", amount: "105.00",
          currency: "AED" }, return: { authorised: input.successUrl,
          declined: input.cancelUrl, cancelled: input.cancelUrl } });
      expect(b.order.cartid.length).toBeLessThanOrEqual(63);
      expect(b.order.description.length).toBeLessThanOrEqual(63);
    });
  it("goes live only when told so, and sends the call-back address",
    async () => {
      const { pay, seen } = rig(undefined, { mode: "live",
        webhookUrl: "https://hooks.test/telr" });
      await pay.create(input);
      const b = JSON.parse(seen[0]!.body);
      expect(b.order.test).toBe("0");
      expect(b.webhooks).toEqual([{ url: "https://hooks.test/telr" }]);
    });
  it("makes one page per key", async () => {
    const { pay, seen } = rig();
    await pay.create(input);
    const again = await pay.create(input);
    expect(again).toMatchObject({ ok: true, session: cartIdOf(input) });
    expect(seen).toHaveLength(1);
  });
  it("refuses with a missing secret, naming it", async () => {
    const { pay, seen } = rig(undefined, { authKey: async () => null });
    const r = await pay.create(input);
    expect(r).toMatchObject({ ok: false, code: "not-connected" });
    expect(JSON.stringify(r)).toContain("telr-auth-key");
    expect(seen).toHaveLength(0);
    const s = rig(undefined, { store: async () => null });
    expect(JSON.stringify(await s.pay.create(input)))
      .toContain("telr-store-id");
  });
  it.each([
    ["a bad store id", {}, { store: async () => "abc" }],
    ["a dotted client", { client: "a.b" }, {}],
    ["an empty key", { idempotencyKey: "" }, {}],
    ["no sum", { amount: 0, lines: [] }, {}],
    ["lines that do not add up", { amount: 10_000 }, {}],
    ["a plain-http return", { successUrl: "http://x.test/ok" }, {}],
    ["a plain-http call-back", {}, { webhookUrl: "http://h.test/x" }],
  ])("sends nothing for %s", async (_n, over, extra) => {
    const { pay, seen } = rig(undefined, extra);
    const r = await pay.create({ ...input, ...over });
    expect(r).toMatchObject({ ok: false, code: "bad-input" });
    expect(seen).toHaveLength(0);
  });
  it("passes Telr's refusal on in its words, without the key",
    async () => {
      const { pay } = rig(async () => ({ status: 200, body: JSON.stringify({
        method: "create", error: { message: `E56:Duplicate ${AUTH}`,
          note: "Cart ID must be unique" } }) }));
      const r = await pay.create(input);
      expect(r).toMatchObject({ code: "provider-refused" });
      expect(JSON.stringify(r)).toContain("Cart ID must be unique");
      expect(JSON.stringify(r)).not.toContain(AUTH);
    });
  it("turns a thrown call into a timeout and a stray address into a refusal",
    async () => {
      const t = rig(async () => { throw new Error("x"); });
      expect(await t.pay.create(input)).toMatchObject({ code: "timeout" });
      const s = rig(async () => ({ status: 200, body: JSON.stringify({
        order: { ref: "R", url: "https://evil.test/p?o=R" } }) }));
      expect(await s.pay.create(input))
        .toMatchObject({ code: "provider-refused" });
    });
  it("writes money in major units and finds the reference", () => {
    expect(majorOf(5)).toBe("0.05");
    expect(majorOf(10_500)).toBe("105.00");
    expect(orderRefOf(ok().body && JSON.parse(ok().body).order.url))
      .toBe("REF123456789");
  });
});
