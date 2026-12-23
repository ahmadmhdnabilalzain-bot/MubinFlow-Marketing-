// SEO-L5: the search form's words are in the gated client store, not in
// the page's code, and the store holds a line for every choice the host
// accepts (a choice with no line would show nothing).
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  SEARCH_AREAS, SEARCH_GOALS, SEARCH_SECTORS,
} from "../../../packages/host-prod/src/search-form";
import {
  AREAS, AREA_IDS, GOALS, GOAL_IDS, SECTORS, SECTOR_IDS, W,
} from "../src/app/start/seo/words";

describe("the search form's words", () => {
  it("cover every choice the host accepts, in order", () => {
    expect([...SECTOR_IDS]).toEqual([...SEARCH_SECTORS]);
    expect([...AREA_IDS]).toEqual([...SEARCH_AREAS]);
    expect([...GOAL_IDS]).toEqual([...SEARCH_GOALS]);
    for (const [, p] of [...SECTORS, ...AREAS, ...GOALS]) {
      expect(p.en.length).toBeGreaterThan(2);
    }
    expect(W["title"]!.en).toBe("Set up your search work");
    expect(W["bad-site"]!.en).toContain("address");
  });
  it("hold no Arabic letters in the page's code", () => {
    const f = path.join(__dirname, "../src/app/start/seo/words.ts");
    expect(/[\u0600-\u06FF]/.test(fs.readFileSync(f, "utf8"))).toBe(false);
  });
});
