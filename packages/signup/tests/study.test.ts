import { describe, expect, it } from "vitest";
import {
  handleCallback, invoiceRows, maySpend, mayStudy, progressOf,
  studyProgress, type PayEvent,
} from "../src";
import { giveRecommendation, keyOf, PERIOD, world } from "./kit";

type W = ReturnType<typeof world>;

async function newClient(w: W, name = "Rimal Cafe") {
  await w.ready;
  const s = await w.flow.start("o@example.test");
  if (!s.ok) throw new Error();
  await w.flow.confirm(s.proof, w.proof.sent.at(-1)!.code);
  const c = await w.flow.complete({
    mobile: "0500000001",
    email: "o@example.test", proof: s.proof,
    business: name, terms: w.texts.terms.version,
    privacy: w.texts.privacy.version });
  if (!c.ok) throw new Error(c.message);
  return c.client;
}

/** Opens a payment page for an order and answers as the provider. */
async function settle(w: W, client: string, id: string,
  kind: PayEvent["kind"], more: Partial<PayEvent> = {}) {
  const r = await w.flow.pay(client, id, { success: "/a", cancel: "/b" });
  if (!r.ok) throw new Error(r.message);
  const o = (await w.book.order(client, id))!;
  const c = w.pay.call({ id: `evt-${id}-${kind}`, kind, session: o.session!,
    client, period: id, amount: o.grossFils - o.creditFils,
    currency: "AED", ...more });
  return handleCallback({ book: w.book, pay: w.pay.port,
    supplier: w.supplier, now: w.now }, c.body, c.signature);
}

describe("no study fee (the default)", () => {
  it("starts the study at sign-up and credits nothing", async () => {
    const w = world();
    const client = await newClient(w);
    expect(await w.flow.startStudy(client))
      .toEqual({ ok: true, order: null });
    expect(await mayStudy(w.book, client, null))
      .toEqual({ ok: true, by: "no-fee" });
    await giveRecommendation(w, client);
    const o = await w.flow.choose(client, "standard", PERIOD);
    if (!o.ok) throw new Error();
    expect(o.order.creditFils).toBe(0);
    expect(o.order.creditFrom).toBeUndefined();
  });
});

describe("a study fee of AED 250.00", () => {
  it("holds the study until paid, then credits the first order",
    async () => {
      const w = world({ fee: "250.00" });
      const client = await newClient(w);
      const s = await w.flow.startStudy(client);
      if (!s.ok || !s.order) throw new Error("no study order");
      expect(s.order.netFils).toBe(25_000);
      expect("vat" in s.order).toBe(false);
      expect(s.order.grossFils).toBe(25_000);
      expect(await mayStudy(w.book, client, 25_000))
        .toMatchObject({ ok: false, code: "unpaid" });
      // a failed payment keeps it held
      await settle(w, client, s.order.id, "failed");
      expect(await mayStudy(w.book, client, 25_000))
        .toMatchObject({ ok: false, code: "payment-failed" });
      expect(await settle(w, client, s.order.id, "paid"))
        .toEqual({ ok: true, applied: true });
      expect(await mayStudy(w.book, client, 25_000))
        .toEqual({ ok: true, by: "payment" });
      expect(await w.book.invoices(client)).toHaveLength(1);
      // the study order is not the period's work
      expect((await maySpend(w.book, client, "2026-12")).ok).toBe(false);

      await giveRecommendation(w, client);
      const o = await w.flow.choose(client, "standard", PERIOD);
      if (!o.ok) throw new Error(o.message);
      expect(o.order.creditFils).toBe(25_000);
      expect(o.order.creditFrom).toBe(s.order.id);
      const due = o.order.grossFils - 25_000;
      // the provider's sum must be what is due, not the gross
      const wrong = await settle(w, client, o.order.id, "paid",
        { amount: o.order.grossFils });
      expect(wrong).toMatchObject({ ok: false, code: "amount-mismatch" });
      expect(await settle(w, client, o.order.id, "paid"))
        .toEqual({ ok: true, applied: true });
      const [, inv] = (await w.book.invoices(client))
        .sort((a, b) => a.number.localeCompare(b.number));
      expect(inv!.creditFils).toBe(25_000);
      const rows = invoiceRows(inv!);
      expect(rows.find((r) => r.en === "Amount due (AED)")).toMatchObject({
        value: `${Math.floor(due / 100)}.${String(due % 100)
          .padStart(2, "0")}` });
      // choosing again in the period keeps the same credit once
      const again = await w.flow.choose(client, "standard", PERIOD);
      expect(again).toMatchObject({ ok: false, code: "already-paid" });
      const study = (await w.book.order(client, s.order.id))!;
      expect(study.creditedTo).toBe(o.order.id);
    });

  it("an order the credit covers whole is paid by it", async () => {
    const w = world({ fee: "9999.00" });
    const client = await newClient(w);
    const s = await w.flow.startStudy(client);
    if (!s.ok || !s.order) throw new Error();
    await settle(w, client, s.order.id, "paid");
    await giveRecommendation(w, client);
    const o = await w.flow.choose(client, "lean", PERIOD);
    if (!o.ok) throw new Error(o.message);
    expect(o.order.state).toBe("paid");
    expect(o.order.creditFils).toBe(o.order.grossFils);
    expect((await maySpend(w.book, client, keyOf(o.order))).ok).toBe(true);
  });
});

describe("the study's progress", () => {
  it("counts the brief, seven assessments and the recommendation",
    () => {
      const p = progressOf([
        { artifact: "client-brief", status: "signed-off" },
        { artifact: "assessment-social", status: "draft" },
        { artifact: "assessment-copy", status: "released" }]);
      // 9: the brief, these seven and the recommendation; the
      // conversion and lifecycle assessments left with their services
      expect(p.assessments.map((a) => a.discipline).sort()).toEqual([
        "arabic", "copy", "design", "paid", "search", "social",
        "website"]);
      expect(p.of).toBe(9);
      expect(p.done).toBe(2);
      expect(p.brief).toBe("done");
      expect(p.recommendation).toBe("waiting");
      expect(p.assessments.find((a) => a.discipline === "social")!.state)
        .toBe("in-progress");
    });
  it("reads it from the Store", async () => {
    const w = world();
    const client = await newClient(w);
    expect((await studyProgress(w.host.ports.store, client)).done).toBe(0);
    await giveRecommendation(w, client);
    const p = await studyProgress(w.host.ports.store, client);
    expect(p.recommendation).toBe("done");
  });
});
