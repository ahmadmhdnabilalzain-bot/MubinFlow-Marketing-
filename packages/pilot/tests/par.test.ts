import { describe, expect, it } from "vitest";
import { newWatch, wholeRun } from "./par-kit";
import { tempRun } from "./kit";

describe("steps side by side", () => {
  it("ends with the same documents, sign-offs and counters", async () => {
    const one = newWatch(), four = newWatch();
    const a = await wholeRun(tempRun(), 1, one);
    const b = await wholeRun(tempRun(), 4, four);
    expect(one.peak).toBe(1);
    expect(four.peak).toBeGreaterThan(1);
    expect(four.peak).toBeLessThanOrEqual(4);
    expect(four.twice).toEqual([]);
    expect(b.stop?.lines).toEqual(a.stop?.lines);
    expect(b.out.documents).toEqual(a.out.documents);
    expect(b.out.tasks).toEqual(a.out.tasks);
    expect(b.out.runs).toEqual(a.out.runs);
    expect(b.out.cost).toEqual(a.out.cost);
    expect(b.out.auditKinds).toEqual(a.out.auditKinds);
    expect(b.out.auditIntact).toEqual(a.out.auditIntact);
    expect(b.out.auditCount).toEqual(a.out.auditCount);
    expect(b.out.auditIntact).toContain("true");
    expect(a.out.documents.length).toBeGreaterThan(3);
  }, 400_000);
});
