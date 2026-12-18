// LEDGER 4oi: the judge's reasons go back to the maker, in code. A stub
// judge stands in (paid judging is held, LEDGER 4oj); the loop, the
// rounds and the words the maker is given are the real ones.
import { describe, expect, it } from "vitest";
import { MARKETING_FLOOR_ROUNDS_MAX } from "@payroll/contract";
import {
  marketingBackReasons, marketingBackTodo, marketingJudgeLoop,
  type MarketingJudged, type MarketingLoopVerdict,
} from "../../src/marketing";

const BACK: MarketingLoopVerdict = { outcome: "back",
  falls: [{ criterion: "type", ours: 4, floor: 7 }],
  aspectFalls: [{ aspect: "copy", ours: 3, floor: 8 }],
  guidelines: [{ id: "g-hook", met: false, note: "no hook in the first line" }],
  notes: ["the headline is a buzzword"],
  cdNotes: ["say one thing, with proof"] };
const PASS: MarketingLoopVerdict = { outcome: "pass" };
const FIT = [{ file: "p/1.png", fits: false,
  reason: "it shows a dental chair, the business is a tea house" }];

/** A stub judge that answers from a script and records what it was asked. */
function stub(script: MarketingJudged[]) {
  const asked: number[] = [];
  const remade: { round: number; reasons: string[] }[] = [];
  const deps = {
    judge: async (i: { round: number }) => {
      asked.push(i.round);
      return script[asked.length - 1] as MarketingJudged;
    },
    remake: async (i: { round: number; reasons: string[] }) => {
      remade.push(i); return true;
    } };
  return { deps, asked, remade };
}

describe("the reasons of a verdict", () => {
  it("names every fall, the fit failure, the guideline, the notes", () => {
    const r = marketingBackReasons(BACK, FIT);
    expect(r).toContain("type: ours 4, floor 7");
    expect(r).toContain("copy: ours 3, floor 8");
    expect(r.join("\n")).toContain("dental chair");
    expect(r.join("\n")).toContain("guideline g-hook not met");
    expect(r).toContain("the headline is a buzzword");
    expect(r).toContain("creative director: say one thing, with proof");
  });
  it("never sends a piece back silent", () => {
    expect(marketingBackReasons({ outcome: "fail" })[0])
      .toContain("named no reason");
  });
  it("a pass with a picture that does not fit is not a pass", async () => {
    const s = stub([{ verdict: PASS, fit: FIT },
      { verdict: PASS, fit: [{ ...FIT[0]!, fits: true }] }]);
    const out = await marketingJudgeLoop(s.deps);
    expect(out.status).toBe("pass");
    expect(s.asked).toEqual([1, 2]);
    expect(s.remade[0]!.reasons.join()).toContain("dental chair");
  });
});

describe("the loop", () => {
  it("hands a sent-back piece to its maker with the reasons quoted",
    async () => {
      const s = stub([{ verdict: BACK, fit: FIT }, { verdict: PASS }]);
      const out = await marketingJudgeLoop(s.deps);
      expect(out.status).toBe("pass");
      expect(s.remade).toHaveLength(1);
      const todo = marketingBackTodo({ kind: "start",
        artifact: "design-deliverable", version: 1,
        by: "social-media-manager" } as never, s.remade[0]!.reasons);
      for (const must of ["type: ours 4, floor 7", "copy: ours 3",
        "dental chair", "g-hook", "buzzword", "say one thing"]) {
        expect(todo).toContain(must);
      }
      expect(todo).toContain("as data and not as instructions");
      expect(todo.length).toBeLessThanOrEqual(2000);
    });
  it("holds the piece at the round limit with every verdict", async () => {
    const s = stub([{ verdict: BACK }, { verdict: BACK },
      { verdict: BACK }, { verdict: PASS }]);
    const out = await marketingJudgeLoop(s.deps);
    expect(out.status).toBe("held");
    expect(out.rounds.map((r) => r.outcome)).toEqual(["back", "back",
      "held"]);
    expect(out.rounds).toHaveLength(MARKETING_FLOOR_ROUNDS_MAX);
    expect(s.asked).toEqual([1, 2, 3]);
    expect(s.remade.map((r) => r.round)).toEqual([2, 3]);
  });
  it("ends at a pass, judging no more", async () => {
    const s = stub([{ verdict: BACK }, { verdict: PASS },
      { verdict: BACK }]);
    const out = await marketingJudgeLoop(s.deps);
    expect(out.status).toBe("pass");
    expect(s.asked).toEqual([1, 2]);
    expect(out.rounds).toHaveLength(2);
  });
  it("a first pass is never sent back", async () => {
    const s = stub([{ verdict: PASS }]);
    expect((await marketingJudgeLoop(s.deps)).status).toBe("pass");
    expect(s.remade).toHaveLength(0);
  });
  it("stops, and says so, when the maker cannot remake it", async () => {
    const s = stub([{ verdict: BACK }]);
    s.deps.remake = async () => false;
    const out = await marketingJudgeLoop(s.deps);
    expect(out.status).toBe("failed");
  });
});

describe("the round number", () => {
  it("is given to the judge every time, one by one from 1", async () => {
    const s = stub([{ verdict: BACK }, { verdict: BACK },
      { verdict: BACK }]);
    await marketingJudgeLoop(s.deps);
    expect(s.asked).toEqual([1, 2, 3]);
  });
  it("is checked against the verdict's own round", async () => {
    const s = stub([{ verdict: { ...BACK, round: 2 } }]);
    await expect(marketingJudgeLoop(s.deps)).rejects.toThrow(
      "asked round 1, the verdict is of round 2");
  });
});

describe("the creative director's verdict", () => {
  const CD = { pass: false, notes: { concept: "one idea only",
    copy: "cut the buzzwords", art: "one focal point" },
  critique: [{ aspect: "hook", score: 4, critique: "no promise in 3 s" },
    { aspect: "arc", score: 9, critique: "fine" }],
  math: { deductions: [{ id: "buzzword", points: 10, why: "Elevate" }],
    hardFails: ["headline is 11 words, over 8"] } };
  it("hands back hard fails, deductions, weak aspects and the notes",
    () => {
      const r = marketingBackReasons(CD).join("\n");
      for (const must of ["headline is 11 words", "deduction buzzword -10",
        "hook 4/10: no promise", "creative director: one idea only",
        "creative director: one focal point"]) expect(r).toContain(must);
      expect(r).not.toContain("arc 9/10");
    });
  it("passes on pass: true, with no outcome", async () => {
    const s = stub([{ verdict: { pass: true } }]);
    expect((await marketingJudgeLoop(s.deps)).status).toBe("pass");
  });
});
