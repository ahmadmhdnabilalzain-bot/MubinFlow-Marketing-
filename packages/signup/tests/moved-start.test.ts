// A client plans a start in set-up; by payment that day is over and they
// pay for a later one. The order keeps the plan it was made from, and
// one payment opens that one key and no other.
import { describe, expect, it } from "vitest";
import type { Book } from "../src/book";
import { maySpend } from "../src/gate";

const PLANNED = "2026-12-01-30d", PAID = "2026-12-10-30d";
const order = (start: string, more = {}) => ({ id: start, client: "c",
  tier: "standard", state: "paid",
  period: { start, end: start, days: 30 }, ...more });
const book = (...o: object[]) =>
  ({ orders: async () => o }) as unknown as Book;
const ask = async (b: Book, period: string) =>
  (await maySpend(b, "c", period)).ok;

describe("one payment, one period's work", () => {
  it("moved at payment: the planned key, not the paid dates", async () => {
    const b = book(order("2026-12-10", { planned: PLANNED }));
    expect(await ask(b, PLANNED)).toBe(true);
    expect(await ask(b, PAID)).toBe(false);
  });
  it("set up again, then paid: the new key, not the old", async () => {
    const b = book(order("2026-12-10"));
    expect(await ask(b, PAID)).toBe(true);
    expect(await ask(b, PLANNED)).toBe(false);
  });
  it("opens nothing while unpaid", async () => {
    expect(await ask(book(order("2026-12-10", { planned: PLANNED,
      state: "awaiting-payment" })), PLANNED)).toBe(false);
  });
});
