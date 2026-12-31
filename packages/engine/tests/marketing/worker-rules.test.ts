import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  MARKETING_ACTION_CLASSES, MARKETING_CLASS_PAYLOADS,
  MarketingActionPayloadType,
} from "@payroll/contract";
import * as rules from "../../src/marketing/worker-rules";
import {
  marketingAmountMatches, marketingClassMayCarry, marketingHoldCanChange,
  marketingAllowedState, marketingChangedOnly, marketingLevelStops,
  marketingQuotaCount,
  marketingQuotaWindowStart, marketingRateLimitWait, marketingRetryWait,
} from "../../src/marketing";

describe("which class may carry which payload", () => {
  it("accepts a match by the contract's map, refuses the rest", () => {
    expect(marketingClassMayCarry("pause-own-campaign", "pause"))
      .toEqual({ ok: true, operation: "pause" });
    expect(marketingClassMayCarry("take-down-own-post", "remove-post"))
      .toEqual({ ok: true, operation: "removePost" });
    for (const [c, t] of [["pause-own-campaign", "post"],
      ["publish-post-outside-calendar", "boost"], ["nope", "post"],
      ["publish-post-outside-calendar", "charge"],
      ["send-client-update", "post"], ["pause-own-campaign", "report"],
    ] as const) {
      expect(marketingClassMayCarry(c, t)).toMatchObject({ ok: false,
        code: "payload-not-for-class" });
    }
  });
  it("decides every class of the policy for every payload type", () => {
    for (const c of MARKETING_ACTION_CLASSES) {
      for (const t of MarketingActionPayloadType.options) {
        const r = marketingClassMayCarry(c.id, t);
        const listed = MARKETING_CLASS_PAYLOADS[c.id]
          .some((x) => x.payload === t && x.operation !== null);
        expect(r.ok, `${c.id} ${t}`).toBe(listed);
      }
    }
  });
  it("takes a map as data", () => {
    expect(marketingClassMayCarry("x", "post",
      { x: [{ payload: "post", operation: "publish" }] }))
      .toEqual({ ok: true, operation: "publish" });
    expect(marketingClassMayCarry("x", "post", null as never)).toMatchObject(
      { ok: false });
  });
});

describe("level 0, quotas, retries, holds", () => {
  it("stops all but a protective action at level 0", () => {
    expect(marketingLevelStops(0, "public")).toBe(true);
    expect(marketingLevelStops(0, "protective")).toBe(false);
    expect(marketingLevelStops(1, "public")).toBe(false);
    expect(marketingLevelStops(undefined, "paid")).toBe(true);
  });
  it("counts a quota over its own window", () => {
    const now = "2026-12-06T21:30:30.000Z"; // 01:30 on the 7th, Gulf
    const done = ["2026-12-06T21:30:10.000Z", "2026-12-06T21:10:00.000Z",
      "2026-12-06T19:00:00.000Z", "2026-12-06T10:00:00.000Z",
      "2026-11-30T10:00:00.000Z"];
    expect(marketingQuotaCount("minute", now, done)).toBe(1);
    expect(marketingQuotaCount("hour", now, done)).toBe(2);
    expect(marketingQuotaCount("day", now, done)).toBe(2);
    expect(marketingQuotaCount("month", now, done)).toBe(4);
    expect(marketingQuotaWindowStart("day", now))
      .toBe("2026-12-06T20:00:00.000Z");
    expect(marketingQuotaCount("day", "nonsense", done))
      .toBe(Number.POSITIVE_INFINITY);
  });
  it("follows the retry schedule, then stops", () => {
    expect(marketingRetryWait(1, [5, 30])).toBe(5);
    expect(marketingRetryWait(2, [5, 30])).toBe(30);
    expect(marketingRetryWait(3, [5, 30])).toBeNull();
    expect(marketingRetryWait(0, [5])).toBeNull();
    expect(marketingRetryWait(1, [Number.NaN])).toBeNull();
    expect(marketingRetryWait(1, [-3])).toBeNull();
  });
  it("reads a rate-limit wait as finite, positive and at most a day",
    () => {
      expect(marketingRateLimitWait(120)).toBe(2);
      expect(marketingRateLimitWait(1e15)).toBe(1440);
      for (const bad of [Number.NaN, Infinity, -1, 0, "9", null, {}]) {
        expect(marketingRateLimitWait(bad)).toBe(15);
      }
    });
  it("says which holds can change", () => {
    for (const c of ["level-zero", "no-release", "needs-person",
      "connection-not-linked", "above-budget", "record-out-of-dates",
      "daily-limit"]) expect(marketingHoldCanChange(c), c).toBe(true);
    for (const c of ["never-automatic", "payload-changed",
      "operation-not-offered", "retries-exhausted"]) {
      expect(marketingHoldCanChange(c), c).toBe(false);
    }
  });
  it("matches an amount to the payload's money exactly", () => {
    expect(marketingAmountMatches("400.00", "400.00")).toBe(true);
    expect(marketingAmountMatches("1.00", "5000.00")).toBe(false);
    expect(marketingAmountMatches(undefined, "5.00")).toBe(false);
    expect(marketingAmountMatches("abc", "abc")).toBe(false);
  });
});

describe("no rule throws", () => {
  const fns = Object.entries(rules).filter(([, v]) =>
    typeof v === "function") as [string, (...a: unknown[]) => unknown][];
  it.each(fns)("%s", (_n, fn) => {
    fc.assert(fc.property(fc.anything(), (x) => {
      for (const a of [[x], [x, {}], [x, null], [{}, x], [null, x],
        [x, x, x]]) expect(() => fn(...a)).not.toThrow();
    }), { numRuns: 300 });
  });
});

describe("what a change may touch", () => {
  const spec = { id: "a", platform: { platform: "meta-ads" },
    common: { total: "400.00", objective: "traffic", placements: ["feed"],
      budget: { amount: "1.00", per: "day" } } };
  const withCommon = (c: object) => ({ ...spec,
    common: { ...spec.common, ...c } });
  it("accepts a difference only in a named field", () => {
    expect(marketingChangedOnly(spec, withCommon({ placements: ["x"] }),
      ["placements"])).toBe(true);
    expect(marketingChangedOnly(spec, spec, ["placements"])).toBe(true);
  });
  it("refuses any other difference", () => {
    expect(marketingChangedOnly(spec, withCommon({ total: "30.00" }),
      ["placements"])).toBe(false);
    expect(marketingChangedOnly(spec, withCommon({ objective: "sales" }),
      ["placements"])).toBe(false);
    expect(marketingChangedOnly(spec, { ...spec, id: "b" },
      ["placements"])).toBe(false);
    expect(marketingChangedOnly(null, spec, [])).toBe(false);
  });
});

describe("the state an allowed action takes", () => {
  it("is done for what is shown to the client, else the worker's", () => {
    expect(marketingAllowedState("send-client-update")).toBe("done");
    expect(marketingAllowedState("publish-post")).toBe("stored");
    expect(marketingAllowedState("no-such-class")).toBe("stored");
  });
});
