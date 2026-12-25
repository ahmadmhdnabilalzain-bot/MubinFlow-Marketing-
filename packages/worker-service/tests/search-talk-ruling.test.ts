// A ruling on the search order says whether the change set stands; where
// it does not, the maker acts on it before the set is approved. A silent
// seat is asked three times in all, over any number of runs.
import { describe, expect, it } from "vitest";
import { seniorApproval } from "../src/search-talk";

const AT = "2026-12-25T00:00:00Z";
const order = () => ({ id: "o1", client: "c1", done: [],
  set: { items: [{ id: "a" }, { id: "b" }], arabicShown: false } }) as
  never as { set: { items: { id: string }[];
    approval?: { verdict: string; seat: string } };
  talks?: { acted?: string; stands?: boolean }[] };

/** A senior seat that never passes the set, so the talk goes up.
 * `acts` is what the maker says when it acts on the ruling. */
function ports(stands: boolean, acts = "Taken out as ruled.") {
  const count = { acted: 0 }, shown: unknown[] = [];
  return { count, shown,
    approve: async (_s: unknown, seat: string) =>
      ({ seat, verdict: "returned", at: "", notes: ["mend the title"] }),
    answer: async (_s: unknown, open: string) => {
      if (open !== "Ruled.") return { words: "Kept as is.", drop: [] };
      count.acted += 1;
      return { words: acts, drop: acts.trim() ? ["b"] : [] };
    },
    seen: async (_o: unknown, work: string) =>
      ({ brief: "the signed brief", client: "the client's words", work }),
    rule: async (...a: unknown[]) => { shown.push(a[2]);
      return { words: "Ruled.", stands, drop: [] }; },
    have: async () => ({ confirmed: true, words: "Accepted." }) };
}
const run = (o: object, p: object) => seniorApproval(o as never,
  p as never, AT, { seat: "senior-seat" } as never);

describe("a ruling on the search change set", () => {
  it("approves the set the ruling lets stand", async () => {
    const o = order(), p = ports(true);
    await run(o, p);
    expect(o.set.approval!.verdict).toBe("approved");
    expect(p.count.acted).toBe(0);
  });
  it("shows the ruler the brief, client's words and set", async () => {
    const o = order(), p = ports(true);
    await run(o, p);
    expect(p.shown[0]).toMatchObject({ brief: "the signed brief",
      client: "the client's words" });
    expect((p.shown[0] as { work: string }).work).toContain('"id":"a"');
  });
  it("has the maker act first where the set does not stand", async () => {
    const o = order(), p = ports(false);
    await run(o, p);
    expect(o.set.items.map((x) => x.id)).toEqual(["a"]);
    expect(o.talks![0]!.acted).toBe(AT);
    expect(o.set.approval!.verdict).toBe("approved");
  });
  it("holds, and calls a silent maker three times in all", async () => {
    const o = order(), p = ports(false, " ");
    for (let n = 0; n < 10; n += 1) {
      await expect(run(o, p)).rejects.toThrow(/held|not acted/);
    }
    expect(p.count.acted).toBe(3);
    expect(o.set.approval?.verdict).not.toBe("approved");
  });
});
