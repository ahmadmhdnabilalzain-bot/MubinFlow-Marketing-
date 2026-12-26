import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { loadPack, judgeModelFor, runEval, table, writeResult } from "../src";
import { refuseInside } from "../src/result";
import { answerOf, judge, madeUpRoot, REAL, says, scripted,
  warm } from "./kit";

const root = madeUpRoot();
const GOOD = "GOODMARK the bake date, an Arabic line, no discount.";
const BAD = "badmark buy now, half price!!";
const rule = (a: string) => a.startsWith("GOODMARK") ? 3 : 1;

beforeAll(() => warm(root), 60000);

describe("the pack", () => {
  it("reads scenarios and the lines of each rubric", () => {
    const { scenarios, unrated } = loadPack(root, "copywriter");
    expect(unrated).toEqual([]);
    expect(scenarios.map((s) => s.id)).toEqual(["1", "2"]);
    expect(scenarios[0]!.lines.map((l) => l.id)).toEqual(["level",
      "tell-1", "tell-2", "tell-3"]);
    expect(scenarios[0]!.lines[1]!.text).toBe("names the baking date");
    expect(scenarios[1]!.lines).toHaveLength(3);
  });
  it("reads the real packs' evals", () => {
    const { scenarios } = loadPack(REAL, "creative-director");
    expect(scenarios.length).toBeGreaterThan(5);
    expect(scenarios[0]!.id).toBe("1");
  });
});

describe("the run", () => {
  const go = (agent: ReturnType<typeof says>, j = judge(rule),
    extra = {}) => runEval({ root, pack: "copywriter", agentSession: agent,
    judgeSession: j, ...extra });
  it("scores a good agent above a bad one, judged twice", async () => {
    const good = await go(says(GOOD));
    const bad = await go(says(BAD));
    expect(good.totals.meanLevel).toBe(3);
    expect(bad.totals.meanLevel).toBe(1);
    expect(good.scenarios[0]!.runs[0]!.judgings).toHaveLength(2);
    expect(good.scenarios[0]!.runs[0]!.lines).toHaveLength(4);
    expect(good.totals.calls).toBe(6);
    expect(good.totals.failedJudgings).toBe(0);
  });
  it("gives the agent its own file, tools and the scenario", async () => {
    const a = says(GOOD);
    const r = await go(a, judge(rule), { only: ["1"], model: "m-other" });
    const req = a.seen[0]!;
    expect(req.system).toContain("TESTBODY");
    expect(req.system).toContain("`test-pack`");
    expect(req.tools.map((t) => t.name)).toEqual(["read",
      "knowledge_search", "artifact_submit", "escalate"]);
    expect(req.first).toContain("the bakery wants three captions");
    expect(req.model).toBe("m-other");
    expect(r.agentModel).toBe("m-other");
  });
  it("tells the judge nothing of who answered", async () => {
    const j = judge(rule);
    await go(says(GOOD), j, { only: ["1"] });
    const q = j.seen[0]!;
    expect(q.model).toBe("claude-opus-5-6");
    expect(q.tools.map((t) => t.name)).toEqual(["submit_scores"]);
    expect(q.first + q.system).not.toMatch(/sonnet|opus|agent|copywriter/i);
    expect(answerOf(q)).toBe(GOOD);
  });
  it("picks a judge that is not the agent's model", () => {
    expect(judgeModelFor("claude-opus-5-6")).toBe("claude-sonnet-5-6");
    expect(judgeModelFor("claude-sonnet-5-6")).toBe("claude-opus-5-6");
    expect(judgeModelFor("x", "y")).toBe("y");
  });
});

describe("the judging", () => {
  const go = (j: ReturnType<typeof scripted>) => runEval({ root,
    pack: "copywriter", agentSession: says(GOOD), judgeSession: j,
    only: ["1"] });
  it("fails a judging that is out of shape; never guesses", async () => {
    const r = await go(scripted(async (q) => {
      await q.dispatch("submit_scores", { scores: [{ id: "level",
        score: 9, ground: "x" }] });
    }));
    const run = r.scenarios[0]!.runs[0]!;
    expect(run.judgings.every((j) => !j.ok)).toBe(true);
    expect(run.level).toBeNull();
    expect(r.totals.failedJudgings).toBe(2);
  });
  it("fails a judging whose ground is not in the answer", async () => {
    const r = await go(scripted(async (q) => {
      const ids = [...q.first.matchAll(/^- (level|tell-\d+):/gm)]
        .map((m) => m[1]!);
      await q.dispatch("submit_scores", { scores: ids.map((id) => ({
        id, score: 3, ground: "words nobody wrote" })) });
    }));
    expect(r.scenarios[0]!.runs[0]!.judgings[0]!.error)
      .toContain("not in the answer");
  });
  it("fails a judging that does not answer at all", async () => {
    const r = await go(scripted(async () => undefined));
    expect(r.scenarios[0]!.runs[0]!.judgings[0]).toMatchObject({
      ok: false });
  });
  it("accepts not-shown on a tell, never on the level", async () => {
    const r = await go(scripted(async (q) => {
      await q.dispatch("submit_scores", { scores: [
        { id: "level", score: 2, ground: GOOD.slice(0, 10) },
        { id: "tell-1", score: "not-shown", ground: "-" },
        { id: "tell-2", score: 3, ground: "an Arabic line" },
        { id: "tell-3", score: "not-shown", ground: "-" }] });
    }));
    const j = r.scenarios[0]!.runs[0]!.judgings[0]!;
    expect(j.ok).toBe(true);
    expect(j.scores[1]!.score).toBe("not-shown");
    const bad = await go(scripted(async (q) => {
      await q.dispatch("submit_scores", { scores: [
        { id: "level", score: "not-shown", ground: "-" }] });
    }));
    expect(bad.scenarios[0]!.runs[0]!.judgings[0]!.ok).toBe(false);
  });
  it("marks a line unsettled where two judgings differ by 2", async () => {
    let n = 0;
    const j = scripted(async (q) => {
      n += 1;
      const ids = [...q.first.matchAll(/^- (level|tell-\d+):/gm)]
        .map((m) => m[1]!);
      await q.dispatch("submit_scores", { scores: ids.map((id, i) => ({
        id, ground: GOOD.slice(0, 10),
        score: id === "tell-1" ? (n === 1 ? 0 : 2)
          : id === "tell-2" ? (n === 1 ? 1 : 2) : 2 + 0 * i })) });
    });
    const run = (await go(j)).scenarios[0]!.runs[0]!;
    expect(run.lines.filter((l) => l.unsettled).map((l) => l.id))
      .toEqual(["tell-1"]);
  });
});

describe("the ceilings", () => {
  const go = (extra: object) => runEval({ root, pack: "copywriter",
    agentSession: says(GOOD), judgeSession: judge(rule), ...extra });
  it("stops at the call ceiling and says what is left", async () => {
    const r = await go({ maxCalls: 4 });
    expect(r.totals.calls).toBe(4);
    expect(r.stopped?.reason).toContain("4 calls");
    expect(r.stopped?.left.join(" ")).toContain("scenario 2");
  });
  it("stops at the spend ceiling", async () => {
    // the runner refuses a turn whose estimate passes its own limit, so
    // the first scenario must fit under the ceiling and then pass it
    const r = await go({ maxSpendMicros: 60_000,
      agentSession: says(GOOD, 70_000) });
    expect(r.stopped?.reason).toContain("spend");
    expect(r.totals.calls).toBeLessThan(6);
  });
  it("runs a scenario n times and says n", async () => {
    const r = await go({ only: ["1"], n: 2, maxCalls: 20 });
    expect(r.n).toBe(2);
    expect(r.scenarios[0]!.runs).toHaveLength(2);
    expect(r.stopped).toBeUndefined();
  });
});

describe("the result file", () => {
  it("refuses an output folder inside the repository", async () => {
    const r = await runEval({ root, pack: "copywriter", only: ["1"],
      agentSession: says(GOOD), judgeSession: judge(rule) });
    expect(() => refuseInside(path.join(REAL, "results"), REAL))
      .toThrow(/outside the repository/);
    expect(() => writeResult(path.join(REAL, "x"), REAL, r))
      .toThrow(/outside/);
    const out = mkdtempSync(path.join(tmpdir(), "eval-out-"));
    expect(() => refuseInside(out, REAL)).not.toThrow();
    const file = writeResult(out, REAL, r);
    const back = JSON.parse(readFileSync(file, "utf8"));
    expect(back).toMatchObject({ pack: "copywriter", n: 1 });
    expect(back.scenarios[0].runs[0].answer.answer).toBe(GOOD);
    expect(table([back])).toContain("| copywriter |");
  });
});

describe("quoting", () => {
  it("matches a quote through punctuation and case, not a paraphrase",
    async () => {
      const { quoted } = await import("../src");
      const ans = "Line one:\n- \"Roast date\" on every bag, AED 40.";
      expect(quoted("roast date on every bag", ans)).toBe(true);
      expect(quoted("Line one ... AED 40", ans)).toBe(true);
      expect(quoted("a date on each bag", ans)).toBe(false);
    });
});
