import { describe, expect, it } from "vitest";
import { MarketingConceptCard } from "../src";

describe("concept card ids", () => {
  it("accepts a second-round id as the drafting code makes it", () => {
    const id = MarketingConceptCard.shape.id;
    expect(id.safeParse("card-p2-1").success).toBe(true);
    expect(id.safeParse("card-p-1").success).toBe(true);
    expect(id.safeParse("card-p22-1").success).toBe(false);
  });
});
