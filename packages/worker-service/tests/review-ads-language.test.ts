// Review of 5bf: the search lists of a Google ad are words the client
// sees, so they follow the languages he chose too.
import { describe, expect, it } from "vitest";
import { adWordsWhy } from "../src/ads-words-gate";

const search = (headline: string, description: string) => ({
  keywords: ["flowers dubai"], headlines: [headline, "Order today",
    "Flowers in Dubai"], descriptions: [description, "Sent across Dubai."] });
const AR = "زهور طازجة";

describe("5bf: the search lists follow the chosen languages", () => {
  it("refuses Arabic lines when only English was chosen", () => {
    expect(adWordsWhy({ en: "Fresh flowers", ar: "",
      search: search(AR, "Fresh every day.") }, [], ["en"]))
      .toMatch(/did not choose Arabic/);
  });
  it("refuses lists with no Arabic when only Arabic was chosen", () => {
    expect(adWordsWhy({ en: "", ar: AR,
      search: search("Fresh flowers", "Fresh every day.") }, [], ["ar"]))
      .toMatch(/Arabic is missing/);
  });
  it("passes lists in the chosen language", () => {
    const list = { keywords: ["زهور دبي"], headlines: [AR, AR, AR],
      descriptions: [AR, AR] };
    expect(adWordsWhy({ en: "", ar: AR, search: list }, [], ["ar"]))
      .toBeNull();
  });
});
