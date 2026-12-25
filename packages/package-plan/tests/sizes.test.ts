// A package holds 12 or 24 pieces everywhere (org/settled, 5dj): the
// plan's counts and mixes are the sold ones of org/packages.json.
import { describe, expect, it } from "vitest";
import book from "../../../org/packages.json";
import { BASE_MIX, POSTS } from "../src/mix";

describe("the two packages", () => {
  it("hold 12 and 24 pieces, no third size", () => {
    expect(Object.values(POSTS)).toEqual([12, 24]);
  });
  it("mix as the package book sells them", () => {
    const sold = book.packages.map(({ perPeriod: p }) => ({
      reel: p.cinematic, motion: p.motion, carousel: p.carousel,
      picture: p.static }));
    expect(Object.values(BASE_MIX)).toEqual(sold);
  });
});
