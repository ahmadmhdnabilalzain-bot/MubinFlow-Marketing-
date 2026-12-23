// A short activity or city word is a whole word, never a piece of
// another one.
import { describe, expect, it } from "vitest";
import { matchLicence } from "../src/match";

const leafOf = (a: string) => {
  const m = matchLicence([a], "Dubai");
  return [m.leafId, ...m.alternatives];
};

describe("activity words", () => {
  it.each([
    ["Rent a car", "ent-cardio"], ["Events management", "ent-cardio"],
    ["Public relations consultancy", "bar-lounge"],
    ["Barber shop for men", "bar-lounge"],
    ["Spare parts trading", "spa"], ["Cloud kitchen", "perfume"],
    ["Taxi services", "audit-tax"],
  ])("%s is not read as %s", (activity, leaf) => {
    expect(leafOf(activity)).not.toContain(leaf);
  });
  it.each([["Cafes", "cafe"], ["Ladies spa", "spa"],
    ["Cakes and sweets", "patisserie"]])("%s still finds %s",
    (activity, leaf) => { expect(leafOf(activity)).toContain(leaf); });
});

describe("city words", () => {
  it("does not find Ras Al Khaimah inside another word", () => {
    expect(matchLicence(["Cafe"], "Karak Street").cityId).toBeNull();
    expect(matchLicence(["Cafe"], "Al Nakheel, RAK").cityId)
      .toBe("ras-al-khaimah");
  });
});
