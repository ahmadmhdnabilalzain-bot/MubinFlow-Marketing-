// No reference site re-skinned (LEDGER 4mt): the judge is asked, per
// floor site shown, whether ours re-skins it; any yes sends the work back
// whatever the scores say; a missing answer is a slip, asked again once.
import { describe, expect, it } from "vitest";
import {
  MARKETING_FLOOR_NO_RESKIN, MarketingFloorVerdict,
} from "@payroll/contract";
import {
  marketingFloorJudge, marketingFloorLayoutVerdict, marketingFloorReskins,
  type MarketingFloorCapture, type MarketingFloorJudgeDeps,
} from "../../src/marketing";
import { floorText } from "../../src/marketing/services/council-prompts";
import { input } from "./council-kit";
import { verdictOf } from "./floor-kit";

const enc = new TextEncoder();
const cap = (who: string): MarketingFloorCapture => ({ files: [
  { name: "desktop.png", bytes: enc.encode(who) }],
measures: null });
const at = (n: number) => ({ type: n, colour: n, layout: n, navigation: n,
  imagery: n, motion: n, interaction: n, clarity: n, phone: n });
const NOW = () => "2026-12-17T09:00:00.000Z";

type Say = (letter: string, who: string) => unknown;
/** A judge that scores ours 10, the floor 8, and answers the re-skin
 * question with `say` (a letter and whose it is); `calls` keeps tasks. */
const judge = (say: Say, calls: string[] = []):
  MarketingFloorJudgeDeps["judge"] => async ({ task, files }) => {
  calls.push(task);
  const out: Record<string, unknown> = {};
  const reskin: Record<string, unknown> = {};
  for (const f of files) {
    const l = f.name[0] as string, who = new TextDecoder().decode(f.bytes);
    out[l] = { ...at(who === "ours" ? 10 : 8), originality:
      who === "ours" ? 10 : 8 };
    const a = who === "ours" ? undefined : say(l, who);
    if (a !== undefined) reskin[l] = a;
  }
  return { text: JSON.stringify({ ...out, reskin,
    words: "B is flatter." }), costUsd: 0.25,
    model: "gemini-test" };
};
const no = () => ({ yes: false });
const run = (j: MarketingFloorJudgeDeps["judge"], round = 1) =>
  marketingFloorJudge({ capture: async (u) => cap(u), shuffle: (a) => a,
    judge: j, now: NOW }, { job: "INT-floor", kind: "page", subject: "v1",
    round, sector: "software", ours: { ...cap("ours"),
      measures: { lcpMs: 1000, loadMs: 1500 } } });

describe("the judge's re-skin question", () => {
  it("passes a page the judge says re-skins nothing", async () => {
    const v = await run(judge(no));
    expect(v.reskin).toEqual([]);
    expect(v.outcome).toBe("pass");
  });
  it("sends the work back on any yes, whatever the scores, and writes "
    + "the reason into the verdict", async () => {
    const v = await run(judge((l) => l === "C"
      ? { yes: true, reason: "same hero, grid and footer order" } : no()));
    expect(v.falls).toEqual([]);
    expect(v.summary.ours.aesthetics).toBeGreaterThanOrEqual(
      v.summary.best.aesthetics! + 1);
    expect(v.outcome).toBe("back");
    expect(v.reskin).toHaveLength(1);
    expect(v.reskin[0]).toMatchObject({ by: "judge",
      reason: "same hero, grid and footer order" });
    expect(v.shown).toContain(v.reskin[0]!.url);
  });
  it("holds a re-skin for the operator after the two returns", async () => {
    const v = await run(judge(() => ({ yes: true, reason: "same" })), 3);
    expect(v.outcome).toBe("held");
  });
  it("asks the question, for every floor letter, without saying whose "
    + "any is", async () => {
    const calls: string[] = [];
    await run(judge(no, calls));
    expect(calls[0]).toMatch(/re-skins/);
    expect(calls[0]).toMatch(/"reskin"/);
    expect(calls[0]).not.toMatch(/\bours\b/);
  });
  it("refuses a verdict that claims a pass beside a re-skin", () => {
    const v = verdictOf({ job: "INT-floor", subject: "v1", ours: 8 });
    const bad = { ...v, reskin: [{ url: v.floor[0]!.url, by: "judge",
      reason: "same" }] };
    expect(MarketingFloorVerdict.safeParse(bad).success).toBe(false);
    expect(MarketingFloorVerdict.safeParse({ ...bad, outcome: "back" })
      .success).toBe(true);
  });
});

describe("a missing re-skin answer is a slip", () => {
  it("is asked again once, with the same pictures, and both calls are "
    + "paid", async () => {
    const calls: string[] = [];
    const j = judge(no, calls);
    const wrapped: MarketingFloorJudgeDeps["judge"] = async (x) => {
      const r = await j(x);
      if (calls.length > 1) return r;
      const o = JSON.parse(r.text) as Record<string, unknown>;
      delete o["reskin"];
      return { ...r, text: JSON.stringify(o) };
    };
    const v = await run(wrapped);
    expect(calls).toHaveLength(2);
    expect(calls[1]).toContain("broke the shape asked for");
    expect(calls[1]).toContain("no re-skin answer");
    expect(v.costUsd).toBe(0.5);
    expect(v.outcome).toBe("pass");
  });
  it("stops the judgement when the answer slips twice", async () => {
    const calls: string[] = [];
    await expect(run(judge((l) => (l === "B" ? undefined : no()), calls)))
      .rejects.toThrow(/no re-skin answer/);
    expect(calls).toHaveLength(2);
  });
  it("is a slip when a yes has no reason or the answer is not a "
    + "boolean", () => {
    const sites = [{ letter: "B", url: "https://a.example" }];
    const say = (x: unknown) => JSON.stringify({ reskin: { B: x } });
    expect(() => marketingFloorReskins(say({ yes: true }), sites))
      .toThrow(/no reason/);
    expect(() => marketingFloorReskins(say({ yes: "yes" }), sites))
      .toThrow(/no re-skin answer/);
    expect(() => marketingFloorReskins("{}", sites))
      .toThrow(/no re-skin answer/);
  });
});

describe("the layout fingerprint's verdict", () => {
  const nearest = [0.93, 0.5, 0.4].map((similarity, i) => ({
    url: `https://site${i}.example`, similarity, sections: "hero 2/2" }));
  const make = (n = nearest, threshold = 0.8) =>
    marketingFloorLayoutVerdict({ job: "INT-floor", kind: "page",
      subject: "v1", round: 1, sector: "software", nearest: n, threshold,
      now: NOW });
  it("sends a page back before any paid call, naming the site", () => {
    const v = make();
    expect(v.outcome).toBe("back");
    expect(v.costUsd).toBe(0);
    expect(v.reskin).toHaveLength(1);
    expect(v.reskin[0]).toMatchObject({ url: "https://site0.example",
      by: "layout" });
    expect(v.reskin[0]!.reason).toContain("hero 2/2");
  });
  it("is refused where no site reaches the threshold", () => {
    expect(() => make(nearest, 0.95)).toThrow(/threshold/);
  });
  it("is never a pass: a verdict with nothing judged and no re-skin is "
    + "refused", () => {
    const v = make();
    expect(MarketingFloorVerdict.safeParse({ ...v, reskin: [],
      outcome: "pass" }).success).toBe(false);
  });
});

describe("the makers are told, once, from one constant", () => {
  it("puts the no-re-skin rule where the council is handed the floor",
    () => {
      expect(floorText(input)).toContain(MARKETING_FLOOR_NO_RESKIN);
      expect(MARKETING_FLOOR_NO_RESKIN).toMatch(/never reproduce/);
    });
});
