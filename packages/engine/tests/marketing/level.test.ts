import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { marketingLevel } from "../../src/marketing/level";

const ask = (review: "on" | "off", planApproved: boolean,
  pauses: { endedAt?: string }[] = []) =>
  marketingLevel({ review, planApproved, pauses });

describe("marketingLevel", () => {
  it("is 0 with no approved plan, whatever the switch", () => {
    expect(ask("on", false)).toEqual({ ok: true, level: 0 });
    expect(ask("off", false)).toEqual({ ok: true, level: 0 });
  });
  it("is 0 while any pause is in force", () => {
    expect(ask("off", true, [{}])).toEqual({ ok: true, level: 0 });
    expect(ask("on", true, [{ endedAt: "2026-12-02T00:00:00Z" }, {}]))
      .toEqual({ ok: true, level: 0 });
  });
  it("is 1 with the switch on and 2 with it off", () => {
    expect(ask("on", true)).toEqual({ ok: true, level: 1 });
    expect(ask("off", true)).toEqual({ ok: true, level: 2 });
  });
  it("is not held back by pauses that have ended", () => {
    const ended = [{ endedAt: "2026-12-02T00:00:00Z" }];
    expect(ask("off", true, ended)).toEqual({ ok: true, level: 2 });
  });
  it.each([null, {}, { review: "maybe", planApproved: true, pauses: [] },
    { review: "on", planApproved: "yes", pauses: [] },
    { review: "on", planApproved: true, pauses: [1] }])(
    "refuses %j", (bad) => {
      expect(marketingLevel(bad as never)).toMatchObject({ ok: false,
        code: "invalid-input" });
    });
  it("follows the rule for any switch, plan and pauses", () => {
    fc.assert(fc.property(fc.constantFrom("on", "off"), fc.boolean(),
      fc.array(fc.option(fc.constant("2026-12-02T00:00:00Z"),
        { nil: undefined })),
      (review, plan, ends) => {
        const pauses = ends.map((e) => (e ? { endedAt: e } : {}));
        const open = pauses.some((p) => !("endedAt" in p));
        const want = !plan || open ? 0 : review === "on" ? 1 : 2;
        expect(ask(review, plan, pauses)).toEqual({ ok: true,
          level: want });
      }));
  });
});
