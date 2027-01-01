// A talk turn's last words are on its run: the one place they outlive the
// transcript. A run of other work carries none.
import { describe, expect, it } from "vitest";
import { TASK, fakeHost, make, scripted } from "./kit";
import type { MarketingTask } from "@payroll/contract";

const LAST = "  I will warm the light.  ";
async function saidOf(task: MarketingTask, last = LAST) {
  const session = scripted(async (r) => {
    for (const text of ["Let me look.", last]) {
      r.emit({ kind: "message", text });
    }
  });
  const got = await make(session).runner.run(task.client,
    { task, tools: fakeHost().host });
  return got.ok ? got.run.saidData : got.message;
}

describe("what a run said", () => {
  it("is on a talk turn's run, its last words only", async () => {
    expect(await saidOf({ ...TASK, artifact: "consult" as never,
      agent: "graphic-designer" })).toBe("I will warm the light.");
  });
  it("is kept whole, never cut", async () => {
    const long = `${"w ".repeat(2000)}END`;
    expect(await saidOf({ ...TASK, artifact: "consult" as never,
      agent: "graphic-designer" }, long)).toBe(long);
  });
  it("is not on a run of other work", async () => {
    expect(await saidOf(TASK)).toBeUndefined();
  });
});
