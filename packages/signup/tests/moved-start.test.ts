// A client plans a start in set-up; the study and their answers take
// days; by payment that day is over and they pay for a later one. The
// work filed under the planned period must not wait for a payment.
import { describe, expect, it } from "vitest";
import type { Book } from "../src/book";
import { maySpend } from "../src/gate";

const PLANNED = "2026-12-01-30d";
const order = (start: string, state = "paid", tier = "standard") => ({
  id: start, client: "c", tier, state,
  period: { start, end: start, days: 30 } });
const book = (...o: object[]) =>
  ({ orders: async () => o }) as unknown as Book;
const ask = async (b: Book, period = PLANNED) =>
  (await maySpend(b, "c", period)).ok;

describe("a start moved later at payment", () => {
  it("pays for the work of the period it was planned as", async () => {
    expect(await ask(book(order("2026-12-10")))).toBe(true);
    expect(await ask(book(order("2026-12-10")), "2026-12-10-30d"))
      .toBe(true);
  });
  it("covers nothing else", async () => {
    // an earlier period, one after the planned days, a study fee
    for (const o of [order("2026-11-20"), order("2026-12-31"),
      order("2026-12-10", "paid", "study"),
      order("2026-12-10", "awaiting-payment")]) {
      expect(await ask(book(o))).toBe(false);
    }
  });
  it("leaves a planned period with its own order to that order",
    async () => {
      expect(await ask(book(order("2026-12-01", "awaiting-payment"),
        order("2026-12-10")))).toBe(false);
    });
});
