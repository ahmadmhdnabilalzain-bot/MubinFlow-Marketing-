// In production only Stripe takes money; the test provider is closed.
import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "@payroll/marketing/marketing";
import { scriptedPay } from "@payroll/marketing-signup";
import { choosePay, livePayOnly, PURPOSE } from "../src";

const input = { client: "c", period: "p", email: "a@b.test",
  idempotencyKey: "k1", amount: 1050, successUrl: "https://x.test/a",
  cancelUrl: "https://x.test/b",
  lines: [{ description: "x", quantity: 1, unit: 1050 }] };
const prod = { NODE_ENV: "production" };

describe("the production payment rule", () => {
  const scripted = scriptedPay();
  const choice = { port: scripted.port, name: "scripted" as const };
  it("closes the scripted provider: no page, no call-back", async () => {
    const c = livePayOnly(choice, prod);
    expect(c.name).toBe("none");
    expect(await c.port.create(input))
      .toMatchObject({ ok: false, code: "not-connected" });
    const s = scripted.call({ id: "e", kind: "paid", session: "s",
      client: "c", period: "p", amount: 1050, currency: "AED" });
    expect(await c.port.verify(s.body, s.signature, 0))
      .toMatchObject({ ok: false, code: "not-connected" });
    expect(c.port.hold).toBeUndefined();
  });
  it("leaves Stripe, and leaves development, as they are", () => {
    const stripe = { port: scripted.port, name: "stripe" as const };
    expect(livePayOnly(stripe, prod)).toBe(stripe);
    expect(livePayOnly(choice, { NODE_ENV: "development" }))
      .toBe(choice);
  });
  it("treats secrets that cannot be read as no Stripe", async () => {
    const h = marketingMemoryHost();
    const broken = { secrets: { ...h.ports.secrets, open: async () => {
      throw new Error("vault down");
    } }, adapter: h.capabilities.adapter, holder: "demo-bakery",
    keyRef: "a", webhookRef: "b" };
    const c = await choosePay({ ...broken, purpose: PURPOSE } as never,
      scripted.port);
    expect(c.name).toBe("scripted");
  });
});
