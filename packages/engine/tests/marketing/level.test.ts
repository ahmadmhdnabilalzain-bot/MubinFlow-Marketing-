import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { marketingLevel } from "../../src/marketing/level";

const OWNER = { userId: "u1", name: "Layla", role: "client-owner" };
const OPERATOR = { userId: "u2", name: "Omar", role: "operator" };
const pause = (over: object = {}) => ({ by: OWNER,
  at: "2026-12-01T08:00:00Z", reason: "holiday", ...over });
const ended = (by = OWNER) => pause({ by,
  endedAt: "2026-12-02T08:00:00Z" });
const ask = (review: "on" | "off", planApproved: boolean,
  pauses: object[] = []) =>
  marketingLevel({ review, planApproved, pauses } as never);

describe("marketingLevel", () => {
  it("is 0 with no approved plan, and says no-plan", () => {
    for (const review of ["on", "off"] as const) {
      expect(ask(review, false)).toEqual({ ok: true, level: 0,
        why: { reason: "no-plan" } });
    }
  });
  it("is 0 while any pause is in force, and says paused and by whom", () => {
    expect(ask("off", true, [pause()])).toEqual({ ok: true, level: 0,
      why: { reason: "paused", by: [OWNER] } });
    expect(ask("on", true, [ended(), pause({ by: OPERATOR })])).toEqual({
      ok: true, level: 0, why: { reason: "paused", by: [OPERATOR] } });
  });
  it("a pause wins over a missing plan as the reason", () => {
    expect(ask("on", false, [pause()])).toMatchObject({ level: 0,
      why: { reason: "paused" } });
  });
  it("is 1 with the switch on and 2 with it off, with no reason", () => {
    expect(ask("on", true)).toEqual({ ok: true, level: 1 });
    expect(ask("off", true)).toEqual({ ok: true, level: 2 });
  });
  it("is not held back by pauses that have ended", () => {
    expect(ask("off", true, [ended(), ended(OPERATOR)]))
      .toEqual({ ok: true, level: 2 });
  });
  it("refuses a pause whose end cannot be read", () => {
    for (const endedAt of ["xx", "2026-12-02", 5]) {
      expect(ask("off", true, [pause({ endedAt })])).toMatchObject({
        ok: false, code: "invalid-input" });
    }
  });
  it("refuses a pause by a client member, or one that ends before it began",
    () => {
      expect(ask("on", true, [pause({ by: { ...OWNER,
        role: "client-member" } })]).ok).toBe(false);
      expect(ask("on", true, [pause({ endedAt: "2026-11-01T00:00:00Z" })])
        .ok).toBe(false);
    });
  it.each([null, {}, { review: "maybe", planApproved: true, pauses: [] },
    { review: "on", planApproved: "yes", pauses: [] },
    { review: "on", planApproved: true, pauses: [{}] }])(
    "refuses %j", (bad) => {
      expect(marketingLevel(bad as never)).toMatchObject({ ok: false,
        code: "invalid-input" });
    });
  it("follows the rule for any switch, plan and pauses", () => {
    fc.assert(fc.property(fc.constantFrom("on", "off"), fc.boolean(),
      fc.array(fc.boolean()), (review, plan, opens) => {
        const pauses = opens.map((o) => (o ? pause() : ended()));
        const open = opens.some((o) => o);
        const want = !plan || open ? 0 : review === "on" ? 1 : 2;
        const r = ask(review, plan, pauses);
        expect(r.ok && r.level).toBe(want);
        expect(r.ok && r.why?.reason).toBe(open ? "paused"
          : !plan ? "no-plan" : undefined);
      }));
  });
});
