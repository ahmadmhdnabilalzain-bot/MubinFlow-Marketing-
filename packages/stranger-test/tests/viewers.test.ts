import { describe, expect, it } from "vitest";
import { RecordedSession, type Recorded } from "../src/recorded";
import { normalise, same } from "../src/normalise";
import { lines, runViewers, viewersCheck } from "../src/viewers";
import type { Brief } from "../src/types";
import { BARS } from "./fixtures";

const brief: Brief = { name: "Nour Cafe", sector: "cafe",
  sectorWords: ["coffee shop", "restaurant"],
  feelings: ["warm", "calm", "friendly"] };

const view = (name: string, sector = "cafe",
  feeling = ["warm", "calm", "bold"]): Recorded => ({ calls: [
  { name: "see_mark", input: {} },
  { name: "submit_reading", input: { name, sector, feeling } }] });

async function run(script: Recorded[]) {
  const s = new RecordedSession(script);
  const runs = await runViewers(BARS, brief, s, "fake-model", 5);
  return { s, runs, check: viewersCheck(runs, brief, 5) };
}

describe("normalise", () => {
  it("folds case, accents, marks and digits", () => {
    expect(same("Nōur  Café!", "nour cafe")).toBe(true);
    expect(same("مُحَمَّد", "محمد")).toBe(true);
    expect(normalise("٢٠٢٦")).toBe("2026");
    expect(same("", "")).toBe(false);
  });
});

describe("viewers", () => {
  it("passes at 5 of 5 and 5 of 5", async () => {
    const { check } = await run(Array(10).fill(view("NOUR CAFE")));
    expect(check.verdict).toBe("passed");
  });
  it("holds the line at 4 full, 3 at 32 px, 3 sector", async () => {
    expect(lines(5)).toEqual({ full: 4, small: 3, sector: 3 });
    const full = [...Array(4).fill(view("Nour Cafe")), view("Noor")];
    const small = [...Array(3).fill(view("nour cafe")),
      view("Cafe"), view("")];
    const { check } = await run([...full, ...small]);
    expect(check.verdict).toBe("passed");
  });
  it("fails when the name is read by 3 at full size", async () => {
    const full = [...Array(3).fill(view("Nour Cafe")), view("x"),
      view("y")];
    const { check } = await run([...full, ...Array(5).fill(view("Nour Cafe"))]);
    expect(check.verdict).toBe("failed");
    expect(check.summary).toContain("3 of 5 at full size");
  });
  it("fails when sector is placed by only 2", async () => {
    const wrong = view("Nour Cafe", "bank");
    const full = [view("Nour Cafe"), view("Nour Cafe", "Coffee Shop"),
      wrong, wrong, wrong];
    const { check } = await run([...full, ...Array(5).fill(view("Nour Cafe"))]);
    expect(check.verdict).toBe("failed");
    expect(check.summary).toContain("sector placed 2 of 5");
  });
  it("counts a malformed reading as not read", async () => {
    const bad: Recorded = { calls: [{ name: "see_mark", input: {} },
      { name: "submit_reading", input: { name: "Nour Cafe" } }] };
    const { runs } = await run([bad, ...Array(9).fill(view("Nour Cafe"))]);
    expect(runs[0]!.ok).toBe(false);
    expect(runs[0]!.nameRead).toBe(false);
  });
  it("shows the mark once and gives no brief", async () => {
    const { s } = await run(Array(10).fill(view("Nour Cafe")));
    const r = s.asked[0]!;
    expect(r.first + r.system).not.toMatch(/Nour|cafe|warm/i);
    const again = await r.dispatch("see_mark", {});
    expect(again.images).toEqual([]);
  });
  it("refuses a reading before the mark was seen", async () => {
    const early: Recorded = { calls: [{ name: "submit_reading",
      input: { name: "Nour Cafe", sector: "cafe",
        feeling: ["a", "b", "c"] } }] };
    const { runs } = await run([early, ...Array(9).fill(view("Nour Cafe"))]);
    expect(runs[0]!.ok).toBe(false);
  });
  it("scores feeling words and sums cost", async () => {
    const { runs, check } = await run(Array(10).fill(view("Nour Cafe")));
    expect(runs[0]!.feelingHits).toBe(2);
    expect((check.evidence as { feelingMeanHits: number })
      .feelingMeanHits).toBe(2);
    expect(runs.reduce((s, r) => s + r.costMicros, 0)).toBe(10000);
  });
});
