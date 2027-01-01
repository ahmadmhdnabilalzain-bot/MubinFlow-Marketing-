import { mkdtempSync, existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CITIES, LEAVES, buildRecord, clientGrade, fieldStudy,
  fixClient, groups, isDue, offReader, offSource, readAgainBy,
  readGrade, scriptedReader, scriptedSource,
  adjustedRating } from "../src";
import type { Method, Study } from "../src";
import { GADGETS, SIBLING, TOWN, WIDGETS, WITH_SIB, kinds, place } from "./kit";

const TODAY = "2026-01-15";
const study = (kinds: string[]): Study => ({
  positioning: { text: "a line", where: "its page", on: TODAY },
  offers: [], hooks: [],
  content: kinds.map((kind) => ({ kind, rhythm: "weekly",
    where: "its page", on: TODAY })),
});
const method = (sources: Method["sources"], reader = offReader): Method =>
  ({ sources, reader, today: TODAY, kinds });
const priced = (id: string, level: number, o = {}) =>
  place(id, 4.5, 200, { priceLevel: level, ...o });

describe("the map", () => {
  it("has unique ids, both names, a playbook, forms and siblings", () => {
    const ids = LEAVES.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const l of LEAVES) {
      expect(l.en && l.ar && l.mapCategory && l.playbook).toBeTruthy();
      expect(l.activities.length).toBeGreaterThan(0);
      expect(l.forms.length).toBeGreaterThan(0);
      expect(l.activitySource).toMatch(/^not found/);
      for (const s of l.siblings) expect(ids).toContain(s);
    }
    expect(LEAVES.length).toBeGreaterThanOrEqual(140);
    expect(groups().length).toBeGreaterThanOrEqual(15);
  });
  it("never makes a bare sector a field (4bc)", () => {
    const sectors = ["food", "food-and-drink", "drink", "automotive",
      "cars", "retail", "shopping", "real-estate", "property", "health",
      "healthcare", "education", "hospitality", "fashion", "beauty",
      "fitness", "wellness", "finance", "tourism", "travel", "services",
      "professional-services", "entertainment", "events", "trade"];
    // TODO(4bc): "entertainment" (map/services.ts) is a bare sector;
    // split it into specialities. Held here so no other one slips in.
    const known = ["entertainment"];
    expect(LEAVES.some((l) => l.id === "entertainment")).toBe(true);
    for (const l of LEAVES.filter((x) => !known.includes(x.id))) {
      expect(sectors, l.id).not.toContain(l.id);
      expect(l.id, `${l.id} is its own group`).not.toBe(l.group);
    }
  });
  it("keeps a pizza restaurant's rivals to pizza first", () => {
    const pizza = LEAVES.find((l) => l.id === "pizza");
    expect(pizza?.siblings[0]).toBe("restaurant-italian");
    expect(CITIES).toHaveLength(8);
  });
  it("marks watched advertising with who, never a rule", () => {
    expect(LEAVES.find((l) => l.id === "dental")?.watched?.who)
      .toMatch(/health/);
  });
});

describe("fixing a client", () => {
  it("returns kind, city, grade, form, each with its reason", () => {
    const f = fixClient({ activities: ["Pizzeria"], place: "Marina, Dubai",
      profile: "an upscale family pizzeria with dine-in seating" });
    expect(f.leafId).toBe("pizza");
    expect(f.cityId).toBe("dubai");
    expect(f.grade).toBe("premium");
    expect(f.reasons.grade).toMatch(/upscale/);
    expect(f.form).toBe("dine-in");
  });
  it("says not known rather than guess a grade or form", () => {
    const f = fixClient({ activities: ["Dental Clinic"], place: "Dubai" });
    expect(f.leafId).toBe("dental");
    expect(f.grade).toBe("not known");
    expect(f.reasons.grade).toMatch(/asked of the client/);
  });
  it("reads origin and condition for cars from the client's words", () => {
    const f = fixClient({ activities: ["Used car trading"],
      place: "Sharjah", profile: "pre-owned german cars, one branch" });
    expect(f.marks).toEqual({ condition: "used", origin: "german" });
    expect(f.cityId).toBe("sharjah");
  });
  it("matches Arabic and says no match where there is none", () => {
    expect(fixClient({ activities: ["محمصة بن"], place: "أبوظبي" }).leafId)
      .toBe("roastery");
    const n = fixClient({ activities: ["zzz qqq"], place: "nowhere" });
    expect(n.leafId).toBeNull();
    expect(n.cityId).toBeNull();
  });
});

describe("reading a grade", () => {
  it("uses stars, bands, then price level, and else says not known", () => {
    const bands = { ...WIDGETS, bands: [20, 60, 150] as [number, number,
      number] };
    expect(readGrade(place("a", 4, 50, { stars: 5 }), WIDGETS).grade)
      .toBe("luxury");
    expect(readGrade(place("a", 4, 50, { publishedPrice: 100 }), bands)
      .grade).toBe("premium");
    expect(readGrade(priced("a", 1), WIDGETS).basis).toMatch(/price level/);
    const none = readGrade(place("a", 4, 50), WIDGETS);
    expect(none.grade).toBe("not known");
    expect(clientGrade("", 80, bands).grade).toBe("premium");
  });
});

describe("scoring", () => {
  it("pulls few reviews towards the mean", () => {
    expect(adjustedRating(5, 2, 4)).toBeLessThan(4.1);
    expect(adjustedRating(5, 5000, 4)).toBeGreaterThan(4.9);
  });
});

describe("the five within a kind and grade", () => {
  const maps = scriptedSource("maps", {
    "made-up-widgets|dubai": [
      ...["a", "b", "c", "d", "e", "f"].map((id, i) =>
        place(id, 4.8 - i * 0.1, 400, { priceLevel: 4,
          seenIn: ["maps", "search"] })),
      place("new", 5, 3, { priceLevel: 4 }),
      place("shut", 5, 900, { priceLevel: 4, operating: false }),
      priced("m1", 2), priced("m2", 2)],
    "made-up-gadgets|dubai": [priced("x", 3), priced("y", 3)],
  });
  const base = method([maps, offSource("register")]);

  it("keeps five of one grade with evidence, gates the rest", async () => {
    const r = await buildRecord(WIDGETS, TOWN, base);
    const lux = r.grades.find((g) => g.grade === "luxury")!;
    expect(lux.leaders.map((l) => l.placeId)).toEqual(
      ["a", "b", "c", "d", "e"]);
    expect(lux.widened).toEqual([]);
    expect(lux.leaders[0]!.tier).toBe("same kind and grade");
    expect(lux.leaders[0]!.evidence.every((e) => e.readOn)).toBe(true);
    expect(r.label).toBe("leaders on these signals, as read on " +
      "2026-01-15; to be read again by 2026-04-15");
    expect(r.sourceNotes.join()).toMatch(/closed|fewer/);
    const mid = r.grades.find((g) => g.grade === "mid")!;
    expect(mid.leaders).toHaveLength(2);
    expect(mid.short).toBe(true);
    expect(mid.shortNote).toMatch(/only 2/);
  });
  it("widens one step at a time and says so, same kind first", async () => {
    const src = scriptedSource("maps", {
      "made-up-widgets|dubai": [priced("w1", 3), priced("w2", 3)],
      "made-up-sprockets|dubai": [priced("s1", 3), priced("s2", 3),
        priced("s3", 3), priced("s4", 3), priced("s5", 2)],
    });
    const r = await buildRecord(WITH_SIB, TOWN, method([src]));
    const g = r.grades.find((x) => x.grade === "premium")!;
    expect(g.leaders.map((l) => l.placeId.slice(0, 1))).toEqual(
      ["w", "w", "s", "s", "s"]);
    expect(g.leaders[0]!.tier).toBe("same kind and grade");
    expect(g.leaders[2]!.tier).toMatch(/nearest kind made-up-sprockets/);
    expect(g.widened).toEqual([{ step: "nearest kind made-up-sprockets, " +
      "same grade", added: 3 }]);
    expect(g.short).toBe(false);
  });
  it("puts places with no shown grade in their own block", async () => {
    const src = scriptedSource("maps", { "made-up-widgets|dubai": [
      place("u1", 4.6, 100), place("u2", 4.5, 100)] });
    const r = await buildRecord(WIDGETS, TOWN, method([src]));
    expect(r.grades.map((g) => g.grade)).toEqual(["not known"]);
  });
  it("shows single shops beside five that are mostly chains", async () => {
    const mixed = [...["a", "b", "c", "d"].map((id, i) =>
      priced(id, 3, { chain: true, rating: 4.9 - i * 0.05, reviews: 900 })),
      priced("e", 3, { rating: 4.4 }), priced("f", 3, { rating: 4.7 }),
      priced("g", 3, { rating: 4.6 })];
    const src = scriptedSource("maps", { "made-up-widgets|dubai": mixed });
    const r = await buildRecord(WIDGETS, TOWN, method([src]));
    const g = r.grades[0]!;
    expect(g.chains).toBeGreaterThanOrEqual(3);
    expect(g.independentsBeside.length).toBeGreaterThan(0);
    expect(g.independentsBeside.every((l) => !l.chain)).toBe(true);
  });
  it("finds what all do, what none does, three questions", async () => {
    const studies = Object.fromEntries(["a", "b", "c", "d", "e"].map(
      (id) => [id, study(["education", "seasonal"])]));
    const r = await buildRecord(WIDGETS, TOWN,
      method([maps], scriptedReader(studies)));
    const f = r.grades.find((g) => g.grade === "luxury")!.field!;
    expect(f.allDo).toEqual(["education", "seasonal"]);
    expect(f.noneDo).toContain("arabic-first");
    expect(f.betterQuestions).toHaveLength(3);
    expect(f.betterQuestions.every((q) => q.endsWith("?"))).toBe(true);
  });
  it("makes no field study from fewer than three read", async () => {
    const r = await buildRecord(GADGETS, TOWN, base);
    expect(r.grades[0]!.field).toBeNull();
    expect(fieldStudy([], TOWN)).toBeNull();
    expect(SIBLING.id).toBe("made-up-sprockets");
  });
  it("says when scores tie", async () => {
    const src = scriptedSource("maps", { "made-up-widgets|dubai": [
      priced("p", 3), priced("q", 3)] });
    const r = await buildRecord(WIDGETS, TOWN, method([src]));
    expect(r.sourceNotes.join()).toMatch(/tie/);
  });
});

describe("the quarter and the folder", () => {
  it("adds three months, clamping the day", () => {
    expect(readAgainBy("2026-01-31")).toBe("2026-04-30");
    expect(isDue("2026-04-15", "2026-04-15")).toBe(true);
    expect(isDue("2026-04-15", "2026-04-14")).toBe(false);
  });
});

describe("a maps source that keeps the identifier alone", () => {
  const idOnly = (id: string, r: number) => priced(id, 3, { keep:
    "id-only", rating: r, name: `Maps name ${id}`,
  address: "Maps street", seenIn: ["maps"] });
  const src = scriptedSource("maps", { "made-up-widgets|dubai": [
    idOnly("a", 4.9), idOnly("b", 4.8), idOnly("c", 4.7)] });
  const own = (id: string) => ({ ...study(["x"]), name: { text:
    `Own name ${id}`, where: "its own site", on: TODAY }, address: {
    text: "Own street 1", where: "its own site", on: TODAY } });

  it("still ranks on the rating in the run, then lets it go",
    async () => {
      const r = await buildRecord(WIDGETS, TOWN, method([src]));
      expect(r.grades[0]!.leaders.map((l) => l.placeId))
        .toEqual(["a", "b", "c"]);
    });
});
