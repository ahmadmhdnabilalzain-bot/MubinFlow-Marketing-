import { mkdtempSync, existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CITIES, LEAVES, buildRecord, fieldStudy, groups, isDue, listDue,
  matchLicence, offReader, offSource, readAgainBy, scriptedReader,
  scriptedSource, writeRecord, adjustedRating, refuseInsideRepo } from "../src";
import type { Study } from "../src";
import { GADGETS, TOWN, WIDGETS, place } from "./kit";

const TODAY = "2026-01-15";
const study = (kinds: string[], not: string[] = []): Study => ({
  positioning: { text: "a line", where: "its page", on: TODAY },
  offers: [], hooks: [], doesWell: [],
  doesNot: not.map((t) => ({ text: t, where: "its page", on: TODAY })),
  content: kinds.map((kind) => ({ kind, rhythm: "weekly",
    where: "its page", on: TODAY })),
});

describe("the map", () => {
  it("has unique ids, both names and a playbook for every leaf", () => {
    const ids = LEAVES.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const l of LEAVES) {
      expect(l.en && l.ar && l.mapCategory && l.playbook).toBeTruthy();
      expect(l.activities.length).toBeGreaterThan(0);
      expect(l.activitySource).toMatch(/^not found/);
    }
    expect(LEAVES.length).toBeGreaterThanOrEqual(100);
    expect(groups().length).toBeGreaterThanOrEqual(15);
  });
  it("has the eight cities", () => {
    expect(CITIES.map((c) => c.id)).toHaveLength(8);
  });
  it("marks watched advertising with who, never a rule", () => {
    const dental = LEAVES.find((l) => l.id === "dental");
    expect(dental?.watched?.who).toMatch(/health/);
    expect(LEAVES.find((l) => l.id === "cafe")?.watched?.who)
      .toMatch(/municipality/);
  });
});

describe("matching a licence", () => {
  it("finds a leaf and a city with reasons", () => {
    const m = matchLicence(["Dental Clinic", "Orthodontics"],
      "Jumeirah, Dubai");
    expect(m.leafId).toBe("dental");
    expect(m.cityId).toBe("dubai");
    expect(m.confidence).toBeGreaterThan(0.3);
    expect(m.reasons.join(" ")).toMatch(/dental/);
  });
  it("matches Arabic text", () => {
    const m = matchLicence(["محمصة بن"], "أبوظبي");
    expect(m.leafId).toBe("roastery");
    expect(m.cityId).toBe("abu-dhabi");
  });
  it("says no match where there is none", () => {
    const m = matchLicence(["zzz qqq"], "nowhere");
    expect(m.leafId).toBeNull();
    expect(m.cityId).toBeNull();
    expect(m.confidence).toBe(0);
  });
});

describe("scoring", () => {
  it("pulls few reviews towards the mean", () => {
    expect(adjustedRating(5, 2, 4)).toBeLessThan(4.1);
    expect(adjustedRating(5, 5000, 4)).toBeGreaterThan(4.9);
  });
});

describe("an unknown review count", () => {
  it("is kept but shrunk, and says so", async () => {
    const src = scriptedSource("maps", { "made-up-widgets|dubai": [
      place("u", 4.9, 0, { reviews: null }), place("k", 4.95, 500)] });
    const r = await buildRecord(WIDGETS, TOWN, { sources: [src],
      reader: offReader, today: TODAY });
    expect(r.leaders.map((l) => l.placeId)).toEqual(["k", "u"]);
    expect(r.sourceNotes.join()).toMatch(/unknown/);
    expect(r.leaders[1]!.evidence[0]!.value).toMatch(/not shown/);
  });
});

describe("ties", () => {
  it("are said to be ties", async () => {
    const src = scriptedSource("maps", { "made-up-widgets|dubai": [
      place("p", 4.5, null), place("q", 4.5, 40),
      place("r", 4.5, 40)] });
    const r = await buildRecord(WIDGETS, TOWN, { sources: [src],
      reader: offReader, today: TODAY });
    expect(r.sourceNotes.join()).toMatch(/tie/);
  });
});

describe("a made-up field in a made-up city", () => {
  const five = ["a", "b", "c", "d", "e", "f"].map((id, i) =>
    place(id, 4.8 - i * 0.1, 400, { seenIn: ["maps", "search"] }));
  const maps = scriptedSource("maps", {
    "made-up-widgets|dubai": [...five, place("new", 5, 3),
      place("shut", 5, 900, { operating: false })],
    "made-up-gadgets|dubai": [place("x", 4.5, 100), place("y", 4.4, 80)],
  });
  const search = scriptedSource("search", {
    "made-up-widgets|dubai": [place("a", 4.8, 400, { seenIn: ["search"] })],
  });
  const base = { sources: [maps, search, offSource("register")],
    reader: offReader, today: TODAY };

  it("keeps five with evidence, gates the rest, labels the result",
    async () => {
      const r = await buildRecord(WIDGETS, TOWN, base);
      expect(r.leaders.map((l) => l.placeId)).toEqual(
        ["a", "b", "c", "d", "e"]);
      expect(r.label).toBe("leaders on these signals");
      expect(r.leaders[0]!.evidence.every((e) => e.readOn)).toBe(true);
      expect(r.short).toBe(false);
      expect(r.sourceNotes.join()).toMatch(/closed|fewer/);
      expect(r.readAgainBy).toBe("2026-04-15");
    });
  it("says so when fewer than five", async () => {
    const r = await buildRecord(GADGETS, TOWN, base);
    expect(r.leaders).toHaveLength(2);
    expect(r.short).toBe(true);
    expect(r.shortNote).toMatch(/only 2/);
  });
  it("shows single shops beside five that are mostly chains", async () => {
    const mixed = [...["a", "b", "c", "d"].map((id, i) =>
      place(id, 4.9 - i * 0.05, 900, { chain: true })),
      place("e", 4.5, 300), place("f", 4.7, 300), place("g", 4.6, 300)];
    const src = scriptedSource("maps", { "made-up-widgets|dubai": mixed });
    const r = await buildRecord(WIDGETS, TOWN, { ...base, sources: [src] });
    expect(r.chains).toBeGreaterThanOrEqual(3);
    expect(r.independentsBeside.length).toBeGreaterThan(0);
    expect(r.independentsBeside.every((l) => !l.chain)).toBe(true);
  });
  it("finds what all do, what none does, three questions", async () => {
    const studies = Object.fromEntries(["a", "b", "c", "d", "e"].map(
      (id) => [id, study(["education", "seasonal"], ["answers"])]));
    const r = await buildRecord(WIDGETS, TOWN,
      { ...base, reader: scriptedReader(studies) });
    expect(r.field?.allDo).toEqual(["education", "seasonal"]);
    expect(r.field?.noneDo).toContain("arabic-first");
    expect(r.field?.betterQuestions).toHaveLength(3);
    expect(r.field?.betterQuestions.every((q) => q.endsWith("?"))).toBe(true);
  });
  it("makes no field study from fewer than three read", async () => {
    const r = await buildRecord(WIDGETS, TOWN, base);
    expect(r.field).toBeNull();
    expect(fieldStudy([], TOWN)).toBeNull();
  });
});

describe("the quarter and the folder", () => {
  it("adds three months, clamping the day", () => {
    expect(readAgainBy("2026-01-31")).toBe("2026-04-30");
    expect(isDue("2026-04-15", "2026-04-15")).toBe(true);
    expect(isDue("2026-04-15", "2026-04-14")).toBe(false);
  });
  it("writes outside a repository and lists what is due", async () => {
    const out = mkdtempSync(path.join(tmpdir(), "fl-"));
    const r = await buildRecord(WIDGETS, TOWN, { sources: [offSource("maps")],
      reader: offReader, today: TODAY });
    const file = writeRecord(out, r);
    expect(existsSync(file)).toBe(true);
    expect(JSON.parse(readFileSync(file, "utf8")).leafId).toBe(WIDGETS.id);
    expect(listDue(out, "2026-04-14")).toEqual([]);
    expect(listDue(out, "2026-04-15")).toHaveLength(1);
  });
  it("refuses a folder inside a repository", () => {
    expect(() => refuseInsideRepo(path.resolve(__dirname, "..")))
      .toThrow(/repository/);
  });
});
