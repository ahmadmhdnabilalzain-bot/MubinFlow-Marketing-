import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  marketingDaysLeft, marketingInvoiceSplit, marketingMonthPosition,
  marketingReadyToSettle, marketingRefundRoom, marketingSumMoney,
} from "../../src/marketing";

const fils = (m: string) => Number(m.replace(".", ""));
const money = (n: number) =>
  `${Math.floor(n / 100)}.${String(n % 100).padStart(2, "0")}`;

describe("invoice split", () => {
  it("has no tax line without a rate", () => {
    expect(marketingInvoiceSplit({ gross: "1500.00" })).toEqual(
      { ok: true, net: "1500.00", gross: "1500.00" });
  });
  it("splits 1500.00 at 5 per cent", () => {
    expect(marketingInvoiceSplit({ gross: "1500.00",
      tax: { rate: "5" } })).toMatchObject({ net: "1428.57",
      tax: { amount: "71.43" } });
  });
  it("refuses what is not money or a rate", () => {
    expect(marketingInvoiceSplit({ gross: "15" })).toMatchObject(
      { ok: false, code: "bad-money" });
    expect(marketingInvoiceSplit({ gross: "1.00", tax: { rate: "101" } }))
      .toMatchObject({ ok: false, code: "bad-rate" });
    expect(marketingInvoiceSplit({ gross: "1.00", tax: { rate: "x" } }))
      .toMatchObject({ ok: false, code: "bad-rate" });
  });
  it("is exact to the fil for any amount and rate", () => {
    fc.assert(fc.property(fc.integer({ min: 0, max: 99_999_999_999 }),
      fc.integer({ min: 0, max: 1_000_000 }), (g, r) => {
        const rate = `${Math.floor(r / 10_000)}.${String(r % 10_000)
          .padStart(4, "0")}`;
        const s: any = marketingInvoiceSplit({ gross: money(g),
          tax: { rate } });
        expect(s.ok).toBe(true);
        expect(fils(s.net) + fils(s.tax.amount)).toBe(g);
        const exact = (g * 1_000_000) / (1_000_000 + r);
        expect(Math.abs(fils(s.net) - exact)).toBeLessThanOrEqual(0.5);
      }));
  });
});

describe("month position", () => {
  const charge = (amount: string, refunds: string[] = [],
    state: any = "succeeded") => ({ amount, refunds, state });
  it("charged is the charge less its refunds", () => {
    const p: any = marketingMonthPosition({
      charges: [charge("1500.00", ["60.00", "40.00"])], delivered: ["19.84"],
      open: ["40.00"], dropped: ["10.00"] });
    expect(p).toMatchObject({ charged: "1400.00", spent: "19.84",
      reserved: "40.00", owed: "10.00", left: "1340.16" });
  });
  it("leaves out a pending or failed charge", () => {
    const p: any = marketingMonthPosition({ charges: [
      charge("50.00", [], "pending"), charge("60.00", [], "failed")],
    delivered: [], open: [], dropped: [] });
    expect(p.charged).toBe("0.00");
  });
  it("refuses a refund above the charge or a bad price", () => {
    expect(marketingMonthPosition({ charges: [charge("1.00", ["2.00"])],
      delivered: [], open: [], dropped: [] })).toMatchObject(
      { ok: false, code: "bad-money" });
    expect(marketingMonthPosition({ charges: [], delivered: ["x"],
      open: [], dropped: [] })).toMatchObject({ ok: false });
  });
  it("adds up: spent, reserved and left are the charged", () => {
    const m = fc.integer({ min: 0, max: 5_000_000 }).map(money);
    fc.assert(fc.property(fc.array(m, { maxLength: 6 }),
      fc.array(m, { maxLength: 6 }), fc.array(m, { maxLength: 6 }),
      m, (delivered, open, dropped, c) => {
        const p: any = marketingMonthPosition({ charges: [charge(c)],
          delivered, open, dropped });
        const sum = (xs: string[]) => xs.reduce((a, x) => a + fils(x), 0);
        const left = p.left.startsWith("-")
          ? -fils(p.left.slice(1)) : fils(p.left);
        expect(fils(p.spent) + fils(p.reserved) + left)
          .toBe(fils(p.charged));
        expect(fils(p.owed)).toBe(sum(dropped));
      }));
  });
  it("leaves left as it is whatever is owed", () => {
    const m = fc.integer({ min: 0, max: 5_000_000 }).map(money);
    fc.assert(fc.property(fc.array(m, { maxLength: 6 }),
      fc.array(m, { maxLength: 6 }), m, (dropped, open, c) => {
        const at = (d: string[]) => (marketingMonthPosition({
          charges: [charge(c)], delivered: [], open, dropped: d }) as any)
          .left;
        expect(at(dropped)).toBe(at([]));
      }));
  });
});

describe("ready to settle: a render is not a paid attempt", () => {
  const j = (state: string, at: string, stepKind?: string) =>
    ({ state, createdAt: at, stepKind });
  it("ignores a render that ended after the accepted job", () => {
    expect(marketingReadyToSettle({ state: "ready", jobs: [
      j("accepted", "2026-12-06T09:00:00Z", "generate"),
      j("succeeded", "2026-12-06T10:00:00Z", "render")] }))
      .toMatchObject({ ready: true, reason: "accepted" });
  });
  it("is not finished with renders alone", () => {
    expect(marketingReadyToSettle({ state: "ready", jobs: [
      j("succeeded", "2026-12-06T10:00:00Z", "render")] }))
      .toMatchObject({ ready: false, reason: "not-finished" });
  });
  it("still waits for a render that is running", () => {
    expect(marketingReadyToSettle({ state: "ready", jobs: [
      j("running", "2026-12-06T10:00:00Z", "render")] }))
      .toMatchObject({ ready: false, reason: "job-running" });
  });
  it("counts a paid step as before", () => {
    expect(marketingReadyToSettle({ state: "ready", jobs: [
      j("accepted", "2026-12-06T09:00:00Z", "generate"),
      j("rejected", "2026-12-06T10:00:00Z", "edit")] }))
      .toMatchObject({ ready: false, reason: "not-finished" });
  });
});

describe("ready to settle", () => {
  const j = (state: string, at = "2026-12-06T09:00:00Z") =>
    ({ state, createdAt: at });
  it("waits for a running job, even of a dropped piece", () => {
    for (const state of ["dropped", "in-production"]) {
      expect(marketingReadyToSettle({ state,
        jobs: [j("running")] })).toMatchObject(
        { ok: true, ready: false, reason: "job-running" });
    }
  });
  it("is ready when dropped, or when the last job is accepted", () => {
    expect(marketingReadyToSettle({ state: "dropped", jobs: [] }))
      .toMatchObject({ ready: true, reason: "dropped" });
    expect(marketingReadyToSettle({ state: "ready", jobs: [
      j("rejected", "2026-12-06T09:00:00Z"),
      j("accepted", "2026-12-06T10:00:00Z")] }))
      .toMatchObject({ ready: true, reason: "accepted" });
    expect(marketingReadyToSettle({ state: "ready", jobs: [
      j("accepted", "2026-12-06T09:00:00Z"),
      j("rejected", "2026-12-06T10:00:00Z")] }))
      .toMatchObject({ ready: false, reason: "not-finished" });
    expect(marketingReadyToSettle({ state: "ready", jobs: [] }))
      .toMatchObject({ ready: false });
    expect(marketingReadyToSettle({ state: 3 as never, jobs: [] }))
      .toMatchObject({ ok: false, code: "bad-state" });
  });
  it("is never ready with a queued or running job", () => {
    const st = fc.constantFrom("queued", "running", "accepted", "rejected",
      "failed");
    fc.assert(fc.property(fc.array(st, { maxLength: 6 }), (states) => {
      const r: any = marketingReadyToSettle({ state: "dropped",
        jobs: states.map((s, i) => j(s, `2026-12-06T09:0${i}:00Z`)) });
      const live = states.some((s) => s === "queued" || s === "running");
      expect(r.ready).toBe(!live);
    }));
  });
});

describe("days left", () => {
  it("counts to the last day of the period", () => {
    expect(marketingDaysLeft({ date: "2026-12-06", period: "2026-12" }))
      .toEqual({ ok: true, days: 25 });
    expect(marketingDaysLeft({ date: "2026-12-31", period: "2026-12" }))
      .toEqual({ ok: true, days: 0 });
    expect(marketingDaysLeft({ date: "2027-01-02", period: "2026-12" }))
      .toEqual({ ok: true, days: -2 });
  });
  it("refuses a bad date or period", () => {
    expect(marketingDaysLeft({ date: "soon", period: "2026-12" }))
      .toMatchObject({ ok: false, code: "bad-date" });
    expect(marketingDaysLeft({ date: "2026-12-06", period: "2026-13" }))
      .toMatchObject({ ok: false, code: "bad-date" });
  });
});

describe("refund room", () => {
  const room = (more: object) => marketingRefundRoom({ amount: "1500.00",
    refunds: [], ask: "100.00", ...more } as never);
  it("allows a part, then the rest, and says when it is the whole", () => {
    expect(room({})).toMatchObject({ ok: true, fits: true, full: false,
      room: "1500.00", unrecorded: "0.00" });
    expect(room({ refunds: ["100.00"], ask: "1400.00" })).toMatchObject(
      { fits: true, full: true, room: "1400.00" });
  });
  it("does not fit above the room or at zero", () => {
    expect(room({ refunds: ["1450.00"] })).toMatchObject({ fits: false });
    expect(room({ ask: "0.00" })).toMatchObject({ fits: false });
  });
  it("shows a refund the provider made and the store lacks", () => {
    expect(room({ providerRefunded: "100.00" })).toMatchObject(
      { ok: true, unrecorded: "100.00" });
    expect(room({ refunds: ["100.00"], providerRefunded: "50.00" }))
      .toMatchObject({ ok: false, code: "bad-money" });
    expect(room({ refunds: ["2000.00"] })).toMatchObject({ ok: false });
  });
});

describe("sum of money", () => {
  it("adds to the fil and refuses a bad amount", () => {
    expect(marketingSumMoney(["0.10", "0.20"])).toEqual(
      { ok: true, sum: "0.30" });
    expect(marketingSumMoney([])).toEqual({ ok: true, sum: "0.00" });
    expect(marketingSumMoney(["1"])).toMatchObject({ ok: false });
  });
  it("is the integer sum of fils", () => {
    fc.assert(fc.property(fc.array(fc.integer({ min: 0, max: 1e7 }),
      { maxLength: 20 }), (xs) => {
      const r: any = marketingSumMoney(xs.map(money));
      expect(fils(r.sum)).toBe(xs.reduce((a, b) => a + b, 0));
    }));
  });
});
