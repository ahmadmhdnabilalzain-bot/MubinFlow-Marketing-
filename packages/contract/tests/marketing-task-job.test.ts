import { describe, expect, it } from "vitest";
import { MarketingTask } from "../src";

const task = { id: "00000000-0000-4000-8000-0000000000f1",
  client: "internal", agent: "copywriter", artifact: "website-copy",
  step: "start", todo: "Answer the question.", builtFrom: [],
  period: "2026-12-01-31d", version: 1, state: "running",
  createdAt: "2026-12-16T09:00:00.000Z" };
const ok = (jobNumber?: string) => MarketingTask.safeParse(
  jobNumber === undefined ? task : { ...task, jobNumber }).success;

describe("a task's job number", () => {
  it("takes a client job, an internal job, or none", () => {
    expect(ok("C-0042-J007")).toBe(true);
    expect(ok("INT-knowledge-access")).toBe(true);
    expect(ok()).toBe(true);
  });
  it("refuses any other shape", () => {
    for (const bad of ["INT-", "INT-Upper", "int-x", "INT-x y",
      "C-0042-7", "J001", `INT-${"a".repeat(61)}`]) {
      expect(ok(bad), bad).toBe(false);
    }
  });
});
