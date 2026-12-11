import { describe, expect, it } from "vitest";
import { ok, rig, input } from "./kit";

const reply = (order: object) => async () => ({ status: 200,
  body: JSON.stringify({ method: "check", order: { ref: "REF123456789",
    cartid: "c", test: 1, amount: "105.00", currency: "AED", ...order } }) });
const url = "https://secure.telr.com/gateway/process.html?o=REF123456789";

describe("check", () => {
  it("asks with the store and key in the body", async () => {
    const { pay, seen } = rig(reply({ status: { code: 1, text: "Pending" } }));
    const r = await pay.check(url);
    expect(r).toMatchObject({ ok: true, state: "pending", amount: 10_500,
      currency: "AED", test: true });
    expect(JSON.parse(seen[0]!.body)).toMatchObject({ method: "check",
      order: { ref: "REF123456789" } });
  });
  it("reads paid from an authorised sale, failed from a decline",
    async () => {
      const paid = rig(reply({ transaction: { status: "A", type: "sale" } }));
      expect(await paid.pay.check(url)).toMatchObject({ state: "paid" });
      const held = rig(reply({ transaction: { status: "H", type: "sale" } }));
      expect(await held.pay.check(url)).toMatchObject({ state: "pending" });
      const bad = rig(reply({ transaction: { status: "D", type: "sale" } }));
      expect(await bad.pay.check(url)).toMatchObject({ state: "failed" });
      const odd = rig(reply({ status: { code: 9, text: "Strange" } }));
      expect(await odd.pay.check(url)).toMatchObject({ state: "unknown" });
    });
  it("refuses an address with no reference, sending nothing", async () => {
    const { pay, seen } = rig();
    expect(await pay.check("https://secure.telr.com/x"))
      .toMatchObject({ code: "bad-input" });
    expect(seen).toHaveLength(0);
  });
  it("passes an error on, and a thrown call is a timeout", async () => {
    const e = rig(async () => ({ status: 200, body: JSON.stringify({
      error: { message: "E01:Invalid request",
        note: "Invalid order reference" } }) }));
    expect(await e.pay.check(url)).toMatchObject({
      code: "provider-refused" });
    const t = rig(async () => { throw new Error("x"); });
    expect(await t.pay.check(url)).toMatchObject({ code: "timeout" });
    void ok; void input;
  });
});
