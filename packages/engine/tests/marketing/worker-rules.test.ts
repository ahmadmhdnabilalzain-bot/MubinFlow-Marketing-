import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { MARKETING_ACTION_CLASSES } from "@payroll/contract";
import * as rules from "../../src/marketing/worker-rules";
import {
  MARKETING_CLASS_PAYLOADS, MARKETING_PAYLOAD_OPERATION,
  marketingAmountMatches, marketingClassMayCarry, marketingHoldCanChange,
  marketingLevelStops, marketingNotAfter, marketingQuotaCount,
  marketingQuotaWindowStart, marketingRateLimitWait, marketingRetryWait,
} from "../../src/marketing";

const QUIET = ["internal", "shown-to-client", "sent-to-client"];

describe("which class may carry which payload", () => {
  it("names only classes of the policy, and maps no quiet class", () => {
    for (const id of Object.keys(MARKETING_CLASS_PAYLOADS)) {
      expect(MARKETING_ACTION_CLASSES.some((c) => c.id === id), id)
        .toBe(true);
    }
    for (const c of MARKETING_ACTION_CLASSES) {
      const row = MARKETING_CLASS_PAYLOADS[c.id] ?? [];
      if (QUIET.includes(c.kind)) expect(row, c.id).toEqual([]);
      if (c.kind === "protective") {
        expect(row.every((t) => t === "pause"), c.id).toBe(true);
      }
      if (row.length > 0) expect(c.inProduct, c.id).toBe(true);
      for (const t of row) {
        expect(MARKETING_PAYLOAD_OPERATION[t], t).toBeDefined();
      }
    }
  });
  it("decides every class of the policy, mapped or not", () => {
    for (const c of MARKETING_ACTION_CLASSES) {
      const r = marketingClassMayCarry(c.id, "post");
      expect(typeof r.ok, c.id).toBe("boolean");
      if (!MARKETING_CLASS_PAYLOADS[c.id]?.includes("post")) {
        expect(r.ok, c.id).toBe(false);
      }
    }
  });
  it("accepts a match and refuses a mismatch or an unknown class", () => {
    expect(marketingClassMayCarry("pause-own-campaign", "pause"))
      .toEqual({ ok: true, operation: "pause" });
    for (const [c, t] of [["pause-own-campaign", "post"],
      ["publish-post-outside-calendar", "boost"], ["nope", "post"],
      ["publish-post-outside-calendar", "charge"],
      ["send-client-update", "post"]] as const) {
      expect(marketingClassMayCarry(c, t)).toMatchObject({ ok: false,
        code: "payload-not-for-class" });
    }
    expect(marketingClassMayCarry("x", "post", { x: ["post"] }))
      .toEqual({ ok: true, operation: "publish" });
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
  it("gives a post or reply six hours, anything else a day", () => {
    const due = "2026-12-06T08:00:00.000Z";
    expect(marketingNotAfter(due, "public", "post"))
      .toBe("2026-12-06T14:00:00.000Z");
    expect(marketingNotAfter(due, "live-change", "reply"))
      .toBe("2026-12-06T14:00:00.000Z");
    expect(marketingNotAfter(due, "paid", "boost"))
      .toBe("2026-12-07T08:00:00.000Z");
    expect(marketingNotAfter("bad", "paid", "boost")).toBeNull();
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
