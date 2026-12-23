import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  marketingDaysLeft, marketingInvoiceSplit, marketingPeriodPosition,
  marketingReadyToSettle, marketingSumMoney,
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
  const charge = (amount: string, state: any = "succeeded") =>
    ({ amount, state });
  it("charged is the charge: nothing is given back", () => {
    const p: any = marketingPeriodPosition({
      charges: [charge("1500.00")], delivered: ["19.84"],
      open: ["40.00"], dropped: ["10.00"] });
    expect(p).toMatchObject({ charged: "1500.00", spent: "19.84",
      reserved: "40.00", owed: "10.00", left: "1440.16" });
  });
  it("leaves out a pending or failed charge", () => {
    const p: any = marketingPeriodPosition({ charges: [
      charge("50.00", "pending"), charge("60.00", "failed")],
    delivered: [], open: [], dropped: [] });
    expect(p.charged).toBe("0.00");
  });
  it("refuses a bad charge or a bad price", () => {
    expect(marketingPeriodPosition({ charges: [charge("x")],
      delivered: [], open: [], dropped: [] })).toMatchObject(
      { ok: false, code: "bad-money" });
    expect(marketingPeriodPosition({ charges: [], delivered: ["x"],
      open: [], dropped: [] })).toMatchObject({ ok: false });
  });
  it("adds up: spent, reserved and left are the charged", () => {
    const m = fc.integer({ min: 0, max: 5_000_000 }).map(money);
    fc.assert(fc.property(fc.array(m, { maxLength: 6 }),
      fc.array(m, { maxLength: 6 }), fc.array(m, { maxLength: 6 }),
      m, (delivered, open, dropped, c) => {
        const p: any = marketingPeriodPosition({ charges: [charge(c)],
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
        const at = (d: string[]) => (marketingPeriodPosition({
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
    expect(marketingDaysLeft({ date: "2026-12-06", period: "2026-12-01-31d" }))
      .toEqual({ ok: true, days: 25 });
    expect(marketingDaysLeft({ date: "2026-12-31", period: "2026-12-01-31d" }))
      .toEqual({ ok: true, days: 0 });
    expect(marketingDaysLeft({ date: "2027-01-02", period: "2026-12-01-31d" }))
      .toEqual({ ok: true, days: -2 });
  });
  it("refuses a bad date or period", () => {
    expect(marketingDaysLeft({ date: "soon", period: "2026-12-01-31d" }))
      .toMatchObject({ ok: false, code: "bad-date" });
    expect(marketingDaysLeft({ date: "2026-12-06", period: "2026-12" }))
      .toMatchObject({ ok: false, code: "bad-date" });
  });
  it("refuses a day that is not on the calendar", () => {
    for (const date of ["2026-02-30", "2026-13-01", "2026-04-31",
      "2027-02-29", "2026-00-10"]) {
      expect(marketingDaysLeft({ date, period: "2026-12-01-31d" }))
        .toMatchObject({ ok: false, code: "bad-date" });
    }
    expect(marketingDaysLeft({ date: "2028-02-29", period: "2028-02-01-29d" }))
      .toMatchObject({ ok: true });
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
