// The guidelines are used (LEDGER 4mj): the packet carries them, the
// gate marks each met or not met, and one not met sends the work back
// like a low score.
import { describe, expect, it } from "vitest";
import { MarketingFloorVerdict } from "@payroll/contract";
import {
  marketingFloorGuidelines, marketingFloorGuidelinesInUse,
  marketingFloorJudge, marketingFloorMarks, marketingFloorTask,
  type MarketingFloorCapture,
} from "../../src/marketing";
import {
  checkerOn, edit, floorRoot, goodDraft, studyOf, verdicts, writerOn, rulerOn,
} from "./floor-guide-kit";

const enc = new TextEncoder();
const cap = (who: string): MarketingFloorCapture => ({ files: [
  { name: "desktop.png", bytes: enc.encode(who) },
  { name: "phone.png", bytes: enc.encode(who) }],
measures: { lcpMs: 1000, loadMs: 2000 } });
const at = (n: number) => ({ type: n, colour: n, layout: n, navigation: n,
  imagery: n, motion: n, interaction: n, clarity: n, phone: n });

const written = async () => {
  const root = floorRoot();
  const sites = studyOf(root).sites;
  const out = await marketingFloorGuidelines({ ruler: rulerOn(), root,
    writer: writerOn(() => JSON.stringify(goodDraft(sites))),
    checker: checkerOn((_, k) => verdicts(k.prompt)) });
  expect(out.status).toBe("accepted");
  return root;
};

/** A judge that scores ours 10 and the floor 7, and marks ours by
 * `met`. */
const judge = (met: (id: string) => boolean | undefined) =>
  async ({ task, files }: { task: string;
    files: { name: string; bytes: Uint8Array }[] }) => {
    const out: Record<string, unknown> = {};
    for (const f of files) {
      const n = new TextDecoder().decode(f.bytes) === "ours" ? 10 : 7;
      out[f.name[0] as string] = { ...at(n), originality: n };
    }
    out["reskin"] = Object.fromEntries(["A", "B", "C", "D"].filter((l) =>
      files.some((f) => f.name[0] === l)).map((l) => [l, { yes: false }]));
    const ids = [...task.matchAll(/^- (\S+): /gm)].map((m) => m[1] as string);
    out["guidelines"] = Object.fromEntries(ids.flatMap((id) =>
      met(id) === undefined ? [] : [[id, { met: met(id), note: "seen" }]]));
    return { text: JSON.stringify({ ...out,
        words: "B is flatter." }), costUsd: 0.1, model: "gemini-test" };
  };
const run = (root: string, j: ReturnType<typeof judge>, o: {
  round?: number; kind?: "pictures" | "page" } = {}) => {
  const kind = o.kind ?? "page";
  return marketingFloorJudge({ capture: async (u) => cap(u),
    shuffle: (a) => a, judge: j, now: () => "2026-12-17T09:00:00.000Z" },
  { job: "INT-floor", kind, subject: kind === "page" ? "v1" : "c1",
    round: o.round ?? 1, sector: "software", ours: cap("ours"),
    guidelines: marketingFloorGuidelinesInUse("art", kind, root) });
};

describe("the gate lists each guideline", () => {
  it("marks every guideline of the sector, met or not met", async () => {
    const root = await written();
    const v = await run(root, judge(() => true));
    expect(v.guidelines.map((g) => g.id)).toEqual(
      marketingFloorGuidelinesInUse("art", "page", root).map((g) => g.id));
    expect(v.guidelines.every((g) => g.met)).toBe(true);
    expect(v.outcome).toBe("pass");
  });
  it("sends the work back when one is not met, like a low score",
    async () => {
      const root = await written();
      const v = await run(root, judge((id) => id !== "general-speed"));
      expect(v.falls).toEqual([]);
      expect(v.guidelines.filter((g) => !g.met).map((g) => g.id))
        .toEqual(["general-speed"]);
      expect(v.outcome).toBe("back");
    });
  it("holds it for the operator on the last round", async () => {
    const root = await written();
    const v = await run(root, judge((id) => id !== "general-type"),
      { round: 3 });
    expect(v.outcome).toBe("held");
  });
  it("refuses a judge that leaves a guideline unmarked", async () => {
    const root = await written();
    await expect(run(root, judge((id) => id === "general-type"
      ? undefined : true))).rejects.toThrow(/general-type/);
  });
  it("refuses a verdict that passes with a guideline not met",
    async () => {
      const root = await written();
      const v = await run(root, judge((id) => id !== "general-speed"));
      expect(MarketingFloorVerdict.safeParse({ ...v, outcome: "pass" })
        .success).toBe(false);
      expect(MarketingFloorVerdict.safeParse(v).success).toBe(true);
    });
  it("asks the judge about a picture only on picture guidelines",
    async () => {
      const root = await written();
      const all = marketingFloorGuidelinesInUse("art", "page", root);
      const pics = marketingFloorGuidelinesInUse("art", "pictures", root);
      expect(pics.length).toBeGreaterThan(0);
      expect(pics.length).toBeLessThan(all.length);
      expect(pics.every((g) => g.check === "picture")).toBe(true);
      const v = await run(root, judge(() => true), { kind: "pictures" });
      expect(v.guidelines.map((g) => g.id)).toEqual(pics.map((g) => g.id));
    });
  it("puts the guidelines in the judge's task, ours only", () => {
    const t = marketingFloorTask([{ who: "ours", cap: cap("o") }], "page",
      [{ id: "g-one", sentence: "A sentence." }]);
    expect(t).toContain("- g-one: A sentence.");
    expect(t).toContain("candidate A only");
  });
  it("reads no marks where none are written", () =>
    expect(marketingFloorMarks("{}", [])).toEqual([]));
});

describe("the guidelines in use", () => {
  it("are none while none are written, and refused when stale",
    async () => {
      const root = floorRoot();
      expect(marketingFloorGuidelinesInUse("art", "any", root)).toEqual([]);
      const w = await written();
      expect(marketingFloorGuidelinesInUse("art", "any", w).length)
        .toBeGreaterThan(10);
      edit(w, "art.md", (t) => `${t}\nA new line.\n`);
      expect(() => marketingFloorGuidelinesInUse("art", "any", w))
        .toThrow(/stale/);
    });
});
