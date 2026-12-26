// The app's own payment call-back, over a real sign-up: an answer that
// went missing while the page was open holds the money.
import { marketingMemoryHost } from "@payroll/marketing/marketing";
import { describe, expect, it, vi } from "vitest";
import { signedUp } from "../../../packages/signup/tests/kit";
import { giveList } from "../../../packages/signup/tests/list-kit";
import { world } from "../src/server/signup-world";

describe("the app's call-back, with something owed", () => {
  it("holds the money and opens nothing", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime("2026-12-07T09:00:00.000Z");
    vi.stubEnv("MARKETING_SIGNUP", "scripted");
    vi.stubEnv("MARKETING_PRICES_FILE", new URL(
      "./fixtures/held-prices.json", import.meta.url).pathname);
    const host = marketingMemoryHost({ start: "2026-12-07T09:00:00.000Z" });
    const w = await world({ ports: host.ports,
      capabilities: host.capabilities } as never);
    const { client, order } = await signedUp(
      { ...w, host } as never, "website");
    await giveList(host.ports.store, client, order.id, "website");
    const paid = await w.flow.pay(client, order.id,
      { success: "/ok", cancel: "/no" });
    expect(paid).toMatchObject({ ok: true });
    await giveList(host.ports.store, client, order.id, "website",
      ["tradeName"]);
    const session = (await w.book.order(client, order.id))!.session!;
    const [page] = [...w.pending.values()];
    const c = w.callPending({ id: "evt-1", kind: "paid", session, client,
      period: order.id, amount: page!.amount, currency: "AED" });
    expect(await w.callback(c.body, c.signature))
      .toEqual({ ok: true, applied: true });
    const o = (await w.book.order(client, order.id))!;
    expect(o.state).toBe("awaiting-payment");
    expect(o.held?.why).toContain("We have your payment");
  });
});
