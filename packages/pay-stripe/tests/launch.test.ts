// LEDGER 4sl: a service launches only when its rival gate is closed.
// Launching is taking real money, so a live Stripe key is refused while
// any launch service has an open rival row.
import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "@payroll/marketing/marketing";
import { scriptedPay } from "@payroll/marketing-signup";
import { launchGate, readGaps } from "../../../tools/lib/rival-gaps.mjs";
import catalogue from "../../../org/service-chats.json";
import { choosePay, PURPOSE } from "../src";
import { launchBlockers } from "../src/launch-gate";

const launching = catalogue.services.filter((s) => s.launch).map((s) => s.id);

async function choose(key: string) {
  const h = marketingMemoryHost();
  const { secrets } = h.ports;
  const k = await secrets.seal("demo-bakery",
    { purpose: PURPOSE, value: key });
  const w = await secrets.seal("demo-bakery",
    { purpose: PURPOSE, value: "whsec_abc" });
  if (!k.ok || !w.ok) throw new Error("seal");
  return choosePay({ secrets, adapter: h.capabilities.adapter,
    holder: "demo-bakery", keyRef: k.ref, webhookRef: w.ref },
  scriptedPay().port);
}

describe("launch needs a closed rival gate", () => {
  it("blocks exactly the services the rival gate refuses", () => {
    const refused = launching.filter((s) => !launchGate(s, readGaps(s)).ok);
    expect(launchBlockers()).toEqual(refused);
  });
  it("counts a service with no gap file as blocked", () => {
    expect(launchBlockers(["no-such-service"])).toEqual(["no-such-service"]);
  });
  it("refuses a live key while a rival row is open", async () => {
    expect(launchBlockers().length).toBeGreaterThan(0);
    await expect(choose("sk_live_abc")).rejects.toThrow(/rival gate/);
    await expect(choose("rk_live_abc")).rejects.toThrow(/rival gate/);
  });
  it("lets a test key through", async () => {
    expect((await choose("sk_test_abc")).name).toBe("stripe");
  });
});
