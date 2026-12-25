// The files the paid ads need: the client's own, checked against what
// each platform's page states, before any money is taken.
import { describe, expect, it } from "vitest";
import { ADS_MEDIA, MarketingFilePurpose, adsFileUnfit,
  adsMediaRefusal, type AdsFile } from "../src/index";

const MB = 1024 * 1024;
const still = (o: Partial<AdsFile> = {}): AdsFile => ({ type: "png",
  width: 1080, height: 1920, bytes: MB, ...o });
const film = (o: Partial<AdsFile> = {}): AdsFile => ({ type: "mp4",
  width: 1080, height: 1920, bytes: 9 * MB, seconds: 15, ...o });

describe("the ad file rules", () => {
  it("has its own purpose in the intake", () => {
    expect(MarketingFilePurpose.parse("ad-media")).toBe("ad-media");
  });
  it("names the six platforms that need a file, each with a page", () => {
    expect(Object.keys(ADS_MEDIA).sort())
      .toEqual(["linkedin", "meta", "reddit", "snapchat", "tiktok", "youtube"]);
    for (const r of Object.values(ADS_MEDIA)) {
      expect(r.source).toMatch(/^docs\.zernio\.com\/platforms\/\w/);
    }
  });
  it("holds Snapchat to 9:16 and a 5 MB picture", () => {
    expect(adsFileUnfit("snapchat", still())).toBeUndefined();
    expect(adsFileUnfit("snapchat", still({ width: 1920, height: 1080 })))
      .toContain("9:16");
    expect(adsFileUnfit("snapchat", still({ bytes: 6 * MB })))
      .toContain("5 MB");
  });
  it("takes only a tall film of 5 to 60 seconds for TikTok", () => {
    expect(adsFileUnfit("tiktok", film())).toBeUndefined();
    expect(adsFileUnfit("tiktok", still())).toContain("film");
    expect(adsFileUnfit("tiktok", film({ seconds: 3 })))
      .toContain("5 to 60 seconds");
    expect(adsFileUnfit("tiktok", film({ width: 540, height: 960 })))
      .toContain("720");
  });
  it("holds LinkedIn to a 5 MB picture or an MP4, Reddit to a picture",
    () => {
      expect(adsFileUnfit("linkedin", film({ type: "mov" })))
        .toContain("MP4");
      expect(adsFileUnfit("linkedin", still({ bytes: 6 * MB })))
        .toContain("5 MB");
      expect(adsFileUnfit("reddit", film())).toContain("picture");
      expect(adsFileUnfit("meta", still({ bytes: 31 * MB })))
        .toContain("30 MB");
    });
});

describe("before payment", () => {
  it("names every ticked platform with no usable file", () => {
    const why = adsMediaRefusal(["meta", "tiktok", "x", "google"],
      [still()]);
    expect(why).toContain("TikTok");
    expect(why).not.toMatch(/Meta|Google|X:/);
  });
  it("is met by one file for each need", () => {
    expect(adsMediaRefusal(["meta", "tiktok"], [film()])).toBeUndefined();
    expect(adsMediaRefusal(["x", "google"], [])).toBeUndefined();
    expect(adsMediaRefusal(["meta"], [])).toContain("Meta");
  });
});
