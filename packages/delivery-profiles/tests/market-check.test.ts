// The checker holds real small files to the display rows.
import { describe, expect, it } from "vitest";
import {
  ALL_SOURCES, EXTRA_PROFILES, checkExtraFile, getExtraProfile,
  extraStaleness,
} from "../src/index";
import { make } from "./kit";

const P = (id: string) => getExtraProfile(id)!;
const NOW = { now: "2026-12-11" };
const colour = (size: string, c: string) => ["-f", "lavfi", "-i",
  `color=c=${c}:s=${size}:d=1`, "-frames:v", "1"];

describe("display sizes", () => {
  it("holds only Google display, each row from a page read", () => {
    const ids = EXTRA_PROFILES.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of EXTRA_PROFILES) {
      expect(p.platform).toBe("google-display");
      for (const fact of Object.values(p.facts))
        expect(ALL_SOURCES[fact.src!]?.url).toMatch(/^https:/);
    }
  });
  it("passes a 300 x 250 png and refuses another size", async () => {
    const good = make("png", colour("300x250", "blue"));
    expect((await checkExtraFile(good, P("display.google-300x250"),
      NOW)).ok).toBe(true);
    const bad = make("png", colour("310x250", "blue"));
    const r = await checkExtraFile(bad, P("display.google-300x250"),
      NOW);
    expect(r.ok).toBe(false);
    expect(r.differences.join(" ")).toContain("at most 300 x 250");
  });
  it("refuses a file type the page does not list", async () => {
    const f = make("bmp", colour("300x250", "blue"));
    const r = await checkExtraFile(f, P("display.google-300x250"), NOW);
    expect(r.ok).toBe(false);
  });
});

describe("how old a row is", () => {
  it("says so when a paid row was read over 90 days ago", () => {
    const s = extraStaleness(P("display.google-300x250"),
      { now: "2027-04-01" });
    expect(s?.message).toContain("read the platform's pages again");
    expect(extraStaleness(P("display.google-300x250"), NOW)).toBeNull();
  });
});
