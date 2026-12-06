// The orchestrator's scripted walk on the file host: one run without a
// stop, and one stopped part-way (the process killed without closing)
// and finished in a new process from the same folder. They must end in
// the same documents, tasks, audit entries and id counter.
import { describe, expect, it } from "vitest";
import { child, tempDir } from "./kit";

// The services mint some ids at random, so two whole runs differ in
// what an entry refers to; everything else must be the same.
const shape = (a: any[]) => a.map((e) => [e.seq, e.who, e.at, e.kind,
  e.refersTo.length]);

describe("a walk stopped and resumed", () => {
  it("ends as one that was not stopped", async () => {
    const whole = await child("walk-child.ts", await tempDir(), "all");
    expect(whole.code).toBe(0);
    expect(whole.out.docs.length).toBeGreaterThan(5);
    const dir = await tempDir();
    const part = await child("walk-child.ts", dir, "part", "3");
    expect(part.signal).toBe("SIGKILL");
    const rest = await child("walk-child.ts", dir, "rest");
    expect(rest.code).toBe(0);
    expect(rest.out.docs).toEqual(whole.out.docs);
    expect(rest.out.tasks).toEqual(whole.out.tasks);
    expect(shape(rest.out.audit)).toEqual(shape(whole.out.audit));
    expect(rest.out.audit.length).toBeGreaterThan(10);
    expect(rest.out.verdict).toEqual(whole.out.verdict);
    // Notify stays in memory (its keys are lost on a restart), so the
    // resumed run may make one more inbox item, and use one more id.
    expect(rest.out.next >= whole.out.next).toBe(true);
  }, 120_000);
});
