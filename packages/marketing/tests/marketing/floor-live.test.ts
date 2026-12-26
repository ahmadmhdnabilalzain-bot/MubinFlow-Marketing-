// Motion, interaction, speed and the phone beside the whole list
// (LEDGER 4nt, 4nu, 4ny): measured facts cap the score, a reference that
// cannot be judged is a gap, and a skipped aspect is never a pass.
import { describe, expect, it } from "vitest";
import {
  marketingReferencesOf, MarketingVisualVerdict,
} from "@payroll/contract";
import {
  marketingInteractionScore, marketingMotionCap, marketingParseSpeedNotes,
  marketingPhoneCap, marketingSpeedScores, marketingVisualJudge,
  type MarketingLiveInput, type MarketingMotionFacts,
  type MarketingPhoneWidth,
} from "../../src/marketing";
import { evidenceOf } from "./floor-kit";

const KIND = "page" as const;
const ids = marketingReferencesOf(KIND).map((r) => r.id);
const f = (n: string) => ({ name: n, bytes: new Uint8Array([1]) });
const calm: MarketingMotionFacts = { fps: 30, frames: 300, pops: 0,
  deadStops: 0, stepping: 0, firstMoveS: 0.4, moveShare: 0.5 };
const width = (w: number, over: Partial<MarketingPhoneWidth> = {}):
  MarketingPhoneWidth => ({ width: w, overflow: false, targets: 10,
  smallTargets: 0, minFontPx: 13, bodyFontPx: 16, headline: true,
  action: true, ...over });
const fine = { hover: true, focus: true, menu: true, transitions: 4 };

describe("measured facts", () => {
  it("reads the figures of a reference's speed notes", () => {
    const m = marketingParseSpeedNotes(["Home loaded in 787 ms, largest "
      + "paint at 6624 ms, 917 KB moved."]);
    expect(m).toEqual({ loadMs: 787, lcpMs: 6624, kb: 917, cls: null });
    expect(marketingParseSpeedNotes("1.5 MB moved").kb).toBe(1536);
  });
  it("holds a recording with a dead stop below one without", () => {
    expect(marketingMotionCap(calm)).toBe(10);
    expect(marketingMotionCap({ ...calm, deadStops: 2 })).toBe(6);
    expect(marketingMotionCap({ ...calm, firstMoveS: null,
      moveShare: 0 })).toBe(2);
  });
  it("holds the phone below on overflow, small targets and type", () => {
    const at = (o: Partial<MarketingPhoneWidth>) => marketingPhoneCap({
      widths: [width(390), width(360, o)] });
    expect(at({})).toBe(10);
    expect(at({ overflow: true })).toBe(6);
    expect(at({ smallTargets: 2 })).toBe(9);
    expect(at({ minFontPx: 10 })).toBe(8);
    expect(at({ action: false })).toBe(7);
    expect(marketingPhoneCap({ widths: [width(390)] })).toBeNull();
  });
  it("scores interaction; unknown helps a reference, never ours", () => {
    expect(marketingInteractionScore(fine, true)).toBe(10);
    expect(marketingInteractionScore({ ...fine, hover: false }, true))
      .toBe(6);
    const unknown = { hover: null, focus: null, menu: null,
      transitions: null };
    expect(marketingInteractionScore(unknown, false)).toBe(10);
    expect(marketingInteractionScore(unknown, true)).toBe(0);
  });
});

describe("speed beside the best reference", () => {
  const refs = { a: { loadMs: null, lcpMs: 1000, kb: 500, cls: 0 },
    b: { loadMs: null, lcpMs: 3000, kb: 400, cls: 0.02 } };
  it("passes ours when no figure is worse than the best", () => {
    const s = marketingSpeedScores({ loadMs: null, lcpMs: 900, kb: 380,
      cls: 0 }, refs);
    expect(s.worse).toEqual([]);
    expect(s.ours).toBe(10);
  });
  it("holds ours below the best reference on one worse figure", () => {
    const s = marketingSpeedScores({ loadMs: null, lcpMs: 900, kb: 450,
      cls: 0 }, refs);
    expect(s.worse).toEqual(["kb"]);
    expect(s.ours as number).toBeLessThan(Math.max(
      ...Object.values(s.refs).map((x) => x as number)));
  });
  it("leaves ours unscored when a figure it lacks is held by them", () => {
    const s = marketingSpeedScores({ loadMs: 1, lcpMs: 900, kb: null,
      cls: 0 }, refs);
    expect(s.ours).toBeNull();
    expect(s.unmeasured).toEqual(["kb"]);
  });
});

/** A seat that scores ours and the references by the letters asked. */
function seat(score: { ours: number; ref: number }, calls: string[]) {
  return { shuffle: <T,>(x: T[]) => [...x],
    now: () => "2026-12-17T09:00:00.000Z",
    judge: async ({ task }: { task: string }) => {
      calls.push(task);
      const letters = [...task.matchAll(/^([A-D]): /gm)].map(
        (m) => m[1] as string);
      const live = /"(motion|phone)": n\}/.exec(task);
      const out: Record<string, unknown> = {};
      const all = letters.length ? letters : ["A", "B", "C", "D"];
      all.forEach((l = "A", k) => {
        const n = k === 0 ? score.ours : score.ref;
        out[l] = live ? { [live[1] as string]: n } : { type: n, colour: n,
          layout: n, imagery: n, clarity: n, navigation: n,
          originality: n, copy: n, icons: n, texture: n, forms: n,
          arabic: n };
      });
      return { text: JSON.stringify({ ...out,
        words: "B is flatter." }), costUsd: 0.1, model: "claude-t" };
    } };
}

const shots = (n: number) => Array.from({ length: n }, () => f("s.png"));
const everyone = <T,>(v: T) => Object.fromEntries(ids.map((id) => [id, v]));
/** Live input for every page reference; each may be overridden. */
const live = (o: Partial<MarketingLiveInput> = {}): MarketingLiveInput => ({
  motion: { ours: { facts: calm, files: shots(1) },
    refs: everyone({ facts: calm, files: shots(1) }) },
  interaction: { ours: fine, refs: everyone(fine) },
  speed: { ours: { loadMs: null, lcpMs: 900, kb: 380, cls: 0 },
    refs: everyone({ loadMs: null, lcpMs: 1000, kb: 400, cls: 0 }) },
  phone: { ours: { facts: { widths: [width(390), width(360)] },
    files: shots(2) }, refs: everyone({ facts: null, files: shots(1) }) },
  ...o });

async function run(score = { ours: 9, ref: 6 }, input = live(),
  evidence = evidenceOf(KIND)) {
  const calls: string[] = [];
  const v = await marketingVisualJudge(seat(score, calls), { kind: KIND,
    job: "INT-t", subject: "p", version: "1", ours: [f("o.png")],
    pictures: Object.fromEntries(ids.map((id) => [id, [f("a.png")]])),
    evidence, live: input });
  return { v, calls };
}

describe("the judge of the four aspects on a page", () => {
  it("scores the four aspects for ours and each", async () => {
    const { v } = await run();
    for (const a of ["motion", "interaction", "speed", "phone"] as const) {
      expect(v.ours[a], a).not.toBeNull();
      expect(v.references.every((r) => r.scores[a] !== null), a).toBe(true);
    }
    expect(v.liveGaps).toEqual([]);
    expect(v.outcome).toBe("pass");
  });
  it("fails ours below the best reference on motion", async () => {
    const { v } = await run({ ours: 5, ref: 8 });
    expect(v.falls.map((x) => x.criterion)).toContain("motion");
    expect(v.outcome).toBe("fail");
  });
  it("holds ours at the measured cap whatever the model says", async () => {
    const dead = live({ motion: { ours: { facts: { ...calm, deadStops: 3 },
      files: shots(1) }, refs: everyone({ facts: calm, files: shots(1) }) } });
    const { v } = await run({ ours: 10, ref: 7 }, dead);
    expect(v.ours.motion).toBe(4);
    expect(v.outcome).toBe("fail");
  });
  it("fails a page whose phone overflows at 360", async () => {
    const bad = live({ phone: { ours: { facts: { widths: [width(390),
      width(360, { overflow: true })] }, files: shots(2) },
    refs: everyone({ facts: null, files: shots(1) }) } });
    const { v } = await run({ ours: 9, ref: 8 }, bad);
    expect(v.ours.phone).toBe(6);
    expect(v.outcome).toBe("fail");
  });
  it("fails a slower page than the best reference on speed", async () => {
    const slow = live({ speed: { ours: { loadMs: null, lcpMs: 900,
      kb: 900, cls: 0 }, refs: everyone({ loadMs: null, lcpMs: 1000,
      kb: 400, cls: 0 }) } });
    const { v } = await run({ ours: 9, ref: 6 }, slow);
    expect(v.falls.map((x) => x.criterion)).toContain("speed");
    expect(v.outcome).toBe("fail");
  });
  it("names a reference with no recording held a gap and fails", async () => {
    const some = live();
    (some.motion as { refs: Record<string, unknown> }).refs[ids[1]!] = null;
    const { v } = await run({ ours: 9, ref: 6 }, some);
    expect(v.liveGaps).toEqual([`${ids[1]}:motion`]);
    expect(v.outcome).toBe("fail");
  });
  it("fails with no live evidence at all, never a quiet pass", async () => {
    const { v } = await run({ ours: 9, ref: 6 }, {});
    expect(v.liveGaps).toContain("ours:motion");
    expect(v.liveGaps).toContain("ours:speed");
    expect(v.outcome).toBe("fail");
  });
  it("excuses a reference the evidence marks absent", async () => {
    const ev = evidenceOf(KIND);
    const id = ids[2]!;
    (ev[id] as { aspects?: Record<string, string> }).aspects!.motion = "absent";
    const some = live();
    (some.motion as { refs: Record<string, unknown> }).refs[id] = null;
    const { v } = await run({ ours: 9, ref: 6 }, some, ev);
    expect(v.liveExcused).toEqual([`${id}:motion`]);
    expect(v.liveGaps).toEqual([]);
    expect(v.outcome).toBe("pass");
  });
  it("needs no speed where every reference marks it absent", async () => {
    const ev = evidenceOf(KIND);
    for (const id of ids) {
      (ev[id] as { aspects?: Record<string, string> }).aspects!.speed =
        "absent";
    }
    const input = live({ absent: { speed:
      "the references are not pages that load" } });
    delete input.speed;
    const { v } = await run({ ours: 9, ref: 6 }, input, ev);
    expect(v.ours.speed).toBeNull();
    expect(v.liveAbsent.speed).toBeDefined();
    expect(v.outcome).toBe("pass");
  });
});

describe("a lying pass is refused", () => {
  it("refuses a pass that skipped motion on ours", async () => {
    const { v } = await run();
    const lie = { ...v, ours: { ...v.ours, motion: null } };
    const r = MarketingVisualVerdict.safeParse(lie);
    expect(r.success).toBe(false);
    expect(JSON.stringify(r.error?.issues)).toContain("motion was "
      + "skipped on ours");
  });
  it("refuses a pass that nulled a reference without naming it", async () => {
    const { v } = await run();
    const refs = v.references.map((r, k) => k === 0 ? { ...r,
      scores: { ...r.scores, phone: null } } : r);
    const r = MarketingVisualVerdict.safeParse({ ...v, references: refs });
    expect(r.success).toBe(false);
    expect(JSON.stringify(r.error?.issues)).toContain(
      `phone was skipped on ${ids[0]}`);
  });
  it("refuses a pass that carries a gap", async () => {
    const { v } = await run();
    const r = MarketingVisualVerdict.safeParse({ ...v,
      liveGaps: [`${ids[0]}:motion`] });
    expect(r.success).toBe(false);
  });
});
