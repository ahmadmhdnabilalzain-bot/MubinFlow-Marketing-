// A package holds 16 or 30 pieces everywhere (org/settled, 4wn): the
// plan's counts and mixes are the sold ones of org/packages.json.
import { describe, expect, it } from "vitest";
import book from "../../../org/packages.json";
import { BASE_MIX, POSTS } from "../src/mix";

describe("the two packages", () => {
  it("hold 16 and 30 pieces, no third size", () => {
    expect(Object.values(POSTS)).toEqual([16, 30]);
  });
  it("mix as the package book sells them", () => {
    const sold = book.packages.map(({ perPeriod: p }) => ({
      reel: p.cinematic, motion: p.motion, carousel: p.carousel,
      picture: p.static }));
    expect(Object.values(BASE_MIX)).toEqual(sold);
  });
});
