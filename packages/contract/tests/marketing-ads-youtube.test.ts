// YouTube is a platform of its own: a Demand Gen video ad on YouTube
// only, from the client's own film, logo and website.
import { describe, expect, it } from "vitest";
import {
  ADS_MINIMUMS, ADS_PLATFORM_NAMES, ADS_PLATFORMS, ADS_REPLY_DOORS,
  adsFileUnfit, adsGoalRefusal, adsIdentityOf, adsNeedsRefusal,
  adsYoutubeId,
} from "../src/index";

const FILM = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
const OK = { "youtube-film": FILM, "youtube-own": "yes",
  "youtube-site": "https://bakery.example/" };

describe("YouTube", () => {
  it("is its own platform, with no reply door", () => {
    expect(ADS_PLATFORMS).toContain("youtube");
    expect(ADS_PLATFORM_NAMES.youtube).toBe("YouTube");
    expect(ADS_REPLY_DOORS.youtube)
      .toEqual({ comment: false, message: false });
  });
  it("is offered for visits alone: it bids for clicks only", () => {
    expect(adsGoalRefusal("visits", ["youtube"])).toBeUndefined();
    for (const g of ["awareness", "followers", "sales", "enquiries"]) {
      expect(adsGoalRefusal(g, ["youtube"])).toMatch(/YouTube/);
    }
  });
  it("takes at least USD 5 a day, rounded up", () => {
    expect(ADS_MINIMUMS.youtube).toEqual({ aed: 19,
      source:
        "https://support.google.com/google-ads/answer/13695777" });
  });
  it.each([FILM, "https://youtu.be/dQw4w9WgXcQ",
    "https://youtube.com/shorts/dQw4w9WgXcQ?feature=share"])(
    "reads the film's id from %s", (u) => {
      expect(adsYoutubeId(u)).toBe("dQw4w9WgXcQ");
    });
  it.each([undefined, "", "https://vimeo.com/1",
    "https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ",
    "https://www.youtube.com/@bakery"])(
    "refuses %s as a film before payment", (film) => {
      const why = adsNeedsRefusal(["youtube"],
        { ...OK, "youtube-film": film });
      expect(why).toMatch(/YouTube needs this answer first/);
      expect(why).toContain("film");
    });
  it("has the client confirm the film is theirs to advertise", () => {
    const why = adsNeedsRefusal(["youtube"], { ...OK, "youtube-own": "no" });
    expect(why).toContain("yours to advertise");
  });
  it("needs the website address too", () => {
    expect(adsNeedsRefusal(["youtube"],
      { "youtube-film": FILM, "youtube-own": "yes" }))
      .toContain("website");
    expect(adsNeedsRefusal(["youtube"], OK)).toBeUndefined();
    expect(adsIdentityOf(["youtube"], OK)).toEqual({});
  });
  it("takes a square logo of 128 pixels or more", () => {
    const logo = { type: "png", width: 512, height: 512, bytes: 900,
      logo: true };
    expect(adsFileUnfit("youtube", logo)).toBeUndefined();
    expect(adsFileUnfit("youtube", { ...logo, height: 300 }))
      .toContain("square");
    expect(adsFileUnfit("youtube", { ...logo, width: 90, height: 90 }))
      .toContain("128");
    expect(adsFileUnfit("youtube", { ...logo, type: "mp4" }))
      .toContain("takes no film");
    // a picture for an ad is no logo, and a logo is no picture for one
    expect(adsFileUnfit("youtube", { ...logo, logo: false }))
      .toContain("logo");
    expect(adsFileUnfit("meta", logo)).toContain("Meta needs");
  });
});
