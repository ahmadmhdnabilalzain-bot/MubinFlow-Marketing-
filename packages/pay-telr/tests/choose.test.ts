import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "@payroll/marketing/marketing";
import { scriptedPay } from "@payroll/marketing-signup";
import { chooseTelr, PURPOSE } from "../src";
import { AUTH, input, ok, SECRET, STORE } from "./kit";

async function sealed(n: number) {
  const h = marketingMemoryHost();
  const { secrets } = h.ports;
  const refs: string[] = [];
  for (const value of [STORE, AUTH, SECRET].slice(0, n)) {
    const s = await secrets.seal("demo-bakery", { purpose: PURPOSE, value });
    if (!s.ok) throw new Error("seal");
    refs.push(s.ref);
  }
  return { secrets, adapter: h.capabilities.adapter, holder: "demo-bakery",
    storeRef: refs[0], authRef: refs[1], webhookRef: refs[2] };
}

describe("which provider", () => {
  const scripted = scriptedPay().port;
  it("is Telr when all three secrets are stored", async () => {
    const seen: string[] = [];
    const c = await chooseTelr(await sealed(3), scripted, async (r) => {
      seen.push(r.body); return ok(); });
    expect(c.name).toBe("telr");
    expect((await c.port.create(input)).ok).toBe(true);
    expect(seen[0]).toContain(AUTH);
  });
  it("is the scripted one with fewer, or none", async () => {
    expect((await chooseTelr(await sealed(2), scripted)).name)
      .toBe("scripted");
    const h = marketingMemoryHost();
    const none = { secrets: h.ports.secrets,
      adapter: h.capabilities.adapter, holder: "demo-bakery" };
    expect((await chooseTelr(none, scripted)).port).toBe(scripted);
  });
});
