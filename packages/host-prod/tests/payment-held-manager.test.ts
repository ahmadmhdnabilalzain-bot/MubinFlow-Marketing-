// The held payment's matter really starts the Account Manager: the
// runner's own team-decide step asks that seat about it, once.
import { describe, expect, it } from "vitest";
import { paymentsStep } from "../src/runner-payments";
import { runnerSteps } from "../src/runner-steps";
import { signupOf } from "../src/signup";
import { CLIENT, FULL, freshDb, host } from "./kit";

const ORDER = `${CLIENT}-study-order`;
const paid = { id: "cs_1", payment_status: "paid", amount_total: 5000,
  currency: "aed", metadata: { client: CLIENT, order: ORDER } };

async function held(services: object, kind = "payment-held") {
  const h = await host(await freshDb(), { http: { stripe: async () => ({
    status: 200, body: JSON.stringify({ data: [paid],
      has_more: false }) }) } } as never, { secrets: { ...FULL.secrets,
    "stripe-hook": "HOOK" }, vendors: { stripe: { on: true,
    keySecret: "stripe-key", webhookSecret: "stripe-hook" } } });
  await h.ports.store.create(CLIENT, "signup-account", { client: CLIENT,
    business: "Demo Bakery", email: "o@demo.example",
    mobile: "+971500000000", createdAt: h.time.iso() });
  const w = await signupOf(h);
  await w.book.saveOrder({ id: ORDER, client: CLIENT, tier: "standard",
    lines: [{ kind: "service", description: "Work",
      quantity: 1, unitFils: 5000, netFils: 5000 }], netFils: 5000,
    grossFils: 5000, creditFils: 0, state: "awaiting-payment",
    session: "cs_1", notices: [], createdAt: h.time.iso(),
    period: { start: "2026-12-08", end: "2026-12-08", days: 1 } });
  await w.book.amend(CLIENT, ORDER, services);
  await paymentsStep(h).run();
  const asked: { seat: string; task: string }[] = [];
  const seat = async () => async (a: { seat: string; task: string }) => {
    asked.push(a);
    return { text: '{"act":"hold","words":"Waiting for the answers."}' };
  };
  const step = runnerSteps(h, { teamSeat: seat as never })
    .find((s) => s.id === "team-decide")!;
  await step.run();
  await step.run();
  return asked.filter((a) => a.task.includes(kind));
}

describe("a held payment", () => {
  it("is put to the Account Manager, once", async () => {
    const asked = await held({ service: "website" });
    expect(asked.map((a) => a.seat)).toEqual(["account-manager"]);
    expect(asked[0]!.task).toContain("We have your payment");
  });
  it("says so when the order names no service", async () => {
    const asked = await held({});
    expect(asked.map((a) => a.seat)).toEqual(["account-manager"]);
    expect(asked[0]!.task).toContain("names no service");
  });
  it("a second payment is put to them too, with both sums", async () => {
    const asked = await held({ service: "website", state: "paid",
      session: "cs_0", grossFils: 7000, netFils: 7000, lines: [{
      kind: "service", description: "Work", quantity: 1, unitFils: 7000,
      netFils: 7000 }] }, "payment-twice");
    expect(asked.map((a) => a.seat)).toEqual(["account-manager"]);
    expect(asked[0]!.task).toContain("AED 70.00");
    expect(asked[0]!.task).toContain("AED 50.00");
  });
});
