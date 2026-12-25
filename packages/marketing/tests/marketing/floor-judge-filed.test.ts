// Offline proof (LEDGER 4mw): the answer Opus really gave on a words-free
// concept picture (lab/w-claude-only, run 2, USD 0.247, filed on branch
// claude/w-claude-only) is a slip under the null-needs-a-reason rule; a
// repaired answer with layout scored and type null with its reason gives
// a written verdict. No paid call is made here.
import { describe, expect, it } from "vitest";
import { MarketingFloorVerdict } from "@payroll/contract";
import { marketingFloorJudge, type MarketingFloorJudgeDeps }
  from "../../src/marketing";

const enc = new TextEncoder();
const files = (who: string) => ({ files: [
  { name: "page.png", bytes: enc.encode(who) }] });
const no = { yes: false, reason: "a different composition" };
/** The filed answer, as Opus gave it (reasons shortened). */
const FILED = { A: { type: 8, colour: 7, layout: 8, navigation: 8,
  imagery: 7, motion: 7, interaction: 7, clarity: 9, phone: 8,
  originality: 6 },
B: { type: 8, colour: 8, layout: 8, navigation: 7, imagery: 9, motion: 5,
  interaction: 6, clarity: 6, phone: 7, originality: 8 },
C: { type: 7, colour: 7, layout: 6, navigation: 7, imagery: 7, motion: 6,
  interaction: 5, clarity: 7, phone: 5, originality: 5 },
D: { type: null, colour: 8, layout: null, navigation: null, imagery: 9,
  motion: null, interaction: null, clarity: 2, phone: null,
  originality: 8 },
reskin: { A: no, B: no, C: no } };
const REPAIRED = { ...FILED, D: { ...FILED.D, layout: 7, clarity: 9,
  absent: { type: "no words in the picture" } } };

function run(answers: unknown[]) {
  const calls: string[] = [];
  const d: MarketingFloorJudgeDeps = {
    capture: async (u) => files(u), now: () => "2026-12-17T12:00:00.000Z",
    shuffle: <T>(a: T[]) => [...a].reverse(),
    judge: async ({ task }) => { calls.push(task);
      return { text: JSON.stringify({ ...answers[calls.length - 1] as object,
        words: "B is flatter." }),
        costUsd: 0.25, model: "claude-opus-5-6" }; } };
  const v = marketingFloorJudge(d, { job: "INT-claude-only",
    kind: "pictures", subject: "c1", round: 1, sector: "software",
    ours: files("ours") });
  return { v, calls };
}

describe("the filed Opus answer on a words-free picture", () => {
  it("is a slip, then a repaired answer is written", async () => {
    const { v, calls } = run([FILED, REPAIRED]);
    const verdict = await v;
    expect(calls).toHaveLength(2);
    expect(calls[1]).toContain("null for type with no reason");
    expect(calls[1]).toContain("null for layout");
    expect(verdict.ours.type).toBeNull();
    expect(verdict.ours.layout).toBe(7);
    expect(verdict.absent).toEqual({ type: "no words in the picture" });
    expect(MarketingFloorVerdict.safeParse(verdict).success).toBe(true);
  });
  it("stops when the repair is the same answer", async () => {
    await expect(run([FILED, FILED]).v).rejects.toThrow("no reason");
  });
});
