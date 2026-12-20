import { describe, expect, it } from "vitest";
import { assessedRecord } from "../src/assessed";
import type { ResultFile } from "../src/result";

const run = (over: Partial<ResultFile["totals"]> = {},
  top: Partial<ResultFile> = {}): ResultFile => ({
  format: "marketing-eval-result/1", pack: "copywriting", agent: "a",
  at: "2026-12-20T09:00:00Z", n: 2, unrated: [],
  judgeModels: ["claude-sonnet-5-5"], agentModel: "claude-sonnet-5-5",
  scenarios: [], totals: { calls: 4, costMicros: 1, seconds: 1,
    meanLevel: 7.5, judgings: 2, failedJudgings: 0, unsettledLines: 0,
    runsFailed: 0, ...over }, ...top });

describe("4t: a run earns an assessed record only when it was graded", () => {
  it("4t: a graded run gives pack, date, grader and score", () => {
    const r = assessedRecord(run());
    expect(r).toMatchObject({ ok: true, record: {
      file: "copywriting-2026-12-20.md" } });
    const text = r.ok ? r.record.text : "";
    expect(text).toMatch(/^pack: copywriting$/m);
    expect(text).toMatch(/^date: 2026-12-20$/m);
    expect(text).toMatch(/^grader: claude-sonnet-5-5$/m);
    expect(text).toMatch(/^score: 7.5$/m);
  });
  it("4t: no score, no grader, or a failed run earns none", () => {
    expect(assessedRecord(run({ meanLevel: null }))).toMatchObject(
      { ok: false });
    expect(assessedRecord(run({}, { judgeModels: [] }))).toMatchObject(
      { ok: false });
    expect(assessedRecord(run({ runsFailed: 1 }))).toMatchObject(
      { ok: false });
    expect(assessedRecord(run({ failedJudgings: 1 }))).toMatchObject(
      { ok: false });
  });
});
