// The provider's invoice for held money stays on the order, also after
// the hold is released and the work opens.
import { describe, expect, it } from "vitest";
import { finishPaid, handleCallback } from "../src";
import { ordered } from "./page-kit";

const INVOICE = { id: "in_1", url: "https://pay.example/in_1" };

describe("the invoice of held money", () => {
  it("is kept while held and after the release", async () => {
    const p = await ordered("website");
    const page = await p.page();
    p.w.brief.confirmed = false;
    const c = p.w.pay.call({ id: "evt-h", kind: "paid", session: page,
      client: p.client, period: p.id, amount: 250_000, currency: "AED",
      invoice: INVOICE });
    await handleCallback(p.deps, c.body, c.signature);
    expect((await p.read()).providerInvoice).toEqual(INVOICE);
    p.w.brief.confirmed = true;
    await finishPaid(p.deps, p.client, p.id);
    expect(await p.read()).toMatchObject({ state: "paid",
      providerInvoice: INVOICE });
  });
});
