import { describe, expect, it } from "vitest";
import {
  agreement, agreementMd, gradeOnce, gradePrompt, gradeTwice,
  lengthLine, lengthNote, shapeOf,
} from "../src";
import type { Descriptions, GradeItem } from "../src";
import { scripted } from "./kit";

const D: Descriptions = ["wrong", "junior", "fair", "good", "senior"];
const item = (id: string, answer = "a plain answer"): GradeItem => ({
  id, line: "names the baking date", reference: "REFTEXT baked 3 May",
  descriptions: D, answer });
const LIM = { maxTurns: 4, maxSeconds: 30, maxCostMicros: 1000 };

/** A judge that gives `score` for every answer. */
const gives = (score: number, feedback = "it quotes little") =>
  scripted(async (r) => {
    await r.dispatch("submit_grade", { feedback, score });
  });

describe("graded judging", () => {
  it("shows the line, reference and score meanings, feedback first",
    async () => {
      const j = gives(4);
      const g = await gradeOnce(j, "m", LIM, item("x"));
      expect(g.grade).toEqual({ feedback: "it quotes little", score: 4 });
      const q = j.seen[0]!;
      expect(q.first).toContain("[REFERENCE]\n\nREFTEXT");
      expect(q.first).toContain("- 1: wrong");
      expect(q.first).toContain("- 5: senior");
      expect(q.tools.map((t) => t.name)).toEqual(["submit_grade"]);
      const schema = q.tools[0]!.inputSchema as { required: string[];
        properties: object };
      expect(schema.required).toEqual(["feedback", "score"]);
      expect(Object.keys(schema.properties)).toEqual(
        ["feedback", "score"]);
      expect(q.system).toMatch(/`feedback` first/);
    });
  it("fails on a score outside 1 to 5 or no grade", async () => {
    const out = await gradeOnce(gives(6), "m", LIM, item("x"));
    expect(out).toMatchObject({ ok: false });
    const none = await gradeOnce(scripted(async () => {}), "m", LIM,
      item("x"));
    expect(none.error).toContain("no grade");
  });
  it("tells the judge nothing of who wrote the answer", () => {
    expect(gradePrompt(item("x"))).not.toMatch(/pack|bare|sonnet/i);
  });
});

describe("length and style control", () => {
  it("counts words and markdown marks", () => {
    const s = shapeOf("# Title\n\n- **one**\n- two `x`");
    expect(s.words).toBe(7);
    expect(s.marks).toBe(5);
    expect(s.density).toBeGreaterThan(50);
    expect(shapeOf("").density).toBe(0);
  });
  it("flags a win by the clearly longer answer, not a short one", () => {
    const long = "word ".repeat(40);
    const short = "word ".repeat(20);
    const n = lengthNote(long, short, "A");
    expect(n).toMatchObject({ longer: "A", flagged: true, ratio: 2 });
    expect(lengthNote(long, short, "B").flagged).toBe(false);
    expect(lengthNote(long, short, "tie").flagged).toBe(false);
    expect(lengthNote("a b c d", "a b c d e", "B").flagged).toBe(false);
    expect(lengthLine(n)).toContain("Flag: the win went to the longer");
    expect(lengthLine(lengthNote(short, long, "A"))).not
      .toContain("Flag");
  });
});

describe("two-judge agreement", () => {
  it("reports the rate and the lines where the judges split",
    async () => {
      const items = [item("a"), item("b"), item("c")];
      const byAnswer = (m: Record<string, number>) =>
        scripted(async (r) => {
          const id = /\[ANSWER\]\n\n(\w+)/.exec(r.first)![1]!;
          await r.dispatch("submit_grade",
            { feedback: "ok", score: m[id] });
        });
      const its = ["a", "b", "c"].map((id) => item(id, id));
      const { report } = await gradeTwice(its,
        [byAnswer({ a: 5, b: 3, c: 1 }), byAnswer({ a: 5, b: 4, c: 3 })],
        "m", LIM);
      expect(items).toHaveLength(3);
      expect(report).toMatchObject({ items: 3, both: 3, exact: 1,
        within1: 2, rate: 0.333 });
      expect(report.splits).toEqual([
        { id: "b", one: 3, two: 4, gap: 1 },
        { id: "c", one: 1, two: 3, gap: 2 }]);
      expect(agreementMd(report)).toContain("1 of 3 graded (33%)");
      expect(agreementMd(report)).toContain("- c: judge one 1");
    });
  it("lists a failed grading as a split and leaves it out of the rate",
    () => {
      const ok = (s: number) => ({ ok: true, model: "m", costMicros: 0,
        seconds: 0, grade: { feedback: "f", score: s as 1 } });
      const no = { ok: false, error: "x", model: "m", costMicros: 0,
        seconds: 0 };
      const r = agreement([item("a"), item("b")], [ok(2), no],
        [ok(2), ok(3)]);
      expect(r).toMatchObject({ both: 1, exact: 1, rate: 1 });
      expect(r.splits).toHaveLength(1);
      expect(r.splits[0]).toMatchObject({ id: "b", one: null, two: 3 });
    });
});
