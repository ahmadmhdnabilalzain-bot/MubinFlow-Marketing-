// The arabic aspect is scored only when the order holds Arabic: an
// English order is never judged down for Arabic it did not ask for.
import { describe, expect, it } from "vitest";
import {
  MARKETING_EXTRA_ASPECTS, marketingReferencesOf,
  marketingVisualCoverageProblems, MarketingVisualVerdict,
} from "@payroll/contract";
import { marketingVisualJudge } from "../../src/marketing";
import { evidenceOf } from "./floor-kit";

const KIND = "post" as const;
const ids = marketingReferencesOf(KIND).map((r) => r.id);
const f = (n: string) => ({ name: n, bytes: new Uint8Array([1]) });
const pictures = Object.fromEntries(ids.map((id) => [id, [f("a.png")]]));
const row = (arabic: number) => ({ ...Object.fromEntries([
  "type", "colour", "layout", "imagery", "clarity", "navigation",
  "originality", ...MARKETING_EXTRA_ASPECTS].map((k) => [k, 8])), arabic });

async function judge(arabic: boolean) {
  const tasks: string[] = [];
  // no shuffle: ours is A, the references of the call follow
  const v = await marketingVisualJudge({ shuffle: (x) => [...x],
    now: () => "2026-12-17T09:00:00.000Z",
    judge: async ({ task }) => {
      tasks.push(task);
      return { costUsd: 0.1, model: "claude-t", text: JSON.stringify(
        { A: row(1), B: row(8), C: row(8), D: row(8),
          words: "B is flatter." }) };
    } }, { job: "INT-t",
    kind: KIND, subject: "k", version: "1", ours: [f("o.png")],
    pictures, evidence: evidenceOf(KIND), arabic });
  return { v, tasks };
}

const unjudged = (v: Awaited<ReturnType<typeof judge>>["v"]) =>
  marketingVisualCoverageProblems(v, evidenceOf(KIND))
    .filter((p) => p.includes("arabic"));

describe("the arabic aspect of a post", () => {
  it("is neither asked nor scored without Arabic", async () => {
    const { v, tasks } = await judge(false);
    expect(v.aspects.arabic).toBeUndefined();
    expect(v.aspectFalls.map((x) => x.aspect)).not.toContain("arabic");
    expect(tasks[0]).not.toContain('"arabic": n');
    expect(unjudged(v)).toEqual([]);
    expect(MarketingVisualVerdict.safeParse(v).success).toBe(true);
  });
  it("is scored when the order holds Arabic", async () => {
    const { v, tasks } = await judge(true);
    expect(v.aspects.arabic?.ours).toBe(1);
    expect(v.aspectFalls.map((x) => x.aspect)).toContain("arabic");
    expect(tasks[0]).toContain('"arabic": n');
  });
});
