import { describe, expect, it } from "vitest";
import { MarketingMediaAsset } from "../src/marketing-product-asset";
import { withPath } from "./marketing-fixture";
import { checkRecord, issuePath, product } from "./marketing-product-fixture";

const IG = { platformPostId: "ig-1", publishedOn: "2026-12-08" };
const TT = { platformPostId: "tt-1", publishedOn: "2026-12-08" };
const published = () => {
  const a = product("media-asset");
  a.state = "published";
  a.inLibrary = false;
  delete a.preview;
  a.masterKeptUntil = "2027-01-07";
  Object.assign(a.destinations[0], IG);
  Object.assign(a.destinations[1], TT);
  a.usedIn = ["00000000-0000-4000-8000-000000000009"];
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
    ["no accepted job", "job", undefined],
    ["a state that is unknown", "state", "lost"],
    ["a removal reason that is unknown", "removeBy",
      { date: "2027-01-01", reason: "bored" }, "removeBy.reason"],
  ]);
  const dest = (i: number, over: Record<string, unknown>) => {
    const a = product("media-asset");
    Object.assign(a.destinations[i], over);
    return a;
  };
  it("accepts a scheduled asset live on one of two destinations", () => {
    ok(dest(0, IG)).toBe(null);
  });
  it("rejects a scheduled asset live on every destination", () => {
    const a = dest(0, IG);
    Object.assign(a.destinations[1], TT);
    ok(a).toBe("state");
  });
  it("accepts a published asset with one destination, live", () => {
    const a = published();
    a.destinations = [a.destinations[0]];
    ok(a).toBe(null);
  });
  it("rejects an approved asset with a live destination", () => {
    const a = dest(0, IG);
    a.state = "approved";
    delete a.signOff;
    ok(a).toBe("destinations");
  });
  it("rejects an approved asset with no destination", () => {
    const a = product("media-asset");
    a.state = "approved";
    a.destinations = [];
    ok(a).toBe("destinations");
  });
  it("accepts an approved asset with destinations, none live", () => {
    const a = product("media-asset");
    a.state = "approved";
    ok(a).toBe(null);
  });
  it("rejects a master deleted while the asset is in the library", () => {
    const a = withPath(withPath(product("media-asset"), "master",
      undefined), "masterDeletedOn", "2027-01-08");
    ok(a).toBe("masterDeletedOn");
  });
  it("rejects a master that is both kept and deleted", () => {
    ok(withPath(published(), "masterDeletedOn", "2027-01-08"))
      .toBe("masterDeletedOn");
  });
  it("rejects a master deleted before its keep date", () => {
    const a = withPath(withPath(published(), "master", undefined),
      "masterDeletedOn", "2027-01-06");
    ok(a).toBe("masterDeletedOn");
  });
  it("rejects two files for one platform and placement", () => {
    const a = product("media-asset");
    a.destinations[1].platform = "instagram";
    a.destinations[1].placement = "reel";
    ok(a).toBe("destinations.1.placement");
  });
  it("accepts one platform with two placements", () => {
    const a = product("media-asset");
    a.destinations[1].platform = "instagram";
    ok(a).toBe(null);
  });
  it("rejects a preview larger than the master", () => {
    ok(withPath(product("media-asset"), "preview.profile.width", 2000))
      .toBe("preview.profile.width");
  });
  it("rejects a published asset that names no post", () => {
    ok(withPath(published(), "usedIn", [])).toBe("usedIn");
  });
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
    ok(a).toBe("destinations");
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
