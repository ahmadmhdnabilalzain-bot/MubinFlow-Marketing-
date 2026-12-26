// Attacks on the payment page: a second tab, a telling that fails, a
// package changed after payment, older pages and unknown services.
import { describe, expect, it } from "vitest";
import { finishPaid } from "../src";
import { A, B, PRICES, setup, URLS, withPage } from "./page-kit";

describe("an independent reader's three attacks", () => {
  it("a page made for A never pays for B", async () => {
    const d = await setup(); const id = await d.chosen(A);
    await d.give(id, A); await d.give(id, B);
    const real = d.deps.pay.create; let once = true;
    d.deps.pay.create = async (i) => { const r = await real(i);
      if (once) { once = false; PRICES[B] = 500_000; await d.chosen(B); }
      return r; };
    const r = await d.flow.pay(d.client, id, URLS);
    const o = await d.order(id); PRICES[B] = 100_000;
    if (r.ok && o.session) await d.paid(id, o.session);
    expect([d.started, o.grossFils]).toEqual([[], 500_000]);
  });
  it("a telling that fails is tried again", async () => {
    const { d, id, session } = await withPage();
    const real = d.deps.owed; let fail = true;
    d.deps.owed = async (o, why) => {
      if (fail) { fail = false; throw new Error("down"); }
      await real(o, why); };
    await d.w.book.amend(d.client, id, { pageFor: "old|x|" });
    await d.paid(id, session).catch(() => {});
    await finishPaid(d.deps, d.client, id);
    expect(d.told).toHaveLength(1);
  });
  it("a paid order's package stays what was paid for", async () => {
    const d = await setup(); const id = await d.chosen("organic-social");
    await d.w.book.amend(d.client, id, { package: 1 });
    await d.give(id, "organic-social"); const s = await d.page(id);
    const list = d.deps.listMissing;
    d.deps.listMissing = async () => ["one answer"]; await d.paid(id, s);
    await d.flow.stampPackage(d.client, id, 2);
    d.deps.listMissing = list; await finishPaid(d.deps, d.client, id);
    expect([(await d.order(id)).package, d.started])
      .toEqual([1, ["organic-social"]]);
  });
});

describe("what a paid order and an open page never do", () => {
  it("no write changes what a paid order's money bought", async () => {
    const { d, id, session } = await withPage();
    const before = await d.paid(id, session);
    for (const more of [{ service: B }, { grossFils: 1 },
      { package: 2 as const }, { tier: "lean" as const }]) {
      await expect(d.w.book.amend(d.client, id, more)).rejects.toThrow();
      await d.w.book.saveOrder({ ...before, ...more });
    }
    expect(await d.order(id)).toEqual(before);
  });
  it("closes an earlier page too when the service changes", async () => {
    const { d, id, session } = await withPage();
    PRICES[A] = 200_000;
    const second = await d.page(id);
    PRICES[A] = 100_000;
    expect(second).not.toBe(session);
    await d.chosen(B);
    expect((await d.order(id)).closedPages)
      .toEqual(expect.arrayContaining([session, second]));
  });
  it("keeps the package when a page is made while it is changed",
    async () => {
      const d = await setup(); const id = await d.chosen("organic-social");
      await d.give(id, "organic-social");
      await d.flow.stampPackage(d.client, id, 1);
      await d.page(id);
      const real = d.deps.pay.expire;
      d.deps.pay.expire = async (s) => { const r = await real(s);
        await d.w.book.amend(d.client, id, { session: "made-meanwhile" });
        return r; };
      expect(await d.flow.stampPackage(d.client, id, 2)).toMatchObject({
        ok: false, code: "payment-page-open" });
      expect((await d.order(id)).package).toBe(1);
    });
  it("never reuses a page with no record of what it was made for",
    async () => {
      const { d, id, session } = await withPage();
      await d.w.book.amend(d.client, id, { pageFor: undefined });
      expect(await d.page(id)).not.toBe(session);
      expect((await d.order(id)).closedPages).toContain(session);
    });
  it("offers no page when the list turns short while it is made",
    async () => {
      const d = await setup(); const id = await d.chosen(A);
      await d.give(id, A);
      const real = d.deps.pay.create;
      d.deps.pay.create = async (i) => { const r = await real(i);
        await d.give(id, A, ["approver"]);
        return r; };
      expect(await d.flow.pay(d.client, id, URLS)).toMatchObject({
        ok: false, code: "payment-page-open" });
      const o = await d.order(id);
      expect([o.session, o.closedPages?.length]).toEqual([undefined, 1]);
    });
  it("starts nothing when the services of a tier order are unknown",
    async () => {
      const { d, id, session } = await withPage();
      await d.w.book.amend(d.client, id, { service: undefined,
        orderedServices: undefined, pageFor: undefined });
      const o = await d.paid(id, session);
      expect([o.state, o.held !== undefined, d.started, d.told.length])
        .toEqual(["paid", true, [], 1]);
    });
});
