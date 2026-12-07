import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "@payroll/marketing/marketing";
import { scriptedPay } from "@payroll/marketing-signup";
import { choosePay, PURPOSE, type Http, type HttpRequest } from "../src";

async function sealed(both: boolean) {
  const h = marketingMemoryHost();
  const { secrets } = h.ports;
  const k = await secrets.seal("demo-bakery", { purpose: PURPOSE,
    value: "sk_test_abc" });
  const w = both ? await secrets.seal("demo-bakery", { purpose: PURPOSE,
    value: "whsec_abc" }) : null;
  if (!k.ok || (both && !w?.ok)) throw new Error("seal");
  return { secrets, adapter: h.capabilities.adapter,
    holder: "demo-bakery", keyRef: k.ref,
    webhookRef: w && w.ok ? w.ref : undefined };
}
const input = { client: "c", period: "p", email: "a@b.test",
  idempotencyKey: "k1", amount: 1050, successUrl: "https://x.test/a",
  cancelUrl: "https://x.test/b",
  lines: [{ description: "x", quantity: 1, unit: 1050 }] };

describe("which provider", () => {
  const scripted = scriptedPay().port;
  it("is Stripe when both secrets are stored", async () => {
    const seen: HttpRequest[] = [];
    const http: Http = async (r) => { seen.push(r); return { status: 200,
      body: JSON.stringify({ id: "cs_1", url: "https://pay.test/c" }) }; };
    const c = await choosePay(await sealed(true), scripted, http);
    expect(c.name).toBe("stripe");
    expect((await c.port.create(input)).ok).toBe(true);
    expect(seen[0]!.headers.authorization).toBe("Bearer sk_test_abc");
  });
  it("is the scripted one with one secret, or none", async () => {
    expect((await choosePay(await sealed(false), scripted)).name)
      .toBe("scripted");
    const h = marketingMemoryHost();
    const none = { secrets: h.ports.secrets,
      adapter: h.capabilities.adapter, holder: "demo-bakery" };
    expect((await choosePay(none, scripted)).port).toBe(scripted);
  });
});
