import { describe, expect, it } from "vitest";
import {
  buildOrder, piecesIn, scriptedProof, toFils,
  fromFils, tierLinesFrom,
} from "../src";
import {
  PERIOD, signedUp, world,
} from "./kit";

const standard = tierLinesFrom({
  tier: "standard", boostingForPeriod: "400.00",
  plan: [
    { platform: "instagram", kind: "image", presents: "picture-post",
      perWeek: 3, priceEach: "8.03" },
    { platform: "instagram", kind: "short-video", presents: "reel",
      lengthSeconds: 15, perWeek: 2, priceEach: "75.47" }],
  services: [{ service: "search", workId: "search-month",
    name: "SEO, GEO, AEO, AIO and SXO", priceForPeriod: "1500.00" }] })!;

describe("the order", () => {
  it("a period holds a week's pieces times days/7, floored", () => {
    expect([1, 2, 3, 7].map((w) => piecesIn(w, 45)))
      .toEqual([6, 12, 19, 45]);
    expect([1, 2, 3, 7].map((w) => piecesIn(w, 7))).toEqual([1, 2, 3, 7]);
    expect(piecesIn(3, 1)).toBe(0);
  });
  it("charges no VAT: the total is the price, and no field says VAT", () => {
    const o = buildOrder(standard, 45)!;
    expect("vat" in o).toBe(false);
    expect(o.grossFils).toBe(o.netFils);
  });
  it("lines, boosting and services agree, nothing is added", () => {
    const o = buildOrder(standard, 45)!;
    expect(o.lines.map((l) => l.kind))
      .toEqual(["content", "content", "boosting", "service"]);
    expect(o.lines[0]).toMatchObject({ quantity: 19, unitFils: 803,
      netFils: 803 * 19 });
    expect(o.lines[2]!.taxNote).toBe("to-be-confirmed-by-accountant");
    expect(o.netFils).toBe(803 * 19 + 7547 * 12 + 40_000 + 150_000);
    expect(o.grossFils).toBe(o.netFils);
  });
  it("money has no float drift", () => {
    expect(toFils("0.10")).toBe(10);
    expect(toFils("1.5")).toBeNull();
    expect(fromFils(10_001)).toBe("100.01");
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

describe("the service picked at sign-up (LEDGER 4lm step 1)", () => {
  it("records the website service on the order", async () => {
    const w = world();
    const { client } = await signedUp(w);
    const o = await w.flow.choose(client, PERIOD, "website");
    if (!o.ok) throw new Error(o.message);
    expect(o.order.service).toBe("website");
    expect((await w.book.order(client, o.order.id))?.service)
      .toBe("website");
  });
  it("refuses a service the agency does not offer", async () => {
    const w = world();
    const { client } = await signedUp(w);
    const o = await w.flow.choose(client, PERIOD, "pigeon-post");
    expect(o).toMatchObject({ ok: false, code: "bad-service" });
  });
});

describe("the pick opens the job (LEDGER 4lm step 1)", () => {
  it("the pick opens the website job, named by the order", async () => {
    const w = world();
    const { client } = await signedUp(w);
    const o = await w.flow.choose(client, PERIOD, "website");
    if (!o.ok) throw new Error(o.message);
    expect(o.job).toMatch(/^C-\d{4,}-J\d{3,}$/);
    const j = await w.host.ports.store.get(client, "job", o.job ?? "");
    expect(j.ok && j.record).toMatchObject({ kind: "website",
      order: o.order.id });
  });
  it("a second pick of the same period opens no second job", async () => {
    const w = world();
    const { client } = await signedUp(w);
    const a = await w.flow.choose(client, PERIOD, "website");
    const b = await w.flow.choose(client, PERIOD, "website");
    expect(a.ok && b.ok && a.job === b.job).toBe(true);
    const all = await w.host.ports.store.list(client, "job");
    expect(all.ok && all.records.length).toBe(1);
  });
  // 5di: nothing is "coming"; a removed service is no service at all
  it("a removed service is not orderable", async () => {
    const w = world();
    const { client } = await signedUp(w);
    for (const id of ["conversion", "email-and-messaging"]) {
      expect(await w.flow.choose(client, PERIOD, id as never))
        .toMatchObject({ ok: false, code: "bad-service" });
    }
  });
});
