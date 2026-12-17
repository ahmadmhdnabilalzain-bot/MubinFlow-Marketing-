// LEDGER 4nq: the scripted provider that can hold, and the rule that a
// deadline must end before the hold does.
import { describe, expect, it } from "vitest";
import {
  marketingHoldFits, marketingNoHold, scriptedHold, scriptedPay,
} from "../src";

const page = { client: "c-1", email: "a@b.test", period: "ugc-0001",
  idempotencyKey: "hold-key-1", amount: 30_000, successUrl: "https://x/ok",
  cancelUrl: "https://x/no", lines: [{ description: "UGC clip",
    quantity: 1, unit: 30_000 }] };
const held = (ref = "h1") => JSON.stringify({ id: "e1", kind: "held",
  session: "s", client: "c-1", request: "ugc-0001", amount: 30_000,
  currency: "AED", ref });

describe("the scripted hold", () => {
  it("makes one page for one key, and holds on the call-back",
    async () => {
      const { port } = scriptedHold();
      const a = await port.createHold(page), b = await port.createHold(page);
      expect(a).toEqual(b);
      expect(await port.verifyHold(held(), "", 0)).toMatchObject(
        { ok: true, event: { kind: "held", ref: "h1" } });
    });
  it("captures once, and cannot then let the hold go", async () => {
    const { port } = scriptedHold();
    await port.verifyHold(held(), "", 0);
    const i = { ref: "h1", amount: 30_000, idempotencyKey: "k" };
    expect(await port.capture(i)).toEqual({ ok: true });
    expect(await port.capture(i)).toEqual({ ok: true });
    expect(await port.release(i)).toMatchObject({ ok: false,
      code: "not-held" });
  });
  it("lets a hold go, and then cannot capture it", async () => {
    const { port } = scriptedHold();
    await port.verifyHold(held(), "", 0);
    const i = { ref: "h1", amount: 30_000, idempotencyKey: "k" };
    expect(await port.release(i)).toEqual({ ok: true });
    expect(await port.capture(i)).toMatchObject({ ok: false });
  });
  it("cannot capture more than was held, or what was never held",
    async () => {
      const { port } = scriptedHold();
      await port.verifyHold(held(), "", 0);
      expect(await port.capture({ ref: "h1", amount: 30_001,
        idempotencyKey: "k" })).toMatchObject({ ok: false });
      expect(await port.capture({ ref: "zz", amount: 1,
        idempotencyKey: "k" })).toMatchObject({ ok: false });
    });
});

describe("a provider that cannot hold", () => {
  it("has no hold on its port, and says so plainly", () => {
    expect(scriptedPay().port.hold).toBeUndefined();
    expect(marketingNoHold("Acme Pay")).toMatchObject({ ok: false,
      code: "not-held" });
  });
  it("a deadline must end a day before the hold does", () => {
    expect(marketingHoldFits(6, 7)).toBe(true);
    expect(marketingHoldFits(7, 7)).toBe(false);
    expect(marketingHoldFits(0, 7)).toBe(false);
    expect(marketingHoldFits(2.5, 7)).toBe(false);
  });
});
