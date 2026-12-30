// A ruling reaches the maker's task as it is (owner): 90,000 characters,
// in a record the task schema takes.
import { describe, expect, it } from "vitest";
import { MarketingTask } from "@payroll/contract";
import { marketingActAsk } from
  "../../../src/marketing/services/talks-acted";

const NOW = "2026-12-25T09:00:00.000Z";

describe("a long ruling in the maker's note", () => {
  it("of 90,000 characters reaches the task whole", async () => {
    const long = `${"Show the price. ".repeat(5625)}Then stop.`;
    expect(long.length).toBeGreaterThan(90_000);
    const made: MarketingTask[] = [];
    const tx = {
      get: async () => ({ ok: false }),
      list: async () => ({ ok: true, records: [{ record: { envelope:
        { artifact: "copy-deliverable", version: 1 } } }] }),
      create: async (_c: string, _k: string, t: MarketingTask) => {
        made.push(t);
        return { ok: true };
      } };
    const talk = { id: "talk-1", client: "c1", to: "copywriter",
      consultTask: "task-0", ref: { artifact: "copy-deliverable",
        version: 1 }, turns: [{ by: "managing-director", kind: "ruling",
        text: long }] };
    expect(await marketingActAsk(tx as never, talk as never,
      { now: NOW, period: "2026-12-01-30d" }, [])).toBe(true);
    expect(MarketingTask.parse(made[0]).todo).toContain(long);
  });
});
