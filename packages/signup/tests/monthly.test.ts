import { describe, expect, it } from "vitest";
import {
  choiceFor, isMonthly, monthEnd, monthPeriod, nextMonthPeriod,
  periodOfChoice,
} from "../src/period";
import { marketingPriceTableOf } from "../src";
import { keyOf, payByEvent, signedUp, world } from "./kit";

// LEDGER 4uo, 4nr, 4no, 4ro: the two social services are sold by the
// month, a month in full paid in advance; a renewal is a new order,
// never a refund or a credit; other services keep their day count.
// The prices here are test prices, except the content packages (4vf).
const PRICES = marketingPriceTableOf({
  "organic-social-1": "5000.00", "organic-social-2": "8000.00",
  "paid-social": "900.00", website: "2500.00" });
const pick = async (w: ReturnType<typeof world>, o: { id: string;
  client: string }, pkg: 1 | 2) => {
  const kept = (await w.book.order(o.client, o.id))!;
  await w.book.saveOrder({ ...kept, package: pkg });
};

describe("a month runs to the day before the same day next month", () => {
  it("is 31 days from 20 December, 28 from 20 February", () => {
    expect(monthPeriod("2026-12-20")).toEqual(
      { start: "2026-12-20", end: "2027-01-19", days: 31 });
    expect(monthPeriod("2027-02-20")).toEqual(
      { start: "2027-02-20", end: "2027-03-19", days: 28 });
  });
  it("is the calendar month from the first, leap years kept", () => {
    expect(monthEnd("2026-12-01")).toBe("2026-12-31");
    expect(monthEnd("2028-02-01")).toBe("2028-02-29");
    expect(monthEnd("2027-02-01")).toBe("2027-02-28");
  });
  it("ends on the last day of a shorter next month", () => {
    expect(monthEnd("2027-01-31")).toBe("2027-02-28");
    expect(monthEnd("2027-01-29")).toBe("2027-02-28");
    expect(monthEnd("2028-01-30")).toBe("2028-02-29");
    expect(monthEnd("2026-12-31")).toBe("2027-01-30");
  });
  it("is refused for a day that is no date", () => {
    expect(monthPeriod("2026-02-30")).toBeNull();
    expect(monthPeriod("soon")).toBeNull();
  });
  it("follows on the day after it ends, whole months apart", () => {
    const a = monthPeriod("2026-12-20")!;
    const b = nextMonthPeriod(a)!;
    expect(b).toEqual({ start: "2027-01-20", end: "2027-02-19",
      days: 31 });
    expect(nextMonthPeriod(b)).toMatchObject(
      { start: "2027-02-20", days: 28 });
  });
});

describe("which services are sold by the month", () => {
  it("is the two social services, and no other", () => {
    expect(isMonthly("organic-social")).toBe(true);
    expect(isMonthly("paid-social")).toBe(true);
    for (const s of ["website", "logo-identity", "search-optimisation",
      undefined]) expect(isMonthly(s)).toBe(false);
  });
  it("gives a month choice to them, the client's days to the rest",
    () => {
      expect(choiceFor("organic-social", "2026-12-20", 10))
        .toEqual({ start: "2026-12-20", month: true });
      expect(choiceFor("website", "2026-12-20", 45))
        .toEqual({ start: "2026-12-20", days: 45 });
      expect(choiceFor("website", "2026-12-20")).toBeNull();
      expect(periodOfChoice({ start: "2026-12-20", days: 45 }))
        .toMatchObject({ end: "2027-02-02", days: 45 });
    });
});

describe("a month is taken in full in advance", () => {
  for (const service of ["organic-social", "paid-social"]) {
    it(`orders ${service} for the whole month, unpaid until paid`,
      async () => {
        const w = world({ prices: PRICES, paymentsOn: true });
        const { client } = await signedUp(w);
        const choice = choiceFor(service, "2026-12-20")!;
        const o = await w.flow.choose(client, "standard", choice, service);
        if (!o.ok) throw new Error(o.message);
        expect(o.order.period).toEqual(
          { start: "2026-12-20", end: "2027-01-19", days: 31 });
        expect(o.order.state).toBe("awaiting-payment");
        expect(o.order.creditFils).toBe(0);
        if (service === "organic-social") await pick(w, o.order, 1);
        w.brief.confirmed = true;
        await payByEvent(w, client, o.order.id);
        const kept = await w.book.order(client, o.order.id);
        expect(kept?.state).toBe("paid");
        expect(kept?.creditFils).toBe(0);
      });
  }
});

describe("a renewal opens a new order (4no)", () => {
  it("is a new order for the next month; the paid one is left whole",
    async () => {
      const w = world({ prices: PRICES, paymentsOn: true });
      const { client } = await signedUp(w);
      const first = await w.flow.choose(client, "standard",
        choiceFor("organic-social", "2026-12-20")!, "organic-social");
      if (!first.ok) throw new Error(first.message);
      await pick(w, first.order, 2);
      w.brief.confirmed = true;
      await payByEvent(w, client, first.order.id);
      const paidFirst = (await w.book.order(client, first.order.id))!;
      const next = nextMonthPeriod(paidFirst.period)!;
      const again = await w.flow.choose(client, "standard",
        { start: next.start, month: true }, "organic-social");
      if (!again.ok) throw new Error(again.message);
      expect(again.order.id).not.toBe(first.order.id);
      expect(keyOf(again.order)).toBe("2027-01-20-31d");
      expect(again.order.state).toBe("awaiting-payment");
      expect(again.order.creditFils).toBe(0);
      // the renewal takes the package of the first month (4vf)
      expect(again.order.package).toBe(2);
      const left = (await w.book.order(client, first.order.id))!;
      expect(left).toEqual(paidFirst);
    });
  it("has no call that gives money back or credit", () => {
    const w = world();
    const names = Object.keys(w.flow);
    expect(names.filter((n) => /refund|credit|reverse|giveback/i
      .test(n))).toEqual([]);
  });
});

describe("other services keep their day count (4nr)", () => {
  it("orders a website for the days the client chose", async () => {
    const w = world({ prices: PRICES, paymentsOn: true });
    const { client } = await signedUp(w);
    const choice = choiceFor("website", "2026-12-20", 45)!;
    const o = await w.flow.choose(client, "standard", choice, "website");
    if (!o.ok) throw new Error(o.message);
    expect(o.order.period).toEqual(
      { start: "2026-12-20", end: "2027-02-02", days: 45 });
  });
});
