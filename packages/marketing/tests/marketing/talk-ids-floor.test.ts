// The visual judge's talk is one order's: two orders on one shelf with
// the same kind and subject never share it.
import { marketingReferencesOf } from "@payroll/contract";
import { marketingTalkMemory } from "@payroll/engine/marketing";
import { describe, expect, it } from "vitest";
import {
  marketingVisualJudge, marketingVisualTalkId,
  type MarketingVisualJudgeDeps,
} from "../../src/marketing";
import { evidenceOf } from "./floor-kit";

const KIND = "post" as const;
const f = (n: string) => ({ name: n, bytes: new Uint8Array([1]) });
const pictures = Object.fromEntries(marketingReferencesOf(KIND)
  .map((r) => [r.id, [f("a.png")]]));
const row = (n: number) => ({ type: n, colour: n, layout: n, imagery: n,
  clarity: n, navigation: n, originality: n, copy: n, icons: n,
  texture: n, templates: n });

/** Ours is the first candidate (no shuffle); it falls short. */
const shelf = marketingTalkMemory();
const deps: MarketingVisualJudgeDeps = { shuffle: (x) => [...x],
  now: () => "2026-12-17T09:00:00.000Z", talks: shelf,
  judge: async () => ({ text: JSON.stringify({ A: row(2), B: row(8),
    C: row(8), D: row(8), words: "A is flatter." }), costUsd: 0.1,
  model: "claude-t" }) };
const judge = (job: string) => marketingVisualJudge(deps, { job,
  kind: KIND, subject: "k", version: "1", ours: [f("o.png")], pictures,
  evidence: evidenceOf(KIND), words: `I made it for ${job}.` });

describe("the visual judge's talk", () => {
  it("is each order's own, and needs the order", async () => {
    const one = await judge("C-0001-J001");
    const two = await judge("C-0001-J002");
    expect(one.talk!.id).not.toBe(two.talk!.id);
    expect(JSON.stringify(two.talk)).not.toContain("C-0001-J001");
    expect((await shelf.get(one.talk!.id))!.turns)
      .toEqual(one.talk!.turns);
    expect(() => marketingVisualTalkId("", KIND, "k")).toThrow("job");
    await expect(judge("")).rejects.toThrow("job");
  });
});
