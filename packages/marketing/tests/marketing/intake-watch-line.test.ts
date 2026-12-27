// What the watch's line may carry: several lines go whole, a watcher's
// marks are no pass, and a line that cannot be sent is bought once.
import { describe, expect, it } from "vitest";
import { SAFE, world } from "./intake-watch-after-kit";

async function ticked(o: Partial<Parameters<typeof world>[0]>, n: number) {
  // the old message is not what was ruled, so a new one is written
  const w = await world({ passes: (r) => r !== SAFE, ...o });
  for (let i = 0; i < n; i += 1) await w.run();
  return w;
}

describe("what the watch's line may carry", () => {
  it("sends a line of two lines whole, and buys it once", async () => {
    const two = "No price is set yet.\nYou will see it in writing first.";
    const w = await ticked({ writes: two }, 8);
    const g = await w.get();
    expect(g.passed?.en).toBe(two);
    expect([w.written(), w.read.length]).toEqual([1, 2]);
  });
  it.each(["...", "-", "\u200B\u200B"])(
    "sends nothing on a watcher's %j", async (says) => {
      const w = await ticked({ says }, 3);
      const g = await w.get();
      expect(g.passed).toBeUndefined();
      expect([w.read.length, g.alarms.length]).toEqual([2, 1]);
    });
  it("holds a line that cannot be sent once, on the clock", async () => {
    const w = await ticked({ writes: "No price\u0007 is set yet." }, 8);
    expect([w.written(), w.read.length, (await w.get()).alarms.length])
      .toEqual([1, 2, 1]);
  });
});
