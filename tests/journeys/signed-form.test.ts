// One value for one question: what the start form holds is shown in the
// chat, a new answer changes the order itself before it is paid (its
// price too), and after payment the order stands.
import { describe, expect, it } from "vitest";
import { approveWaiting, askPay, orderedBy } from "./signed-client";
import { walkBrief } from "./signed-intake";
import type { World } from "./world";
import { adsFormStore } from "../../packages/host-prod/src/ads-form";
import { pgRecords } from "../../packages/host-prod/src/kv";
import { readSearchForm } from "../../packages/host-prod/src/search-form";
import { readSocialForm } from "../../packages/host-prod/src/social-form";
import { hostStartForms } from
  "../../packages/host-prod/src/start-form-port";

const records = (w: World) => pgRecords(w.db, w.h.time.iso);
const portOf = (w: World) =>
  hostStartForms(w.db, w.h.time.iso, w.s.book);

describe("a new answer in the chat changes the order", () => {
  it("social: the package, its price and the goal", async () => {
    const { w, client, order } = await orderedBy("organic-social", {
      cadence: "24 posts a month, please", goal: "followers now" });
    const form = await readSocialForm(records(w), client, order);
    expect([form?.package, form?.goal]).toEqual([2, "followers"]);
    expect((await w.s.book.order(client, order))?.package).toBe(2);
    await walkBrief(w, client);
    await approveWaiting(w, client);
    expect(await askPay(w, client, order)).toMatchObject({ ok: true });
    const asked = (await w.s.book.order(client, order))!;
    const one = await orderedBy("organic-social");
    await walkBrief(one.w, one.client);
    await approveWaiting(one.w, one.client);
    await askPay(one.w, one.client, one.order);
    const first = (await one.w.s.book.order(one.client, one.order))!;
    expect(asked.grossFils).toBeGreaterThan(first.grossFils);
    await w.h.close(); await one.w.h.close();
  }, 120_000);

  it("paid ads: the budget", async () => {
    const { w, order } = await orderedBy("paid-social",
      { budget: "AED 5,000 a month" });
    const form = await adsFormStore(w.h.db, w.h.time.iso).read(order);
    expect(form?.adBudget.monthlyAed).toBe(5000);
    await w.h.close();
  }, 120_000);

  it("search: the goal", async () => {
    const { w, client, order } = await orderedBy("search-optimisation",
      { goal: "bookings above all" });
    const form = await readSearchForm(records(w), client, order);
    expect(form?.goals).toEqual(["bookings"]);
    await w.h.close();
  }, 120_000);

  it("the form's answers are read for the chat to confirm", async () => {
    const { w, client, order } = await orderedBy("organic-social");
    expect(await portOf(w).read(client, order)).toEqual({
      goal: expect.any(String), cadence: "12 posts a month" });
    await w.h.close();
  }, 120_000);

  it("after payment the order stands", async () => {
    const { w, client, order } = await orderedBy("organic-social");
    const had = (await w.s.book.order(client, order))!;
    await w.s.book.saveOrder({ ...had, state: "paid" });
    const port = portOf(w);
    const kept = await port.keep(client, order, "cadence",
      "24 posts a month");
    expect(kept).toEqual({ ok: false,
      message: "The order is paid, so this stays as ordered." });
    const form = await readSocialForm(records(w), client, order);
    expect(form?.package).toBe(1);
    // the same answer again is no change
    expect(await port.keep(client, order, "cadence",
      "12 posts a month")).toEqual({ ok: true });
    await w.h.close();
  }, 120_000);

  it("an answer the form cannot hold is asked again", async () => {
    const { w, client, order } = await orderedBy("organic-social");
    const port = portOf(w);
    expect(await port.keep(client, order, "cadence", "lots of posts"))
      .toEqual({ ok: false,
        message: "Say 12 posts a month or 24 posts a month." });
    await w.h.close();
  }, 120_000);
});
