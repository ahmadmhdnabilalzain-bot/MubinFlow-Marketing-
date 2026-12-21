import { describe, expect, it } from "vitest";
import { paymentRecord } from "../src/callback";

const at = "2026-12-07T09:00:00.000Z";
describe("paymentRecord: only a sum above nothing is paid", () => {
  it("marks a real amount paid", () => {
    expect(paymentRecord("o1", { id: "e1", amountFils: 100 }, at).paid)
      .toBe(true);
  });
  it.each([0, -1, -5000, Number.NaN])("does not mark %s paid", (n) => {
    expect(paymentRecord("o1", { id: "e1", amountFils: n }, at).paid)
      .toBe(false);
  });
});
