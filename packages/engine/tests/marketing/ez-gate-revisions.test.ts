// LEDGER 4ez, steps 11 and 12: nothing spends and no preview shows
// until the order is paid; each piece has one minor revision, and a
// full rework is allowed once, for at most 25% of the pieces.
import { describe, expect, it } from "vitest";
import {
  decideRevision, maySpend, orderPaid, previewsShown, reworkAllowance,
  type RevisionState,
} from "../../src/marketing";

const full = (n: number) => Array.from({ length: n }, (_, i) =>
  ({ piece: `p${i}`, kind: "full" as const }));
const st = (pieces: number, used: RevisionState["used"] = []) =>
  ({ pieces, used });

describe("4ez step 11: pay, then previews", () => {
  it("4ez: an unpaid or unknown period spends nothing and shows "
    + "no preview", () => {
    for (const m of [null, { period: "k", paid: false }]) {
      expect(maySpend(m, true).ok).toBe(false);
      expect(previewsShown(m)).toBe(false);
    }
    expect(maySpend({ period: "k", paid: true }, true).ok).toBe(true);
  });
  it("4ez: an order counts only by its own payment", () => {
    const orders = [{ id: "a", paid: true }, { id: "b", paid: false }];
    expect(orderPaid("a", orders).ok).toBe(true);
    expect(orderPaid("b", orders).ok).toBe(false);
    expect(orderPaid(undefined, orders).ok).toBe(false);
  });
});

describe("4ez step 12: revisions", () => {
  it("4qr: every piece has two revision rounds, not three", () => {
    const m = { piece: "p1", kind: "minor" as const };
    expect(decideRevision(st(9, [m]), "p2", "minor").ok).toBe(true);
    expect(decideRevision(st(9, [m]), "p1", "minor").ok).toBe(true);
    expect(decideRevision(st(9, [m, m]), "p1", "minor").ok).toBe(false);
  });
  it("4ez: a full rework is for at most 25% of the pieces, once "
    + "each", () => {
    expect(reworkAllowance(8)).toBe(2);
    expect(reworkAllowance(9)).toBe(2);
    expect(decideRevision(st(8, full(1)), "p9", "full").ok).toBe(true);
    expect(decideRevision(st(8, full(2)), "p9", "full").ok).toBe(false);
    expect(decideRevision(st(8, full(1)), "p0", "full").ok).toBe(false);
  });
});
