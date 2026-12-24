// How much work the largest comparison does, counted as the blocks of the
// engine that run (V8 coverage), so no clock and no busy machine comes
// into it. Coverage must be on before the engine is loaded, hence the
// late import. Work inside one native call (a regex, `includes`) is not
// counted; the loose clock check in arabic-round3 stands for that.
import { Session } from "node:inspector/promises";
import { expect, it } from "vitest";
import { largestCompare } from "./support-largest-compare";

/** Counted on the code as it stands; the same on every run. */
const SMALL = 645_585;
const BIG = 10_070_835;
const SLACK = 1.25;

it("compares the largest text it allows with the work it did", async () => {
  const session = new Session();
  session.connect();
  await session.post("Profiler.enable");
  await session.post("Profiler.startPreciseCoverage",
    { callCount: true, detailed: true });
  const { marketingCompareTranscript } =
    await import("../../src/marketing/arabic-compare");
  const work = async (n: number) => {
    const input = { ...largestCompare(n), failAt: 0.2 };
    await session.post("Profiler.takePreciseCoverage");
    expect(marketingCompareTranscript(input)).toMatchObject({ ok: true,
      result: "passed" });
    const { result } = await session.post("Profiler.takePreciseCoverage");
    return result.filter((s) => s.url.includes("/src/marketing/arabic"))
      .flatMap((s) => s.functions.flatMap((f) => f.ranges))
      .reduce((sum, r) => sum + r.count, 0);
  };
  const small = await work(500);
  const big = await work(2000);
  session.disconnect();
  // far below what stands means nothing was counted
  expect(small).toBeGreaterThan(SMALL / 2);
  expect(big).toBeGreaterThan(BIG / 2);
  expect(small).toBeLessThan(SMALL * SLACK);
  expect(big).toBeLessThan(BIG * SLACK);
  expect(big / small).toBeLessThan((BIG / SMALL) * SLACK);
}, 120_000);
