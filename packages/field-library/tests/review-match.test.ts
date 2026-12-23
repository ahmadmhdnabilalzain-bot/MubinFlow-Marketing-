// A short activity word is a word, not any run of letters: "ent" is not
// in "rental", "bar" is not in "barber", "rak" is not in "Barakat".
import { describe, expect, it } from "vitest";
import { matchLicence } from "../src/match";

const read = (activity: string, place = "Dubai") => {
  const m = matchLicence([activity], place);
  return { m, all: [m.leafId, ...m.alternatives],
    why: m.reasons.join(" ") };
};

describe("review-match", () => {
  it.each([["Car rental", "ent-cardio"], ["Recruitment", "ent-cardio"],
    ["Public relations", "bar-lounge"], ["Gents barber", "bar-lounge"],
    ["Spare parts", "spa"], ["Taxi service", "audit-tax"]])(
    "%s is not read as %s", (activity, wrong) => {
      expect(read(activity).all).not.toContain(wrong);
    });
  it("does not find Ras Al Khaimah inside a longer name", () => {
    const m = matchLicence(["Bakery"], "Al Barakah street");
    expect(m.cityId).toBeNull();
  });
  it("still reads the short words and the stems it should", () => {
    expect(read("ENT clinic").all).toContain("ent-cardio");
    expect(read("Spa and massage").m.leafId).toBe("spa");
    expect(read("Orthodontics").all).toContain("dental-ortho");
    expect(matchLicence(["Bakery"], "RAK").cityId).toBe("ras-al-khaimah");
  });
});
