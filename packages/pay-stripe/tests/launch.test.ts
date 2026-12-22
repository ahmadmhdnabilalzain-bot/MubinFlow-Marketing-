// LEDGER 4sl: a service launches only when its rival gate is closed.
// Launching is taking real money, so a live Stripe key is refused while
// any launch service has an open rival row.
import { describe, expect, it, vi } from "vitest";
import { marketingMemoryHost } from "@payroll/marketing/marketing";
import { scriptedPay } from "@payroll/marketing-signup";
import { launchGate, readGaps } from "../../../tools/lib/rival-gaps.mjs";
import catalogue from "../../../org/service-chats.json";
import { choosePay, PURPOSE } from "../src";
import { launchBlockers } from "../src/launch-gate";

const checkout = { client: "demo-bakery", email: "a@example.test",
  period: "p1", idempotencyKey: "p1:100", amount: 100 as never,
  lines: [], successUrl: "https://example.test/ok",
  cancelUrl: "https://example.test/no" };
const held = { ref: "pi_1", amount: 100 as never, idempotencyKey: "c1" };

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
  // every service is blocked today, so the two are compared row by row
  it.each(["open", "building", "closed-with-proof", "exception",
    "after-launch"])("agrees with the rival gate on a %s row", (status) => {
    const data = readGaps("website") as { rows: { status: string }[] };
    const rows = data.rows.map((r, i) =>
      ({ ...r, status: i === 0 ? status : "exception" }));
    const theirs = launchGate("website", { ...data, rows }).open.length > 0;
    const ours = launchBlockers(["website"], { website: { rows } });
    expect(ours.length > 0).toBe(theirs);
  });
  it("counts a service with no gap file as blocked", () => {
    expect(launchBlockers(["no-such-service"])).toEqual(["no-such-service"]);
  });
  it("takes no money on a live key while a rival row is open", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(launchBlockers().length).toBeGreaterThan(0);
    for (const key of ["sk_live_abc", "rk_live_abc"]) {
      const { port } = await choose(key);
      const page = await port.create(checkout);
      expect(page.ok).toBe(false);
      expect((await port.hold!.createHold(checkout)).ok).toBe(false);
      expect((await port.hold!.capture(held)).ok).toBe(false);
    }
    expect(log).toHaveBeenCalledWith(expect.stringMatching(/rival gate/));
    log.mockRestore();
  });
  it("still opens, so invoices and call-backs keep working", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const { port, name } = await choose("sk_live_abc");
    expect(name).toBe("stripe");
    const r = await port.verify("{}", "t=1,v1=00", Date.now());
    expect(!r.ok && r.code).toBe("bad-signature");
    log.mockRestore();
  });
  it("lets a test key through", async () => {
    expect((await choose("sk_test_abc")).name).toBe("stripe");
  });
});
