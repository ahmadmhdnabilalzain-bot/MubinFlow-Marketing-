// A tier order that names no service: nothing to sell, nothing to start.
import { describe, expect, it } from "vitest";
import { finishPaid } from "../src";
import { ordered, URLS } from "./page-kit";

/** A tier order with no services, and money that lands on a page it had
 * while it still named one. */
async function landed() {
  const t = await ordered();
  const session = await t.page();
  await t.w.book.saveOrder({ ...await t.read(), service: undefined,
    orderedServices: undefined, pages: {}, session });
  return { t, session };
}

describe("a tier order with no services", () => {
  it("gets no payment page", async () => {
    const t = await ordered();
    await t.w.book.saveOrder({ ...await t.read(), service: undefined,
      orderedServices: undefined });
    expect(await t.w.flow.pay(t.client, t.id, URLS))
      .toMatchObject({ ok: false });
    expect(t.w.pay.pending.size).toBe(0);
  });
  it("keeps money that still lands, says the team will write and never "
    + "starts by itself", async () => {
    const { t, session } = await landed();
    await t.paid(session, 250_000);
    await finishPaid(t.deps, t.client, t.id);
    const o = await t.read();
    expect(o.held).toMatchObject({ amountFils: 250_000, missing: false });
    expect(o.held!.why).toMatch(/names no service.*team will write/);
    expect(o.held!.why).not.toMatch(/by itself/);
    expect([t.started.length, t.told.length]).toEqual([0, 1]);
  });
});
