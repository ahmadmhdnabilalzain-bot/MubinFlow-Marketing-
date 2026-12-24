// LEDGER 4oi: the maker, the reviewer and the judge work from one block
// of standards. A prompt that lacks it, or carries another text, fails.
import { describe, expect, it } from "vitest";
import {
  MARKETING_FLOOR_PIECE_KINDS, MARKETING_PICTURE_FIT_RULE,
  marketingAspectsOf, marketingReferencesOf, marketingStandardsBlock,
} from "@payroll/contract";
import {
  marketingFloorJudge, marketingStandardsFor, marketingStandardsProblems,
  marketingVisualTask, marketingFloorTask,
  type MarketingFloorJudgeDeps,
} from "../../src/marketing";

const enc = new TextEncoder();
const files = (who: string) => ({ files: [
  { name: "page.png", bytes: enc.encode(who) }] });
const no = { yes: false, reason: "a different composition" };
const ANSWER = { A: { type: 8, colour: 7, layout: 8, navigation: 8,
  imagery: 7, motion: 7, interaction: 7, clarity: 9, phone: 8,
  originality: 6 },
B: { type: 8, colour: 8, layout: 8, navigation: 7, imagery: 9, motion: 5,
  interaction: 6, clarity: 6, phone: 7, originality: 8 },
C: { type: 7, colour: 7, layout: 6, navigation: 7, imagery: 7, motion: 6,
  interaction: 5, clarity: 7, phone: 5, originality: 5 },
D: { type: 8, colour: 8, layout: 7, navigation: null, imagery: 9,
  motion: null, interaction: null, clarity: 9, phone: null,
  originality: 8, absent: { navigation: "no menu drawn", motion: "a "
    + "still", interaction: "a still" } },
reskin: { A: no, B: no, C: no } };

/** The block's wrapped lines, joined again. */
const flat = (t: string) => t.replace(/\n {2}/g, " ");

describe("the block", () => {
  it("holds every aspect of every kind, its definition, the fit rule "
    + "and the references' names", () => {
    for (const kind of MARKETING_FLOOR_PIECE_KINDS) {
      const b = marketingStandardsBlock({ kind });
      for (const a of marketingAspectsOf(kind)) {
        expect(b, `${kind} ${a}`).toContain(`- ${a}: `);
      }
      for (const r of marketingReferencesOf(kind)) {
        expect(b, `${kind} ${r.id}`).toContain(r.id);
      }
      // a bare logo is judged by its own bar: no picture rule
      expect(flat(b).includes(MARKETING_PICTURE_FIT_RULE), kind)
        .toBe(kind !== "logo");
    }
  });
  it("carries the floor guidelines it is given", () => {
    const b = marketingStandardsBlock({ kind: "post", guidelines: [
      { id: "g-one", sentence: "Lead with one idea." }] });
    expect(b).toContain("- g-one: Lead with one idea.");
  });
});

describe("the judge's task carries the same block", () => {
  it("is the maker's block less the references' names (it is blind)",
    () => {
      const maker = marketingStandardsFor("post");
      const judge = marketingStandardsFor("post", undefined, true);
      const at = maker.indexOf("References it is judged beside");
      expect(at).toBeGreaterThan(0);
      expect(judge).toBe(maker.slice(0, at - 1));
      expect(judge).not.toContain("References it is judged beside");
    });
  it("the visual judge's task", () => {
    const std = marketingStandardsFor("post", undefined, true);
    expect(marketingVisualTask("post", 2, ["A: a.png", "B: b.png"], std))
      .toContain(std);
    expect(marketingVisualTask("post", 2, ["A: a.png"])).not
      .toContain(std);
  });
  it("the floor judge's task", () => {
    const std = marketingStandardsFor("concept", undefined, true);
    expect(marketingFloorTask([], "pictures", [], std)).toContain(std);
  });
  it("every call the floor judge makes carries it, in full", async () => {
    const tasks: string[] = [];
    const d: MarketingFloorJudgeDeps = {
      capture: async (u) => files(u), now: () => "2026-12-18T12:00:00.000Z",
      shuffle: <T>(a: T[]) => [...a].reverse(),
      judge: async ({ task }) => { tasks.push(task);
        return { text: JSON.stringify(ANSWER), costUsd: 0.1,
          model: "stub-judge" }; } };
    await marketingFloorJudge(d, { job: "INT-judge-loop", kind: "pictures",
      subject: "c1", round: 1, sector: "software", ours: files("ours") });
    expect(tasks.length).toBeGreaterThan(0);
    for (const t of tasks) {
      expect(marketingStandardsProblems(t, "concept", undefined, true,
        "software")).toEqual([]);
    }
  });
  it("the floor judge's block carries the job's sector, as the maker's",
    async () => {
      const tasks: string[] = [];
      const d: MarketingFloorJudgeDeps = {
        capture: async (u) => files(u),
        now: () => "2026-12-18T12:00:00.000Z",
        shuffle: <T>(a: T[]) => [...a].reverse(),
        judge: async ({ task }) => { tasks.push(task);
          return { text: JSON.stringify(ANSWER), costUsd: 0.1,
            model: "stub-judge" }; } };
      await marketingFloorJudge(d, { job: "INT-judge-loop",
        kind: "pictures", subject: "c1", round: 1, sector: "software",
        ours: files("ours") });
      expect(tasks.length).toBeGreaterThan(0);
      for (const t of tasks) {
        expect(marketingStandardsProblems(t, "concept", undefined, true,
          "software")).toEqual([]);
      }
      expect(marketingStandardsFor("concept", undefined, true, "software"))
        .not.toBe(marketingStandardsFor("concept", undefined, true));
    });
  it("a prompt without the block, or with another text, fails", () => {
    const std = marketingStandardsFor("post");
    expect(marketingStandardsProblems("Take the start step.", "post")[0])
      .toContain("does not carry the standards block of post");
    expect(marketingStandardsProblems(`x ${std} y`, "post")).toEqual([]);
    const drifted = std.replace("Picture fit:", "Picture look:");
    expect(marketingStandardsProblems(drifted, "post")).toHaveLength(1);
  });
});
