import { describe, expect, it } from "vitest";
import { MarketingBusinessKit } from "../src/marketing-art-business-kit";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("business-kit");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingBusinessKit, withPath(good, p, v));

describe("business-kit", () => {
  it("accepts the pack's example", () => {
    const r = MarketingBusinessKit.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["no item", "body.items", []],
    ["an edition that is not listed", "body.items.0.edition", "french"],
    ["a quantity of zero", "body.items.0.quantity", 0],
    ["a proof that is neither pass nor pending", "body.proofs.0.result",
      "done"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it("every item has a proof row", () => {
    expect(path("body.items.0.item", "Roll-up banner"))
      .toBe("body.items.0.item");
  });
});
