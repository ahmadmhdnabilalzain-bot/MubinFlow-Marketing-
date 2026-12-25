// Owner rule 4wk on the client's live dashboard: this period beside the
// previous one, honest about a fall and about too little data, and the
// corrective steps of the pacing watch. Fixture days are invented.
import { describe, expect, it } from "vitest";
import type { Loaded } from "../src/server/data/figures-load";
import { compareCards, pacingCards } from "../src/server/data/figures-compare";

const add = (d: string, n: number) => new Date(Date.parse(`${d}T00:00:00Z`)
  + n * 86_400_000).toISOString().slice(0, 10);
const run = (from: string, n: number, reach: number) => Array.from({
  length: n }, (_, i) => ({ client: "fixture", platform: "instagram",
  day: add(from, i), state: "read", figures: { reach } }));

const loaded = (days: unknown[], over: Partial<Loaded> = {}) => ({
  rows: [], startsOn: "2026-10-01", standings: [], marks: [],
  judgements: [], notes: [], alarms: [], titles: new Map(), rivals: [],
  days: new Map([["instagram", days]]), ...over }) as unknown as Loaded;

describe("this period beside the previous one", () => {
  const prev = run("2026-09-01", 30, 100);
  it("shows a fall as a fall, in a warning tone", () => {
    const [c] = compareCards(loaded([...prev, ...run("2026-10-01", 30,
      70)]), "2026-10-30", 30);
    expect(c).toMatchObject({ platform: "instagram", figure: "reach",
      direction: "fell", tone: "warn", now: 2100, previous: 3000,
      change: -900 });
  });
  it("draws no comparison on too few days and names the minimum", () => {
    const [c] = compareCards(loaded([...prev, ...run("2026-10-01", 3,
      70)]), "2026-10-30", 30);
    expect(c).toMatchObject({ direction: "not-compared", now: null,
      change: null, minDays: 7, daysNow: 3 });
  });
  it("names the seasons the dates touch, a moving one as an estimate",
    () => {
      const [summer] = compareCards(loaded([...run("2026-06-01", 30,
        100), ...run("2026-07-01", 30, 80)]), "2026-07-30", 30);
      expect(summer!.seasons).toEqual([
        { id: "summer", days: 30, estimate: false }]);
      const [moon] = compareCards(loaded([...run("2027-01-01", 30, 100),
        ...run("2027-02-15", 30, 80)]), "2027-03-16", 30);
      expect(moon!.seasons).toContainEqual(expect.objectContaining(
        { id: "ramadan", estimate: true }));
    });
  it("names no season beside figures that were not compared", () => {
    const [c] = compareCards(loaded([...prev, ...run("2026-07-01", 3,
      70)]), "2026-07-30", 30);
    expect(c!.seasons).toEqual([]);
  });
  it("lists no card for a figure nobody read", () => {
    expect(compareCards(loaded([]), "2026-10-30", 30)).toEqual([]);
  });
});

describe("the pacing watch on the dashboard", () => {
  const prev = run("2026-09-01", 30, 100);
  const l = (reach: number) => loaded([...prev, ...run("2026-10-01", 15,
    reach)], { marks: [{ post: "p1", kind: "short-video" },
    { post: "p2", kind: "carousel" }] as never,
  judgements: [{ post: "p1", verdict: "ahead" },
    { post: "p2", verdict: "behind" }] as never });
  it("adds steps in plain words, holds the boost, before the end", () => {
    const [p] = pacingCards(l(70), "2026-10-15");
    expect(p).toMatchObject({ figure: "reach", behindPct: 30,
      periodEnd: "2026-10-30" });
    expect(p!.words).toContain("Make more of the short-video format");
    expect(p!.words).toContain("Rework the carousel format");
  });
  it("adds nothing when on pace or when the period has ended", () => {
    expect(pacingCards(l(95), "2026-10-15")).toEqual([]);
    expect(pacingCards(loaded([...prev, ...run("2026-10-01", 30, 70)]),
      "2026-10-30")).toEqual([]);
  });
});
