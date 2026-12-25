// A preview image must match its concept (LEDGER 4qh): the judge says,
// for ours only, whether the image shows the concept's layout, section
// order, palette and hero; any point not met sends the image back like a
// fall short, whatever the scores say; a missing mark is a slip, asked
// again once.
import { describe, expect, it } from "vitest";
import { MarketingFloorVerdict } from "@payroll/contract";
import {
  marketingFloorJudge, type MarketingFloorCapture,
  type MarketingFloorJudgeDeps,
} from "../../src/marketing";

const enc = new TextEncoder();
const cap = (who: string): MarketingFloorCapture => ({ files: [
  { name: "desktop.png", bytes: enc.encode(who) }], measures: null });
const at = (n: number) => ({ type: n, colour: n, layout: n, navigation: n,
  imagery: n, motion: n, interaction: n, clarity: n, phone: n });
const NOW = () => "2026-12-19T09:00:00.000Z";
const MARKS = ["layout", "order", "palette", "hero"];

/** A judge that scores ours 10 and the floor 8 and marks the match of
 * ours with `met(point)`; `calls` keeps the tasks. */
const judge = (met: (p: string) => boolean | undefined,
  calls: string[] = []): MarketingFloorJudgeDeps["judge"] =>
  async ({ task, files }) => {
    calls.push(task);
    const out: Record<string, unknown> = {};
    const reskin: Record<string, unknown> = {};
    for (const f of files) {
      const who = new TextDecoder().decode(f.bytes);
      out[f.name[0] as string] = { ...at(who === "ours" ? 10 : 8),
        originality: who === "ours" ? 10 : 8 };
      if (who !== "ours") reskin[f.name[0] as string] = { yes: false };
    }
    const match = Object.fromEntries(MARKS.flatMap((p) => met(p) === undefined
      ? [] : [[p, { met: met(p), note: met(p) ? "" : "not shown" }]]));
    return { text: JSON.stringify({ ...out, reskin, match,
      words: "B is flatter." }),
      costUsd: 0.25, model: "judge-test" };
  };
const run = (j: MarketingFloorJudgeDeps["judge"], concept?: string,
  round = 1) => marketingFloorJudge({ capture: async (u) => cap(u),
  shuffle: (a) => a, judge: j, now: NOW }, { job: "INT-floor",
  kind: "pictures", subject: "council-1", round, sector: "software",
  ours: cap("ours"), ...(concept ? { concept } : {}) });

describe("4qh: the judge says whether the image matches its concept", () => {
  it("4qh: a match on all four points passes and is in the verdict",
    async () => {
      const v = await run(judge(() => true), "Layout: header > hero");
      expect(v.outcome).toBe("pass");
      expect(v.matches!.map((m) => m.point)).toEqual(MARKS);
      expect(MarketingFloorVerdict.safeParse(v).success).toBe(true);
    });
  it("4qh: a mismatch is a fail whatever the scores say; the second is "
    + "held", async () => {
    const calls: string[] = [];
    const v = await run(judge((p) => p !== "hero", calls), "Layout: x");
    expect(v.falls).toEqual([]);
    expect(v.outcome).toBe("back");
    expect(v.matches!.find((m) => m.point === "hero")!.met).toBe(false);
    expect(calls[0]).toMatch(/"match"/);
    expect(calls[0]).toContain("Layout: x");
    expect(calls[0]).not.toMatch(/\bours\b/);
    const again = await run(judge((p) => p !== "hero"), "Layout: x", 3);
    expect(again.outcome).toBe("held");
  });
  it("4qh: a missing mark is a slip, asked again once", async () => {
    const calls: string[] = [];
    let n = 0;
    const j = judge((p) => (n === 0 && p === "order" ? undefined : true),
      calls);
    const wrapped: MarketingFloorJudgeDeps["judge"] = async (x) => {
      const r = await j(x);
      n += 1;
      return r;
    };
    const v = await run(wrapped, "Layout: x");
    expect(calls).toHaveLength(2);
    expect(v.outcome).toBe("pass");
  });
  it("4qh: with no concept nothing is asked and nothing is recorded",
    async () => {
      const calls: string[] = [];
      const v = await run(judge(() => false, calls));
      expect(calls[0]).not.toMatch(/"match"/);
      expect(v.matches).toBeUndefined();
      expect(v.outcome).toBe("pass");
    });
  it("4qh: a verdict that claims a pass beside a mismatch is refused",
    async () => {
      const v = await run(judge(() => true), "c");
      const bad = { ...v, matches: v.matches!.map((m, i) => i === 0
        ? { ...m, met: false } : m) };
      expect(MarketingFloorVerdict.safeParse(bad).success).toBe(false);
      expect(MarketingFloorVerdict.safeParse({ ...bad, outcome: "back" })
        .success).toBe(true);
    });
});
