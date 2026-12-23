// TikTok takes fixed age bands: a plan whose range was widened by them
// says so.
import { describe, expect, it } from "vitest";
import { widenedAges } from "../src/ads-plan";

const aud = (ageMin?: number, ageMax?: number, name = "Dubai") =>
  ({ name, targeting: { ageMin, ageMax } }) as never;

describe("an age range", () => {
  it.each([[21, 40, "21 to 40", "18 to 44"],
    [25, 50, "25 to 50", "25 to 54"],
    [30, undefined, "30 and over", "25 and over"],
    [undefined, 30, "18 to 30", "18 to 34"]])(
    "%s to %s is said to be widened", (lo, hi, asked, sent) => {
      expect(widenedAges([aud(lo as number, hi as number)])).toEqual([
        `audience "Dubai": ages ${asked} were widened to ${sent}, the `
        + "bands TikTok takes"]);
    });
  it.each([[18, 24], [25, 44], [55, undefined], [undefined, undefined],
    [35, 100]])("%s to %s is sent as asked", (lo, hi) => {
    expect(widenedAges([aud(lo, hi)])).toEqual([]);
  });
});
