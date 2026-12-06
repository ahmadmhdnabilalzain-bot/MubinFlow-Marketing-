import { describe, expect, it } from "vitest";
import { MarketingMediaAsset } from "../src/marketing-product-asset";
import { withPath } from "./marketing-fixture";
import { checkRecord, issuePath, product } from "./marketing-product-fixture";

const POST = { platformPostId: "ig-1", publishedOn: "2026-12-08" };
const published = () => {
  const a = product("media-asset");
  a.state = "published";
  a.inLibrary = false;
  delete a.preview;
  a.masterKeptUntil = "2027-01-07";
  Object.assign(a.destinations[0], POST);
  return a;
};
const ok = (v: unknown) => expect(issuePath(MarketingMediaAsset, v));

describe("media asset", () => {
  checkRecord("media-asset", MarketingMediaAsset, [
    ["no master while kept", "master", undefined],
    ["no preview while in the library", "preview", undefined],
    ["a destination wider than the master", "destinations.0.profile.width",
      1920],
    ["a destination with a higher frame rate",
      "destinations.0.profile.frameRate", 60],
    ["a scheduled asset with no sign-off", "signOff", undefined],
    ["a sign-off by a person's name", "signOff.by", "Mariam"],
    ["a temporary provider address as the master", "master",
      "https://cdn.provider.example/x.mp4?sig=abc", "master"],
    ["a temporary address as a destination file", "destinations.0.file",
      "https://cdn.provider.example/y.mp4", "destinations.0.file"],
    ["a signed link kept as a preview", "preview.file",
      "previews/p.mp4?token=1", "preview.file"],
    ["a provider address field", "providerUrl", "https://x.example/", ""],
    ["a state that is unknown", "state", "lost"],
    ["a removal reason that is unknown", "removeBy",
      { date: "2027-01-01", reason: "bored" }, "removeBy.reason"],
  ]);
  it("accepts an asset out of the library with no preview", () => {
    ok(published()).toBe(null);
  });
  it("rejects a published asset still in the library", () => {
    ok(withPath(published(), "inLibrary", true)).toBe("inLibrary");
  });
  it("rejects an asset out of the library that has a preview", () => {
    const a = published();
    a.preview = product("media-asset").preview;
    ok(a).toBe("preview");
  });
  it("rejects a published asset with no live post", () => {
    ok(withPath(published(), "destinations.0.platformPostId", undefined))
      .toBe("destinations.0.publishedOn");
    const a = published();
    delete a.destinations[0].platformPostId;
    delete a.destinations[0].publishedOn;
    ok(a).toBe("destinations.0.platformPostId");
  });
  it("rejects a master kept to a date before the last publication", () => {
    ok(withPath(published(), "masterKeptUntil", "2026-12-07"))
      .toBe("masterKeptUntil");
  });
  it("rejects an asset out of the library with no keep date", () => {
    ok(withPath(published(), "masterKeptUntil", undefined))
      .toBe("masterKeptUntil");
  });
  it("accepts a deleted master once the keep date has passed", () => {
    const a = withPath(withPath(published(), "master", undefined),
      "masterDeletedOn", "2027-01-08");
    ok(a).toBe(null);
  });
});
