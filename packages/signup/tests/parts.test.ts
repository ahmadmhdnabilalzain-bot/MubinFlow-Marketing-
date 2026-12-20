import { describe, expect, it } from "vitest";
import {
  AGENCY_VAT_BP, buildOrder, piecesIn, scriptedProof, taxOn, toFils,
  fromFils,
} from "../src";
import {
  BOOSTING_FILS, giveRecommendation, PERIOD, signedUp, standard, world,
} from "./kit";

describe("the order", () => {
  it("a period holds a week's pieces times days/7, floored", () => {
    expect([1, 2, 3, 7].map((w) => piecesIn(w, 45)))
      .toEqual([6, 12, 19, 45]);
    expect([1, 2, 3, 7].map((w) => piecesIn(w, 7))).toEqual([1, 2, 3, 7]);
    expect(piecesIn(3, 1)).toBe(0);
  });
  it("charges no VAT by default: the total is the price", () => {
    const o = buildOrder(standard, AGENCY_VAT_BP, 45)!;
    expect(AGENCY_VAT_BP).toBe(0);
    expect(o.vat).toEqual({ rateBp: 0, amountFils: 0 });
    expect(o.grossFils).toBe(o.netFils);
  });
  it("lines, boosting, services and VAT agree when a rate is set", () => {
    const o = buildOrder(standard, 500, 45)!;
    expect(o.lines.map((l) => l.kind))
      .toEqual(["content", "content", "boosting", "service"]);
    expect(o.lines[0]).toMatchObject({ quantity: 19, unitFils: 803,
      netFils: 803 * 19 });
    expect(o.lines[2]!.taxNote).toBe("to-be-confirmed-by-accountant");
    expect(o.netFils).toBe(803 * 19 + 7547 * 12 + 40_000 + 150_000);
    expect(o.vat.amountFils).toBe(taxOn(o.netFils - BOOSTING_FILS, 500));
    expect(o.grossFils).toBe(o.netFils + o.vat.amountFils);
  });
  it("money has no float drift", () => {
    expect(toFils("0.10")).toBe(10);
    expect(toFils("1.5")).toBeNull();
    expect(fromFils(taxOn(10_001, 500) + 10_001)).toBe("105.01");
  });
});

describe("e-mail proof", () => {
  it("refuses a wrong code, an old one and a bad address", async () => {
    let t = 0;
    const p = scriptedProof(() => t, 1000);
    expect((await p.port.start("nobody")).ok).toBe(false);
    const s = await p.port.start("a@b.test");
    if (!s.ok) throw new Error();
    expect(await p.port.check(s.proof, "000000"))
      .toMatchObject({ code: "wrong-code" });
    t = 5000;
    expect(await p.port.check(s.proof, p.sent[0]!.code))
      .toMatchObject({ code: "expired" });
  });
});

describe("sign-up refusals", () => {
  it("needs the proved e-mail and the current texts", async () => {
    const w = world();
    expect(await w.flow.complete({
      mobile: "0500000001",
      email: "x@y.test", proof: "proof-none", business: "Co",
      terms: "placeholder-0", privacy: "placeholder-0" }))
      .toMatchObject({ code: "email-not-proved" });
    const { client } = await signedUp(w);
    expect(client).toMatch(/^rimal-cafe-/);
    const s = await w.flow.start("n@y.test");
    if (!s.ok) throw new Error();
    await w.flow.confirm(s.proof, w.proof.sent.at(-1)!.code);
    expect(await w.flow.complete({
      mobile: "0500000001",
      email: "n@y.test", proof: s.proof, business: "Co Two",
      terms: "old", privacy: "placeholder-0" }))
      .toMatchObject({ code: "terms-not-accepted" });
  });
  it("finishes only with the proof that proved the address", async () => {
    const w = world();
    const mine = await w.flow.start("victim@y.test");
    if (!mine.ok) throw new Error();
    await w.flow.confirm(mine.proof, w.proof.sent.at(-1)!.code);
    const other = await w.flow.start("thief@y.test");
    if (!other.ok) throw new Error();
    await w.flow.confirm(other.proof, w.proof.sent.at(-1)!.code);
    const ask = (proof: string) => w.flow.complete({ mobile: "0500000001",
      email: "victim@y.test", proof, business: "Co",
      terms: w.texts.terms.version, privacy: w.texts.privacy.version });
    // another person's proof, a made-up one and none all fail
    for (const p of [other.proof, "proof-1", ""]) {
      expect(await ask(p)).toMatchObject({ code: "email-not-proved" });
    }
    expect(await w.book.clientIds()).toEqual([]);
    expect((await ask(mine.proof)).ok).toBe(true);
    // a proof is used once
    expect(await ask(mine.proof)).toMatchObject({
      code: "email-not-proved" });
  });
  it("makes proof ids and codes no one can guess", async () => {
    const w = world();
    const a = await w.flow.start("a@y.test");
    const b = await w.flow.start("b@y.test");
    if (!a.ok || !b.ok) throw new Error();
    expect(a.proof).not.toBe("proof-1");
    expect(a.proof.length).toBeGreaterThan(20);
    expect(a.proof).not.toBe(b.proof);
  });
  it("one payment page for one order, however often asked",
    async () => {
      const w = world();
      const { client, order } = await signedUp(w);
      const urls = { success: "/a", cancel: "/b" };
      const a = await w.flow.pay(client, order.id, urls);
      const b = await w.flow.pay(client, order.id, urls);
      expect(a).toEqual(b);
    });
});

describe("the tiers of a client", () => {
  it("come from its recommendation, and prices go to records",
    async () => {
      const w = world();
      const { client, order } = await signedUp(w);
      expect(await w.flow.tierNames(client))
        .toEqual(["lean", "standard", "ambitious"]);
      const prices = await w.host.ports.store.list(client,
        "service-price");
      expect(prices.ok && prices.records.map((r) => r.record.service))
        .toEqual(["search"]);
      const svc = order.lines.find((l) => l.kind === "service")!;
      expect(svc.unitFils).toBe(150_000);
      const boost = order.lines.find((l) => l.kind === "boosting")!;
      const base = order.netFils - boost.netFils;
      expect(order.vat.amountFils).toBe(taxOn(base, AGENCY_VAT_BP));
      expect(order.grossFils).toBe(order.netFils);
    });
  it("none for a client with no recommendation", async () => {
    const w = world();
    const s = await w.flow.start("z@example.test");
    if (!s.ok) throw new Error();
    await w.flow.confirm(s.proof, w.proof.sent.at(-1)!.code);
    const c = await w.flow.complete({
      mobile: "0500000001",
      email: "z@example.test", proof: s.proof,
      business: "Zed Shop", terms: w.texts.terms.version,
      privacy: w.texts.privacy.version });
    if (!c.ok) throw new Error();
    expect(await w.flow.tierNames(c.client)).toEqual([]);
    expect(await w.flow.choose(c.client, "standard", PERIOD))
      .toMatchObject({ code: "bad-tier" });
    await giveRecommendation(w, c.client);
    expect((await w.flow.choose(c.client, "lean", PERIOD)).ok).toBe(true);
  });
});

describe("the service picked at sign-up (LEDGER 4lm step 1)", () => {
  it("records the website service on the order", async () => {
    const w = world();
    await w.ready;
    const { client } = await signedUp(w);
    const o = await w.flow.choose(client, "standard", PERIOD, "website");
    if (!o.ok) throw new Error(o.message);
    expect(o.order.service).toBe("website");
    expect((await w.book.order(client, o.order.id))?.service)
      .toBe("website");
  });
  it("records no service when none is picked", async () => {
    const w = world();
    await w.ready;
    const { order } = await signedUp(w);
    expect(order.service).toBeUndefined();
  });
  it("refuses a service the agency does not offer", async () => {
    const w = world();
    await w.ready;
    const { client } = await signedUp(w);
    const o = await w.flow.choose(client, "standard", PERIOD, "pigeon-post");
    expect(o).toMatchObject({ ok: false, code: "bad-service" });
  });
});

describe("the pick opens the job (LEDGER 4lm step 1)", () => {
  it("the pick opens the website job, named by the order", async () => {
    const w = world();
    await w.ready;
    const { client } = await signedUp(w);
    const o = await w.flow.choose(client, "standard", PERIOD, "website");
    if (!o.ok) throw new Error(o.message);
    expect(o.job).toMatch(/^C-\d{4,}-J\d{3,}$/);
    const j = await w.host.ports.store.get(client, "job", o.job ?? "");
    expect(j.ok && j.record).toMatchObject({ kind: "website",
      order: o.order.id });
  });
  it("a second pick of the same period opens no second job", async () => {
    const w = world();
    await w.ready;
    const { client } = await signedUp(w);
    const a = await w.flow.choose(client, "standard", PERIOD, "website");
    const b = await w.flow.choose(client, "lean", PERIOD, "website");
    expect(a.ok && b.ok && a.job === b.job).toBe(true);
    const all = await w.host.ports.store.list(client, "job");
    expect(all.ok && all.records.length).toBe(1);
  });
  it("no service picked opens no job", async () => {
    const w = world();
    await w.ready;
    const { client } = await signedUp(w);
    const all = await w.host.ports.store.list(client, "job");
    expect(all.ok && all.records.length).toBe(0);
  });
  it("a service shown as coming is not orderable", async () => {
    const w = world();
    await w.ready;
    const { client } = await signedUp(w);
    expect(await w.flow.choose(client, "standard", PERIOD, "conversion"))
      .toMatchObject({ ok: false, code: "service-coming" });
  });
});
