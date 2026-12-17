// The floor of 47 reference sites (LEDGER 4mg), pinned.
import { describe, expect, it } from "vitest";
import {
  MARKETING_FLOOR_ABSENT_MAX, MARKETING_FLOOR_CRITERIA,
  MARKETING_FLOOR_MARGIN, marketingFloorAbsentProblems,
  MARKETING_FLOOR_SECTORS, MARKETING_FLOOR_SUMMARIES,
  MARKETING_FLOOR_SITES, MarketingFloorVerdict, type MarketingFloorScores,
  marketingFloorCompare, marketingFloorFileOf, marketingFloorFor,
  marketingFloorOutcome, marketingFloorSectorOf, marketingFloorSpeed,
} from "../src";

// The 47 addresses of LEDGER 4mg. Dropping or changing one fails here.
const PINNED = [
  "granola.ai", "baseten.co", "voiceflow.com", "harvey.ai", "glean.com",
  "clay.com", "linear.app", "decagon.ai", "sierra.ai", "lindy.ai",
  "relevanceai.com", "dust.tt", "langchain.com", "raycast.com",
  "gorgias.com", "attio.com", "cal.com", "nothing.tech",
  "daylightcomputer.com", "shift5.io", "seasats.com", "ouraring.com",
  "eng.polene-paris.com", "arcteryx.com", "unimaticwatches.com",
  "aardvarkbookclub.com", "meritbeauty.com", "daydream.ing", "und-ny.com",
  "deltacafes.com", "casamalka.com", "thunderbuns.nl",
  "finedinemenu.com/en/", "alhlaw.com", "podhurst.com", "bicklawllp.com",
  "onemedical.com", "asktia.com", "parsleyhealth.com", "mavenclinic.com",
  "nm.org", "compass.com", "agentfrank.ae", "c2montreal.com",
  "awwwards.com/sites/bbf", "awwwards.com/sites/offfforum",
  "awwwards.com/sites/susie-jay-a-journey-of-love", "horizonx.so",
].map((h) => `https://${h}`);

describe("the floor list", () => {
  it("holds exactly the 47 sites of the ledger and HorizonX", () => {
    expect(MARKETING_FLOOR_SITES.map((s) => s.url).sort())
      .toEqual([...PINNED].sort());
    expect(PINNED).toHaveLength(48);
  });
  it("has each site once, with a name and a floor sector or none", () => {
    expect(new Set(MARKETING_FLOOR_SITES.map((s) => s.url)).size).toBe(48);
    for (const s of MARKETING_FLOOR_SITES) {
      expect(s.name.length).toBeGreaterThan(0);
      if (s.sector !== null) expect(MARKETING_FLOOR_SECTORS)
        .toContain(s.sector);
    }
    for (const sec of MARKETING_FLOOR_SECTORS) {
      expect(marketingFloorFor(sec).length).toBeGreaterThan(0);
    }
  });
  it("returns a sector's own sites and the general ones", () => {
    expect(marketingFloorFor("law").map((s) => s.name))
      .toEqual(["ALH Law", "Podhurst", "Bick Law", "HorizonX"]);
    expect(marketingFloorFor("software")).toHaveLength(18);
  });
  it("keeps horizonx.so as a general site in every sector's floor "
    + "(LEDGER 4ng)", () => {
    const hx = MARKETING_FLOOR_SITES.filter((s) => s.url
      === "https://horizonx.so");
    expect(hx).toHaveLength(1);
    expect(hx[0]?.sector).toBeNull();
    for (const sec of MARKETING_FLOOR_SECTORS) {
      expect(marketingFloorFor(sec).map((s) => s.url))
        .toContain("https://horizonx.so");
    }
    expect(marketingFloorFor("a dromedary racing club").map((s) => s.url))
      .toContain("https://horizonx.so");
  });
  it("maps a business's own words onto a sector", () => {
    expect(marketingFloorSectorOf("A dental clinic in Dubai")).toBe("health");
    expect(marketingFloorSectorOf("a restaurant and cafe")).toBe("food-drink");
    expect(marketingFloorSectorOf("SaaS platform for payroll"))
      .toBe("software");
    expect(marketingFloorSectorOf("real estate broker in Abu Dhabi"))
      .toBe("property");
  });
  it("uses the whole set for a sector that maps to nothing, or ties", () => {
    expect(marketingFloorFor("a dromedary racing club")).toHaveLength(48);
    expect(marketingFloorSectorOf("law clinic")).toBeNull();
    expect(marketingFloorFor("law clinic")).toHaveLength(48);
  });
  it("tells a floor file from another by its name", () => {
    expect(marketingFloorFileOf("software-2.md")).toBe("software");
    expect(marketingFloorFileOf("food-drink.md")).toBe("food-drink");
    expect(marketingFloorFileOf("README.md")).toBeNull();
  });
});

describe("the verdict's figures", () => {
  const row = (n: number | null) => Object.fromEntries(
    MARKETING_FLOOR_CRITERIA.map((c) => [c, n])) as MarketingFloorScores;
  it("compares on what ours was judged on, to the highest floor score",
    () => {
      const c = marketingFloorCompare(row(5), [row(6), row(7), row(8)]);
      const points = c.falls.filter((f) => MARKETING_FLOOR_CRITERIA
        .includes(f.criterion as never));
      expect(points).toHaveLength(10);
      expect(points.every((f) => f.floor === 8 && f.ours === 5)).toBe(true);
      expect(c.best.type).toBe(8);
    });
});

describe("noticeably above the floor (LEDGER 4mw)", () => {
  const row = (n: number | null) => Object.fromEntries(
    MARKETING_FLOOR_CRITERIA.map((c) => [c, n])) as MarketingFloorScores;
  const o = (ours: number | null, ...floor: (number | null)[]) =>
    ({ ours, floor });
  it("holds the margin in org/floor-margin.json, one for all three", () => {
    expect(MARKETING_FLOOR_MARGIN).toBe(1);
    expect(MARKETING_FLOOR_SUMMARIES).toEqual(["aesthetics", "usability",
      "originality"]);
  });
  it("fails when ours only equals the best floor site", () => {
    const c = marketingFloorCompare(row(8), [row(6), row(7), row(8)],
      o(8, 6, 7, 8));
    expect(c.falls.map((f) => f.criterion)).toEqual(["aesthetics",
      "usability", "originality"]);
    expect(c.falls[0]).toEqual({ criterion: "aesthetics", ours: 8,
      floor: 9 });
  });
  it("passes one point above the best on all three, not below on any "
    + "point", () => {
    const c = marketingFloorCompare(row(9), [row(6), row(7), row(8)],
      o(9, 6, 7, 8));
    expect(c.falls).toEqual([]);
    expect(c.summary.ours).toEqual({ aesthetics: 9, usability: 9,
      originality: 9 });
  });
  it("fails on one point below the best even where the summaries pass",
    () => {
      const ours = { ...row(10), layout: 7 };
      const c = marketingFloorCompare(ours, [row(6), row(7), row(8)],
        o(10, 6, 7, 8));
      expect(c.falls).toEqual([{ criterion: "layout", ours: 7,
        floor: 8 }]);
    });
  it("names the summary that falls, with ours and the score to reach",
    () => {
      const c = marketingFloorCompare(row(9), [row(6), row(7), row(8)],
        o(8.5, 6, 7, 8));
      expect(c.falls).toEqual([{ criterion: "originality", ours: 8.5,
        floor: 9 }]);
    });
  it("uses only the points a picture keeps", () => {
    const keep = { ...row(null), type: 9, colour: 9, layout: 9,
      imagery: 9, clarity: 9 };
    const c = marketingFloorCompare(keep, [row(6), row(7), row(8)],
      o(9, 6, 7, 8));
    expect(c.falls).toEqual([]);
    expect(c.summary.ours.usability).toBe(9);
    expect(c.summary.ours.aesthetics).toBe(9);
  });
  it("refuses a verdict with a missing originality score", () => {
    const v = MarketingFloorVerdict.safeParse({ oursOriginality: null });
    expect(v.success).toBe(false);
  });
});

describe("the verdict's figures", () => {
  const row = (n: number | null) => Object.fromEntries(
    MARKETING_FLOOR_CRITERIA.map((c) => [c, n])) as MarketingFloorScores;
  it("has the owner's ten points, in order (LEDGER 4mi)", () => {
    expect(MARKETING_FLOOR_CRITERIA).toEqual(["type", "colour", "layout",
      "navigation", "imagery", "motion", "interaction", "clarity", "speed",
      "phone"]);
  });
  it("scores speed from the largest paint, else the load", () => {
    expect(marketingFloorSpeed({ lcpMs: 1000, loadMs: null })).toBe(10);
    expect(marketingFloorSpeed({ lcpMs: 6500, loadMs: null })).toBe(0);
    expect(marketingFloorSpeed({ lcpMs: null, loadMs: 5000 })).toBe(5);
    expect(marketingFloorSpeed({ lcpMs: null, loadMs: null })).toBeNull();
  });
  it("refuses a page verdict whose subject is not a version", () => {
    const r = MarketingFloorVerdict.safeParse({ subject: "home" });
    expect(r.success).toBe(false);
  });
  it("sends a re-skin back whatever the scores, then holds it "
    + "(LEDGER 4mt)", () => {
    expect(marketingFloorOutcome([], 1, 0, 0)).toBe("pass");
    expect(marketingFloorOutcome([], 1, 0, 1)).toBe("back");
    expect(marketingFloorOutcome([], 3, 0, 1)).toBe("held");
  });
});

describe("a null for ours with a reason (LEDGER 4mw)", () => {
  const nul = (...c: (typeof MARKETING_FLOOR_CRITERIA[number])[]) => ({
    ...Object.fromEntries(MARKETING_FLOOR_CRITERIA.map((k) => [k, 8])),
    ...Object.fromEntries(c.map((k) => [k, null])) }) as
    MarketingFloorScores;
  it("is allowed for a point ours was not scored on", () => {
    expect(marketingFloorAbsentProblems(nul("type"),
      { type: "no words" })).toEqual([]);
  });
  it("is refused for a point ours was scored on", () => {
    expect(marketingFloorAbsentProblems(nul(), { type: "x" })).toHaveLength(1);
  });
  it("is refused for layout or colour", () => {
    expect(marketingFloorAbsentProblems(nul("layout"),
      { layout: "x" })).toHaveLength(1);
    expect(marketingFloorAbsentProblems(nul("colour"),
      { colour: "x" })).toHaveLength(1);
  });
  it("is refused beyond the limit", () => {
    const four = ["type", "motion", "phone", "navigation"] as const;
    expect(four.length).toBeGreaterThan(MARKETING_FLOOR_ABSENT_MAX);
    expect(marketingFloorAbsentProblems(nul(...four),
      Object.fromEntries(four.map((c) => [c, "x"])))).toHaveLength(1);
  });
});
