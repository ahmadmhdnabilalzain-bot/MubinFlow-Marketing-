// Third-language copy (4rk, 5bf): reviewers get an English gloss, and a
// promise of reach is refused in that language too.
import { describe, expect, it } from "vitest";
import { marketingReachPromises } from "../src";
import {
  MarketingCopyDeliverable,
} from "../src/marketing-art-copy-deliverable";
import { loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("copy-deliverable");

describe("body words in a third language", () => {
  const french = withPath(good, "body.assets.1.language", "fr");
  const words = "body.assets.1.body.0";
  it("need an English gloss", () => {
    const bare = withPath(french, `${words}.gloss`, undefined);
    const paths = (v: unknown) => MarketingCopyDeliverable.safeParse(v)
      .error?.issues.map((i) => i.path.join(".")) ?? [];
    expect(paths(bare)).toContain(`${words}.gloss`);
    expect(paths(french)).not.toContain(`${words}.gloss`);
  });
});

describe("a promise of reach", () => {
  it.each([
    ["French", "Cette vidéo va devenir virale"],
    ["French views", "Des vues garanties dès demain"],
    ["Hindi", "यह वीडियो वायरल होगा"],
    ["Urdu", "یہ ویڈیو وائرل ہوگی"],
    ["Russian", "Это видео станет вирусным"],
    ["Chinese", "保证爆红"],
    ["Tagalog", "Siguradong magba-viral ito"],
  ])("is caught in %s", (_l, hook) => {
    expect(marketingReachPromises(hook)).not.toEqual([]);
  });
  it.each(["Du pain frais ce matin", "आज ताज़ी रोटी", "آج تازہ روٹی",
    "Свежий хлеб сегодня", "今天的新鲜面包", "Sariwang tinapay ngayon"])(
    "is not read into %s", (hook) => {
      expect(marketingReachPromises(hook)).toEqual([]);
    });
});
