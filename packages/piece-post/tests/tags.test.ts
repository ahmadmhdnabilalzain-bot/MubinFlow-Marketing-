import { describe, expect, it } from "vitest";
import { wordsOf } from "../src/words";
import type { Piece } from "../src/types";

const piece = (more: Partial<Piece>, language: "ar" | "en" = "en"): Piece =>
  ({ client: "nook", period: "2027-01-01-30d", network: "instagram",
    brandTags: ["Nook"], file: new Uint8Array(), cover: null, ...more,
    spec: { id: "p1", kind: "picture", durationS: null, slides: null,
      hook: "Safe cots", cover: "Safe cots", languages: [language],
      voice: null, music: false, beats: [{ t: 0, picture: "A cot",
        voice: "", text: "Visit us" }] } });

describe("hashtags", () => {
  it("name the client's own emirate and subject", () => {
    expect(wordsOf(piece({ emirate: "sharjah", subject: "baby cots" }))
      .hashtags).toEqual(["#Nook", "#Sharjah", "#babycots", "#picture"]);
    expect(wordsOf(piece({ emirate: "abu-dhabi" })).hashtags)
      .toContain("#AbuDhabi");
  });

  it("add no emirate that was not given", () => {
    const tags = wordsOf(piece({})).hashtags;
    expect(tags).toEqual(["#Nook", "#picture"]);
  });

  it("write the emirate in Arabic on an Arabic piece", () => {
    expect(wordsOf(piece({ emirate: "ras-al-khaimah" }, "ar")).hashtags)
      .toContain("#رأس_الخيمة");
  });

  it("leave out a subject that is a sentence", () => {
    const tags = wordsOf(piece({ subject:
      "why the new cots are safer than the old ones" })).hashtags;
    expect(tags).toEqual(["#Nook", "#picture"]);
  });
});
