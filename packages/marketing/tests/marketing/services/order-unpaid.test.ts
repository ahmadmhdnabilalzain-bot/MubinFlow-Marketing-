// What counts as a client's order for a piece: a paid one running on its
// date, of its service. An ended order counts only for its own time.
import { describe, expect, it } from "vitest";
import {
  marketingClientOrders, marketingSameOrder,
} from "../../../src/marketing/services/order-of";
import { CLIENT, fakeStore, J1, J2 } from "./fake-kit";

const DEC = "2026-12-01-31d", JAN = "2027-01-01-31d";
const MAR = "2027-03-01-31d";
type Bought = { job: string; service?: string; period?: string;
  state?: string; paidAt?: string; closed?: string; next?: string };

const read = (bought: Bought[]) => marketingClientOrders(fakeStore({
  job: bought.map((b) => ({ number: b.job, order: `o-${b.job}` })),
  "signup-order": bought.map((b) => ({ id: `o-${b.job}`,
    state: b.state ?? "paid", service: b.service ?? "organic-social",
    planned: b.period ?? DEC, paidAt: b.paidAt ?? "2026-11-20T00:00:00Z",
    ...(b.next ? { replacedBy: `o-${b.next}` } : {}) })),
  "job-history": bought.flatMap((b) => b.closed ? [{ jobNumber: b.job,
    seq: 2, kind: "closed", at: `${b.closed}T00:00:00Z` }] : []) }), CLIENT);

const site = { service: "website" };
const live: Bought[] = [{ job: J1, ...site, closed: "2026-12-10",
  paidAt: "2026-11-01T00:00:00Z" },
{ job: J2, ...site, paidAt: "2026-12-20T00:00:00Z" }];

// [case, orders, the piece's period, who asks, the answer]
const CASES: [string, Bought[], string | undefined, string, string][] = [
  ["live and closed: today's is the live one's", live, JAN, J2, "yes"],
  ["live and closed: its own time is the closed one's", live,
    "2026-11-05-1d", J1, "yes"],
  ["live and closed: never the other's time", live,
    "2026-11-05-1d", J2, "unknown"],
  ["paid and unpaid: the paid one",
    [{ job: J1 }, { job: J2, state: "awaiting-payment" }], DEC, J1, "yes"],
  ["renewal: before the change", [{ job: J1, ...site, next: J2 },
    { job: J2, ...site, paidAt: "2027-01-05T00:00:00Z" }], DEC, J1, "yes"],
  ["renewal: after the change", [{ job: J1, ...site, next: J2 },
    { job: J2, ...site, paidAt: "2027-01-05T00:00:00Z" }],
  "2027-02-01-28d", J2, "yes"],
  ["two services", [{ job: J1 }, { job: J2, service: "paid-social" }],
    DEC, J1, "yes"],
  ["two of one service at once: held", [{ job: J1 }, { job: J2 }],
    DEC, J1, "unknown"],
  ["no order at that date: held", [{ job: J1 }], MAR, J1, "unknown"],
  ["no date, one order: that one", [{ job: J1 }], undefined, J1, "yes"],
  ["no date, live and closed: held", live, undefined, J2, "unknown"],
];

describe("the client's orders for a piece", () => {
  it.each(CASES)("%s", async (_n, bought, period, asks, answer) => {
    const piece = { period, envelope: { artifact: "content-calendar" } };
    const orders = await read(bought);
    // the website rows are asked of no service: they are not a calendar
    const got = bought[0]!.service === "website"
      ? marketingSameOrder({ period }, { jobNumber: asks }, orders)
      : marketingSameOrder(piece, { jobNumber: asks }, orders);
    expect(got).toBe(answer);
  });
});
