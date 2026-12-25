// Nothing that can stop a paid run is left to the run (LEDGER 4mq): the
// rehearsal, the receipt, every input check, the cap against the worst
// case, and the guard on how long an answer may be.
import {
  existsSync, mkdtempSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MARKETING_FLOOR_ROUNDS_BACK_MAX } from "@payroll/contract";
import {
  MARKETING_FLOOR_GATE_FIXES_MAX,
} from "../../src/marketing/services/floor-guide-limits";

const BACK = MARKETING_FLOOR_ROUNDS_BACK_MAX + MARKETING_FLOOR_GATE_FIXES_MAX;
import {
  marketingFloorCheckerCallUsd, marketingFloorCheckerCeilings,
  marketingFloorMaxOut,
  marketingFloorPlan as floorPlan,
  marketingFloorTimeoutProblems as floorTimeoutProblems,
  marketingFloorWorstCaseUsd as floorWorstCaseUsd, marketingFloorPreflight,
  marketingFloorReceiptProblems, marketingFloorRehearse,
  marketingFloorWriteReceipt, MARKETING_FLOOR_LIMITS,
  marketingFloorTalkCalls,
} from "../../src/marketing";
import {
  floorNoArabic, floorPromptKey,
} from "../../src/marketing/services/floor-guide-prompts";
import {
  floorPartsDir,
} from "../../src/marketing/services/floor-guide-parts";
import {
  CHECKER_MODEL, edit, FLOOR, floorRoot, studyOf, WRITER_MODEL,
} from "./floor-guide-kit";

const PRICES = { inUsdPerToken: 3e-6, outUsdPerToken: 15e-6 };
/** The writer's confirmations of the rulings, at these prices. */
const confirms = () => marketingFloorTalkCalls().writer.reduce((t, c) => t
  + c.inTokens * PRICES.inUsdPerToken + c.limit * PRICES.outUsdPerToken, 0);
const seats = { writer: { id: "w", vendor: "anthropic", model: WRITER_MODEL },
  checker: { id: "c", vendor: "anthropic", model: CHECKER_MODEL } };
const pre = (root: string, o: object = {}) => marketingFloorPreflight({
  root, job: "INT-floor-test", ...seats, prices: PRICES, cap: null,
  live: false, ...o });

describe("the rehearsal", () => {
  it("passes every gate, the checker and the filing, in a copy",
    async () => {
      const root = floorRoot();
      const r = await marketingFloorRehearse({ root,
        writerModel: WRITER_MODEL, checkerModel: CHECKER_MODEL });
      expect(r.problems).toEqual([]);
      expect(r.ok).toBe(true);
      expect(r.steps).toHaveLength(11);
      expect(r.repairs).toBeGreaterThanOrEqual(2);
      expect(existsSync(path.join(root, "org/floor-guidelines.json")))
        .toBe(false);
    });
  it("refuses to rehearse with a seat the run would refuse", async () => {
    await expect(marketingFloorRehearse({ root: floorRoot(),
      writerModel: "gemini-9-other", checkerModel: CHECKER_MODEL }))
      .rejects.toThrow(/no Gemini/);
  });
});

describe("the receipt of a rehearsal", () => {
  const file = () => path.join(mkdtempSync(path.join(tmpdir(), "rcpt-")),
    "r.json");
  const at = "2026-12-17T08:00:00.000Z";
  const now = Date.parse(at);
  it("is needed: none, old and other inputs are refused", () => {
    const f = file();
    expect(marketingFloorReceiptProblems(f, "abc", now)[0])
      .toMatch(/no rehearsal passed/);
    marketingFloorWriteReceipt(f, { inputsHash: "abc", at, rehearsal: {} });
    expect(marketingFloorReceiptProblems(f, "abc", now + 59 * 60_000))
      .toEqual([]);
    expect(marketingFloorReceiptProblems(f, "abc", now + 61 * 60_000)[0])
      .toMatch(/older than an hour/);
    expect(marketingFloorReceiptProblems(f, "other", now)[0])
      .toMatch(/other inputs/);
    writeFileSync(f, "not json");
    expect(marketingFloorReceiptProblems(f, "abc", now)[0])
      .toMatch(/cannot be read/);
  });
  it("is for these inputs only: a changed study file voids it", () => {
    const root = floorRoot();
    const a = pre(root).inputsHash;
    expect(a).toMatch(/^[a-f0-9]{64}$/);
    expect(pre(root).inputsHash).toBe(a);
    edit(root, "type.md", (t) => `${t}\nOne more thing.\n`);
    expect(pre(root).inputsHash).not.toBe(a);
    expect(pre(floorRoot(), { writer: { ...seats.writer, model:
      "gemini-9-x" } }).inputsHash).not.toBe(a);
  });
});

describe("every input check, up front", () => {
  it("passes a good input, offline", () => {
    const p = pre(floorRoot());
    expect(p.problems).toEqual([]);
    expect(p.plan.length).toBeGreaterThan(2);
  });
  it("refuses a study that is not there", () => {
    const p = pre(mkdtempSync(path.join(tmpdir(), "empty-")));
    expect(p.problems.join()).toMatch(/no study folder/);
  });
  it("refuses wrong seats and a job that is no job number", () => {
    const p = pre(floorRoot(), { job: "my job", checker: { ...seats.checker,
      model: WRITER_MODEL } });
    expect(p.problems.join("\n")).toMatch(/different models/);
    expect(p.problems.join("\n")).toMatch(/not a job number/);
  });
  it("holds Claude seats to no cap, whatever the job holds (4nd)", () => {
    expect(pre(floorRoot(), { live: true }).problems).toEqual([]);
  });
  it("keeps parts per writer model, never reusing another's", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "parts-"));
    floorPartsDir(dir, "claude-sonnet-5-5").put("k", "mine");
    expect(floorPartsDir(dir, "claude-sonnet-5-5").get("k")).toBe("mine");
    expect(floorPartsDir(dir, "gemini-4-neon").get("k")).toBeUndefined();
  });
  it("passes with spend above the cap when every seat is Claude (4nd)",
    () => {
      const root = floorRoot();
      const worst = pre(root).worstUsd;
      expect(worst).toBeGreaterThan(0); // still computed, for information
      const p = pre(root, { live: true, cap: { capUsd: 1, spentUsd: 50 } });
      expect(p.problems).toEqual([]);
      expect(p.worstUsd).toBe(worst);
    });
  it("refuses a folder it cannot write", () => {
    const root = floorRoot();
    const f = path.join(root, "a-file");
    writeFileSync(f, "x");
    expect(pre(root, { partsDir: path.join(f, "parts") }).problems.join())
      .toMatch(/is not writable/);
  });
  it("sends no Arabic script to Gemini, whatever the study holds", () => {
    const root = floorRoot();
    edit(root, "type.md", (t) => `${t}\nA menu word: \u0627\u0644\u0639.\n`);
    const p = pre(root);
    expect(p.problems).toEqual([]);
    expect(p.plan.some((c) => /[\u0600-\u06FF]/.test(c.prompt))).toBe(false);
    expect(floorNoArabic("a \u0627\u0644 b"))
      .toBe("a [Arabic word left out] b");
  });
});

describe("the worst case and the time of an answer", () => {
  it("is every planned call at its limit plus the budget on the dearest",
    () => {
      const plan = floorPlan(studyOf(floorRoot()));
      const cost = (c: (typeof plan)[number]) => c.inTokens
        * PRICES.inUsdPerToken + c.limit * PRICES.outUsdPerToken;
      const first = plan.filter((c) => c.kind !== "revision");
      const rev = plan.find((c) => c.kind === "revision")!;
      const want = first.reduce((t, c) => t + cost(c), 0)
        + BACK * cost(rev) + 2 * Math.max(...plan.map(cost)) + confirms();
      expect(floorWorstCaseUsd(plan, PRICES)).toBeCloseTo(want, 10);
      expect(floorWorstCaseUsd(plan, { inUsdPerToken: 0,
        outUsdPerToken: 0 })).toBe(0);
    });
  it("gives each call 1.5 times its expected answer, never past the time",
    () => {
      for (const c of floorPlan(studyOf(floorRoot()))) {
        expect(c.limit).toBe(Math.min(marketingFloorMaxOut(),
          Math.ceil(c.expectOut * 1.5)));
      }
    });
  it("is one total: writer calls, checker calls and the budget on the "
    + "dearest of either", () => {
    const study = studyOf(floorRoot());
    const plan = floorPlan(study);
    const checker = marketingFloorCheckerCeilings(study);
    const cost = (c: (typeof plan)[number]) => c.inTokens
      * PRICES.inUsdPerToken + c.limit * PRICES.outUsdPerToken;
    const first = plan.filter((c) => c.kind !== "revision");
    const rev = plan.find((c) => c.kind === "revision")!;
    const dearest = Math.max(...plan.map(cost), ...checker);
    const want = first.reduce((t, c) => t + cost(c), 0) + BACK * cost(rev)
      + checker.reduce((t, c) => t + c, 0) + 2 * dearest + confirms();
    expect(floorWorstCaseUsd(plan, PRICES, new Set(), checker))
      .toBeCloseTo(want, 8);
    const p = pre(floorRoot());
    expect(p.worstUsd).toBeCloseTo(want, 8);
    expect(p.checkerCeilingUsd).toBeCloseTo(checker.reduce((t, c) => t + c,
      0), 8);
  });
  it("counts the ruling, both confirmations and a dropped one's check",
    () => {
      const t = marketingFloorTalkCalls();
      // a talk goes up on its third refusal or in the last round
      expect(t.rounds).toBe(2);
      expect(t.writer).toHaveLength(t.rounds);
      // per ruling round the ruler and the checker; per round back one
      // check of what the writer dropped
      expect(t.claudeUsd).toHaveLength(2 * t.rounds
        + MARKETING_FLOOR_ROUNDS_BACK_MAX);
      expect(t.claudeUsd.every((c) => c >= 0.1)).toBe(true);
      const all = marketingFloorCheckerCeilings(studyOf(floorRoot()));
      expect(all.slice(-t.claudeUsd.length)).toEqual(t.claudeUsd);
      expect(floorWorstCaseUsd([], { inUsdPerToken: 1, outUsdPerToken: 0 }))
        .toBe(t.writer.reduce((n, c) => n + c.inTokens, 0));
    });
  it("holds a checker call to 1.5 times the measured cost of its text", () => {
    const rate = 2 * 0.8553 / 161_588;
    expect(marketingFloorCheckerCallUsd(200_000)).toBeCloseTo(1.5 * rate
      * 200_000, 1);
    expect(marketingFloorCheckerCallUsd(10)).toBe(0.1);
    expect(marketingFloorCheckerCallUsd(400_000)).toBeGreaterThan(
      marketingFloorCheckerCallUsd(200_000));
  });
  it("counts a kept part as costing nothing", () => {
    const plan = floorPlan(studyOf(floorRoot()));
    const kept = new Set(plan.filter((c) => c.kind !== "revision")
      .map((c) => floorPromptKey(c.prompt)));
    expect(floorWorstCaseUsd(plan, PRICES, kept))
      .toBeLessThan(floorWorstCaseUsd(plan, PRICES));
  });
  it("limits an answer to what ends before a call's time ends", () => {
    const L = MARKETING_FLOOR_LIMITS;
    expect(marketingFloorMaxOut() / L.tokensPerSecond * 1000)
      .toBeLessThanOrEqual(L.callMs - L.marginMs);
  });
  it("refuses a plan with a call whose answer is expected too long", () => {
    const plan = floorPlan(studyOf(floorRoot()));
    expect(floorTimeoutProblems(plan)).toEqual([]);
    const long = plan.map((c, i) => i === 1 ? { ...c, expectOut: 40_000 }
      : c);
    expect(floorTimeoutProblems(long)[0]).toMatch(/Split it/);
  });
  it("keeps every call of the real plan inside the limit", () => {
    const plan = floorPlan(studyOf(floorRoot()));
    for (const c of plan) {
      expect(c.expectOut).toBeLessThanOrEqual(marketingFloorMaxOut());
    }
  });
});
