// LEDGER 4wz: the ads report shows, per platform, the cost of each
// result and, from the client's recorded paths and values, each
// platform's credit by Markov with Shapley beside it and the dirhams
// credited for each dirham spent. Nothing is invented: what is missing
// reads "not recorded". It claims no cause.
import { describe, expect, it } from "vitest";
import type { Journey } from "@payroll/marketing-attribution";
import { attributeSafe, platformFigures } from "../src/ads-roi-return";
import { roiWords } from "../src/ads-roi-words";
import type { RoiBlock } from "../src/ads-roi";

const BAD = new RegExp("brought|returned|paid for|paid back|proven|roi|"
  + "guarantee|because of|thanks to|fee|price|best|winning|cost", "i");
const rows = [{ platform: "meta", now: { spendAed: 1480, results: 12 } },
  { platform: "tiktok", now: { spendAed: 1390, results: 0 } }];
const won = (...path: string[]): Journey => ({ path, converted: true });
const paths: Journey[] = [
  ...Array.from({ length: 6 }, () => won("meta", "tiktok")),
  ...Array.from({ length: 4 }, () => won("tiktok")),
  won("meta"), { path: ["meta"], converted: false }];

const block = (o: Partial<RoiBlock> = {}) => ({ state: "enough" as const,
  from: "2026-12-02", to: "2026-12-31", purchases: 3, enquiries: 0,
  valueAed: 12000, enquiryValueAed: null, otherCurrency: 0, left: 0,
  platformResults: 12, paths: 11, share: [], recordFrom: "2027-01-03",
  platforms: platformFigures(rows, attributeSafe(paths, ["meta", "tiktok"]),
    12000), ...o });

describe("cost of each result, per platform", () => {
  it("divides the spend by the results each platform shows", () => {
    const f = platformFigures(rows, null, null);
    expect(f[0]).toMatchObject({ platform: "meta", costPerResultAed: 123.33 });
    expect(f[1]!.costPerResultAed).toBeNull(); // no result: no division
  });
  it("says it in the report, whatever the records hold", () => {
    const w = roiWords(block({ state: "none", platforms:
      platformFigures(rows, null, null) }));
    expect(w.en).toContain("Facebook and Instagram: AED 123 for each "
      + "result (AED 1,480 spent, 12 results)");
    expect(w.en).toContain("TikTok: AED 1,390 spent and no result shown, so "
      + "there is nothing to divide by");
    expect(w.en).not.toMatch(BAD);
  });
});

describe("credit by Markov and Shapley, and per dirham spent", () => {
  it("gives each platform both shares and a range of value credited", () => {
    const f = platformFigures(rows, attributeSafe(paths, ["meta", "tiktok"]),
      12000);
    const meta = f[0]!;
    expect(meta.markov).not.toBeNull();
    expect(meta.shapley).not.toBeNull();
    const lo = Math.min(meta.markov!, meta.shapley!);
    // the range is the shares of the recorded value over the spend
    expect(meta.returnPerAed!.low).toBeGreaterThanOrEqual(
      Math.round((lo - 1) / 100 * 12000 / 1480 * 100) / 100);
    expect(meta.returnPerAed!.low).toBeLessThanOrEqual(
      meta.returnPerAed!.high);
    const w = roiWords(block());
    expect(w.en).toMatch(new RegExp("Facebook and Instagram: about \\d+% by "
      + "Markov and \\d+% by Shapley, which credits it with about AED "
      + "[\\d.]+ to [\\d.]+ of your recorded value for each dirham spent "
      + "\\(our estimate\\)"));
    expect(w.en).toContain("not what caused the sale or enquiry");
    expect(w.en).not.toMatch(BAD);
  });
  it("says not recorded when no value is recorded", () => {
    const f = platformFigures(rows, attributeSafe(paths, ["meta", "tiktok"]),
      null);
    expect(f.every((x) => x.returnPerAed === null)).toBe(true);
    const w = roiWords(block({ valueAed: null, platforms: f }));
    expect(w.en).toContain("credit for each dirham spent is not recorded");
    expect(w.en).not.toMatch(/of your recorded value for each dirham/);
  });
  it("says not recorded when there are too few paths", () => {
    const f = platformFigures(rows, null, 12000);
    expect(f.every((x) => x.markov === null && x.returnPerAed === null))
      .toBe(true);
    const w = roiWords(block({ paths: 4, platforms: f }));
    expect(w.en).toContain("Credit for each platform is not recorded");
  });
  it("gives no return where nothing was spent", () => {
    const f = platformFigures([{ platform: "meta", now: { spendAed: 0,
      results: 0 } }], attributeSafe(paths, ["meta", "tiktok"]), 12000);
    expect(f[0]!.returnPerAed).toBeNull();
  });
});

describe("more than 14 channels", () => {
  it("folds the places that are not ours, so Shapley never fails", () => {
    const many = Array.from({ length: 16 }, (_, i) => `c${i}`);
    const js: Journey[] = [...many.map((c) => won("meta", c)),
      ...many.map((c) => won(c))];
    const rep = attributeSafe(js, ["meta"]);
    expect(Object.keys(rep.methods.shapley).sort()).toEqual(["meta",
      "other"]);
    expect(rep.conversions).toBe(32);
  });
});
