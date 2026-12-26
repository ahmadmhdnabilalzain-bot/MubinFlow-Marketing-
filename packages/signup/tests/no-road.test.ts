// Every page made for something else is closed with the change; money
// that lands on one for another service all the same is held, and a
// page saved with no key is never started on a new service.
import { describe, expect, it } from "vitest";
import { finishPaid } from "../src";
import { ordered } from "./page-kit";

const open = (t: Awaited<ReturnType<typeof ordered>>) =>
  [...t.w.pay.pending.keys()];

/** Two pages: one at the old price, one at the new. */
async function twoPages() {
  const t = await ordered();
  const old = await t.page();
  t.prices["website"] = 300_000;
  const fresh = await t.page();
  return { t, old, fresh };
}

describe("an older page is closed by every change", () => {
  it("another service closes both", async () => {
    const { t, old, fresh } = await twoPages();
    expect((await t.choose("logo-identity")).ok).toBe(true);
    expect(open(t)).toEqual([]);
    await t.paid(old, 250_000);
    await t.paid(fresh, 300_000);
    await finishPaid(t.deps, t.client, t.id);
    const o = await t.read();
    expect([o.held?.session, o.state, t.started.length])
      .toEqual([old, "awaiting-payment", 0]);
    expect(o.differs?.map((x) => x.session)).toEqual([fresh]);
  });
  it("a changed answer closes both", async () => {
    const { t } = await twoPages();
    expect((await t.w.flow.closePage(t.client, "website")).ok).toBe(true);
    expect(open(t)).toEqual([]);
  });
  it("a payment that failed leaves no page behind a change", async () => {
    const t = await ordered();
    const session = await t.page();
    await t.w.book.amend(t.client, t.id, { state: "payment-failed" });
    await t.choose("logo-identity");
    expect((await t.read()).closedPages).toContain(session);
  });
  it("an older page never starts the work, even once all is in",
    async () => {
      const { t, old } = await twoPages();
      t.w.brief.confirmed = false;
      await t.paid(old, 250_000);
      t.w.brief.confirmed = true;
      await finishPaid(t.deps, t.client, t.id);
      const o = await t.read();
      expect([o.state, o.grossFils, o.held?.amountFils, t.started.length])
        .toEqual(["awaiting-payment", 300_000, 250_000, 0]);
    });
});

describe("a page saved with no record of what it was made for", () => {
  async function unkeyed() {
    const t = await ordered();
    await t.w.book.saveOrder({ ...await t.read(), session: "page-1" });
    return t;
  }
  it("is held, never started on the service the order has since",
    async () => {
      const t = await unkeyed();
      await t.w.book.amend(t.client, t.id, { service: "logo-identity" });
      await t.paid("page-1", 250_000);
      await finishPaid(t.deps, t.client, t.id);
      expect((await t.read()).held).toMatchObject({ missing: false });
      expect(t.started).toEqual([]);
    });
  it("starts nothing after the client chose another service", async () => {
    const t = await unkeyed();
    await t.choose("logo-identity");
    await t.paid("page-1", 250_000);
    await finishPaid(t.deps, t.client, t.id);
    expect(t.started).toEqual([]);
  });
  it("is never dropped by a late write", async () => {
    const t = await ordered();
    const before = await t.read();
    await t.page();
    await expect(t.w.book.saveOrder(before)).rejects.toThrow();
  });
});
