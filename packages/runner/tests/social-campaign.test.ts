// The idea of a piece reaches the seams whole, however it was sent.
import { expect, it } from "vitest";
import { CAMPAIGN, Campaign } from "../src/social-campaign";

it("reads the idea as an object, as its text, or as plain words", () => {
  const c = { idea: "A Friday call", scene: { who: "an owner" } };
  expect(Campaign.parse(c)).toEqual(c);
  expect(Campaign.parse(JSON.stringify(c))).toEqual(c);
  expect(Campaign.parse("A Friday call")).toEqual({ idea:
    "A Friday call" });
  expect(Campaign.parse(undefined)).toBeUndefined();
  expect(CAMPAIGN.required).toContain("scene");
});
