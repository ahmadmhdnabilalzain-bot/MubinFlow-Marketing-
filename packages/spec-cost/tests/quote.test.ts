import { describe, expect, it, vi } from "vitest";
import { marketingProposalPrice } from "../../engine/src/marketing";
import { costMonth, quotePieces, renderSheet } from "../src";
import { CAROUSEL, PICTURE, REEL, SET } from "./kit";

// the figures come from a frozen table: the real one holds none (5ca)
vi.mock("../../../org/prices.json", () =>
  import("../../engine/tests/marketing/frozen-prices.json"));

const rate = { aedPerUsd: "3.6725" } as never;
const quote = (set: typeof SET, specs = [REEL, CAROUSEL, PICTURE]) => {
  const m = costMonth(specs, set);
  const q = marketingProposalPrice({ rate, items: [{
    item: "social-package-1", pieces: quotePieces(m) }] });
  if (!q.ok) throw new Error(q.message);
  return { m, q };
};

describe("4fx: the engine quote reads the cost sheet", () => {
  it("quotes the sheet's own cost, never below it", () => {
    const { m, q } = quote(SET);
    const sheetFils = m.costAedMicros / 1e6 * 100;
    expect(q.costFils).toBeGreaterThanOrEqual(Math.floor(sheetFils));
    expect(q.costFils).toBeLessThanOrEqual(Math.ceil(sheetFils) + 3);
    expect(q.costFils).toBeGreaterThan(0);
    expect(renderSheet(m)).toContain("month: cost");
  });
  it("moves when a line of the sheet moves", () => {
    const cheap = quote(SET).q.costFils;
    const dear = quote({ ...SET, hourlyRateAed: 1200 }).q.costFils;
    expect(dear).toBeGreaterThan(cheap);
    expect(quote(SET, [REEL]).q.costFils)
      .toBeLessThan(quote(SET, [REEL, REEL]).q.costFils);
  });
  it("carries every piece of the sheet, one for one", () => {
    const m = costMonth([REEL, CAROUSEL], SET);
    expect(quotePieces(m).map((p) => p.id))
      .toEqual(m.pieces.map((p) => p.id));
  });
});
