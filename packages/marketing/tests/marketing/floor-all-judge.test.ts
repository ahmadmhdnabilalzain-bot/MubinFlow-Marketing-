// The judge of the whole list (LEDGER 4nt): every reference of the kind
// with pictures is judged, ours keeps its lowest score, one reference
// above ours fails the pass, and a reference not seen blocks it.
import { describe, expect, it } from "vitest";
import {
  MarketingCdVerdict, marketingCdAspectsOf, marketingCdCount,
  marketingCdMath, marketingReferencesOf, MarketingVisualVerdict,
} from "@payroll/contract";
import {
  marketingVisualJudge, marketingVisualParse,
  type MarketingVisualJudgeDeps,
} from "../../src/marketing";
import { evidenceOf } from "./floor-kit";

const KIND = "post" as const;
const ids = marketingReferencesOf(KIND).map((r) => r.id);
const f = (n: string) => ({ name: n, bytes: new Uint8Array([1]) });
const pictures = Object.fromEntries(ids.map((id) => [id, [f("a.png")]]));
const row = (n: number, texture = n) => ({ type: n, colour: n, layout: n,
  imagery: n, clarity: n, navigation: n, originality: n, copy: n,
  icons: n, texture, templates: n });

/** A scripted seat: the score of each candidate, found by its files. */
function seat(score: (who: "ours" | string) => number, calls: string[],
  texture?: (who: string) => number):
  MarketingVisualJudgeDeps {
  const letters = ["A", "B", "C", "D"];
  return { shuffle: (x) => [...x], now: () => "2026-12-17T09:00:00.000Z",
    judge: async ({ task, files }) => {
      calls.push(task);
      const n = new Set(files.map((x) => x.name[0])).size;
      // the first candidate is ours (no shuffle); the rest are the
      // references of this call, in order
      const refs = (seat as unknown as { next: string[] }).next ?? [];
      const out: Record<string, unknown> = {};
      letters.slice(0, n).forEach((l, k) => {
        const who = k === 0 ? "ours" : refs[k - 1] ?? "x";
        out[l] = row(score(who), texture?.(who));
      });
      return { text: JSON.stringify({ ...out,
        words: "B is flatter." }), costUsd: 0.1, model: "claude-t" };
    } };
}

async function run(score: (who: string) => number, over: object = {},
  texture?: (who: string) => number) {
  const calls: string[] = [];
  let at = 0;
  const batches = Array.from({ length: Math.ceil(ids.length / 3) },
    (_, b) => ids.slice(b * 3, b * 3 + 3));
  const d = seat(score, calls, texture);
  const judge = d.judge;
  d.judge = (i) => { (seat as unknown as { next: string[] }).next =
    batches[at++] ?? []; return judge(i); };
  const v = await marketingVisualJudge(d, { job: "INT-t",
    kind: KIND, subject: "k",
    version: "1", ours: [f("o.png")], pictures,
    evidence: evidenceOf(KIND), ...over });
  return { v, calls };
}

describe("the judge beside the whole list", () => {
  it("asks a judge with no sentence twice, then stops", async () => {
    let calls = 0;
    const silent = JSON.stringify({ A: row(1), B: row(8), C: row(8),
      D: row(8) });
    await expect(marketingVisualJudge({ shuffle: (x) => [...x],
      now: () => "2026-12-17T09:00:00.000Z", judge: async () => {
        calls += 1;
        return { text: silent, costUsd: 0.1, model: "claude-t" };
      } }, { job: "INT-t",
    kind: KIND, subject: "k", version: "1", ours: [f("o.png")],
      pictures, evidence: evidenceOf(KIND) }))
      .rejects.toThrow("floor judge: no words");
    expect(calls).toBe(2);
  });
  it("judges every reference of the kind, three at a call", async () => {
    const { v, calls } = await run((w) => w === "ours" ? 9 : 6);
    expect(v.references.map((r) => r.id)).toEqual(ids);
    expect(calls).toHaveLength(Math.ceil(ids.length / 3));
    expect(v.outcome).toBe("pass");
    expect(MarketingVisualVerdict.safeParse(v).success).toBe(true);
  });
  it("fails when one reference only scores above ours", async () => {
    const { v } = await run((w) => w === "ours" ? 7
      : w === ids[4] ? 9.5 : 6);
    expect(v.outcome).toBe("fail");
    expect(v.falls.length).toBeGreaterThan(0);
  });
  it("4nu fails a piece below one aspect of one reference", async () => {
    const { v } = await run((w) => w === "ours" ? 9 : 6, {},
      (w) => w === "ours" ? 3 : 6);
    expect(v.aspectFalls.map((f) => f.aspect)).toEqual(["texture"]);
    expect(v.outcome).toBe("fail");
    expect(Object.keys(v.aspects).sort()).toEqual(["copy",
      "icons", "templates", "texture"]);
  });
  it("keeps ours lowest score of every call", async () => {
    let n = 0;
    const { v } = await run((w) => w === "ours" ? (n++ === 0 ? 9 : 5) : 6);
    expect(v.oursOverall).toBeLessThan(6);
    expect(v.outcome).toBe("fail");
  });
  it("blocks a pass while a reference has no pictures", async () => {
    const ev = evidenceOf(KIND);
    delete (ev as Record<string, unknown>)[ids[2]!];
    const { v } = await run((w) => w === "ours" ? 9 : 6,
      { evidence: ev });
    expect(v.notSeen).toEqual([ids[2]]);
    expect(v.references.map((r) => r.id)).not.toContain(ids[2]);
    expect(v.outcome).toBe("fail");
  });
  it("refuses to judge when no reference has pictures", async () => {
    await expect(run(() => 9, { evidence: {} })).rejects
      .toThrow("no reference of post has pictures");
  });
  it("reads a bad answer as a slip", () => {
    expect(() => marketingVisualParse("{}", ["A"])).toThrow();
    expect(() => marketingVisualParse("no", ["A"])).toThrow("no scores");
  });
  it("refuses a reference whose pictures were not given (4ny)", async () => {
    const [first] = ids;
    const partial = { ...pictures, [first as string]: [] };
    await expect(run(() => 9, { pictures: partial })).rejects
      .toThrow(new RegExp(`references missing: pictures of .*${first}`));
  });
});

describe("the rubric beside the floor (LEDGER 4oh)", () => {
  const faults = { template: false, headline: "Fresh tea, brewed slow",
    ctas: ["Book a table"], copy: ["Open daily."], brief: ["Open daily."],
    focal: null, hasResult: false };
  /** A rubric verdict by the contract's own figures. */
  const cdOf = (score: number) => {
    const scores = { hook: score, arc: score, brand: score, copy: score,
      restraint: score };
    const counts = marketingCdCount(faults);
    const math = marketingCdMath(KIND, false, scores, counts, false);
    return MarketingCdVerdict.parse({ kind: KIND, lang: "en", judge: "j",
      runs: 1, costUsd: 0.5, piece: { headline: faults.headline,
        ctas: faults.ctas, copy: faults.copy, facts: faults.brief,
        results: [], focal: null }, template: { yes: false, reason: "r" },
      critique: marketingCdAspectsOf(KIND).map((a) => ({ aspect: a,
        score: a === "proof" ? null : score, visual: "v", copy: "c",
        critique: "k" })), counts, math,
      notes: { concept: "c", copy: "c", art: "a" }, pass: math.pass });
  };
  const go = async (cd?: ReturnType<typeof cdOf>) => {
    const d = seat((w) => w === "ours" ? 9 : 6, []);
    let at = 0;
    const batches = Array.from({ length: Math.ceil(ids.length / 3) },
      (_, b) => ids.slice(b * 3, b * 3 + 3));
    const j = d.judge;
    d.judge = (i) => { (seat as unknown as { next: string[] }).next =
      batches[at++] ?? []; return j(i); };
    d.now = () => "2026-12-18T09:00:00.000Z";
    return marketingVisualJudge(d, { job: "INT-t",
    kind: KIND, subject: "k",
      version: "1", ours: [f("o.png")], pictures,
      evidence: evidenceOf(KIND), ...(cd ? { cd } : {}) });
  };
  it("passes beside a rubric of 80 or more", async () => {
    const v = await go(cdOf(9));
    expect(v.outcome).toBe("pass");
    expect(v.cd?.pass).toBe(true);
    expect(v.costUsd).toBeGreaterThan(0.5);
  });
  it("fails below the rubric whatever the floor says", async () => {
    const v = await go(cdOf(6));
    expect(v.outcome).toBe("fail");
  });
  it("fails with no rubric from the day of 4oh", async () => {
    expect((await go()).outcome).toBe("fail");
  });
});
