import { describe, expect, it } from "vitest";
import type { MarketingViewerReport } from "@payroll/contract";
import { QUESTIONS } from "@payroll/marketing-viewer-frames";
import { bothViewers, stricter } from "../src";

type A = MarketingViewerReport["answers"][number];
const ans = (problem: boolean, conf: number): A => ({ question: "motion",
  result: "answered", problemFound: problem, answerData: "x",
  confidence: conf, range: { startMs: 0, endMs: 1 } });
const na = (why: string): A => ({ question: "motion",
  result: "not-answered", reasonData: why });
const nap: A = { question: "motion", result: "not-applicable",
  reasonData: "no" };

describe("stricter", () => {
  it("a found problem beats a clean answer; less sure problem kept",
    () => {
      expect(stricter(ans(false, 0.99), ans(true, 0.2))).toEqual(
        ans(true, 0.2));
      expect(stricter(ans(true, 0.9), ans(true, 0.3))).toEqual(
        ans(true, 0.3));
    });
  it("between clean answers the less sure; a real not-answered holds",
    () => {
      expect(stricter(ans(false, 0.9), ans(false, 0.4))).toEqual(
        ans(false, 0.4));
      expect(stricter(ans(false, 0.9), na("blurred"))).toEqual(na("blurred"));
      expect(stricter(ans(true, 0.9), na("blurred"))).toEqual(ans(true, 0.9));
    });
  it("a viewer that cannot hear does not veto; n/a gives way", () => {
    const deaf = na("This viewer cannot hear.");
    expect(stricter(deaf, ans(false, 0.7))).toEqual(ans(false, 0.7));
    expect(stricter(nap, ans(false, 0.7))).toEqual(ans(false, 0.7));
    expect(stricter(nap, na("blurred"))).toEqual(na("blurred"));
  });
});

const report = (a: A, model: string, cost: number) => ({ ok: true as const,
  report: { file: "files/demo-cafe/a.mp4", model, cost,
    reportedAt: "2026-12-06T09:00:00.000Z",
    answers: QUESTIONS.map((q) => ({ ...a, question: q.id })) } as
    MarketingViewerReport });
const viewer = (r: unknown) => ({ watch: async () => r,
  listen: async () => r });

describe("bothViewers", () => {
  it("keeps the stricter answers, sums cost, keeps both reports",
    async () => {
      const seen: unknown[] = [];
      const v = bothViewers(viewer(report(ans(false, 0.9), "a", 5)) as never,
        viewer(report(ans(true, 0.5), "b", 7)) as never,
        { event: (e) => { seen.push(e); } });
      const out = await v.watch("demo-cafe", "files/demo-cafe/a.mp4");
      if (!out.ok) throw new Error("refused");
      expect(out.report.cost).toBe(12);
      expect(out.report.model).toBe("a+b");
      expect(out.report.answers.every((x) => x.result === "answered"
        && x.problemFound)).toBe(true);
      expect(JSON.stringify(seen)).toContain('"model":"a"');
      expect(JSON.stringify(seen)).toContain('"model":"b"');
    });
  it("one refusing leaves the other; both refusing is refused",
    async () => {
      const no = viewer({ ok: false, code: "not-connected", message: "off" });
      const good = viewer(report(ans(false, 0.9), "a", 5));
      const one = await bothViewers(no as never, good as never)
        .watch("c", "f");
      expect(one.ok).toBe(true);
      const two = await bothViewers(no as never, no as never)
        .watch("c", "f");
      expect(two.ok).toBe(false);
    });
});
