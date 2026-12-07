import { describe, expect, it } from "vitest";
import {
  buildOrder, perMonth, scriptedProof, taxOn, toFils, fromFils,
} from "../src";
import { signedUp, standard, world } from "./kit";

describe("the order", () => {
  it("a month is a week times 30/7, floored", () => {
    expect([1, 2, 3, 7].map(perMonth)).toEqual([4, 8, 12, 30]);
  });
  it("lines, boosting, services and 5% VAT agree", () => {
    const o = buildOrder(standard, 500)!;
    expect(o.lines.map((l) => l.kind))
      .toEqual(["content", "content", "boosting", "service"]);
    expect(o.lines[0]).toMatchObject({ quantity: 12, unitFils: 803,
      netFils: 9636 });
    expect(o.lines[2]!.taxNote).toBe("to-be-confirmed-by-accountant");
    expect(o.netFils).toBe(9636 + 7547 * 8 + 40_000 + 13_772);
    expect(o.vat.amountFils).toBe(taxOn(o.netFils, 500));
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
    expect(await w.flow.complete({ email: "x@y.test", business: "Co",
      terms: "placeholder-0", privacy: "placeholder-0" }))
      .toMatchObject({ code: "email-not-proved" });
    const { client } = await signedUp(w);
    expect(client).toMatch(/^rimal-cafe-/);
    const s = await w.flow.start("n@y.test");
    if (!s.ok) throw new Error();
    await w.flow.confirm(s.proof, w.proof.sent.at(-1)!.code);
    expect(await w.flow.complete({ email: "n@y.test", business: "Co Two",
      terms: "old", privacy: "placeholder-0" }))
      .toMatchObject({ code: "terms-not-accepted" });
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
