// A ruling on the search order says whether the change set stands; where
// it does not, the maker acts on it before the set is approved. A silent
// seat is asked three times in all, over any number of runs.
import {
  marketingTalkNeedsPerson, marketingTalkRetry, type MarketingTalk,
} from "@payroll/engine/marketing";
import { describe, expect, it } from "vitest";
import { seniorApproval } from "../src/search-talk";
import { passClock } from "./pass-clock-kit";
import { pointedSeats }
  from "../../../tools/lib/points-testkit.mjs";

const AT = "2026-12-25T00:00:00Z";
const order = () => ({ id: "o1", client: "c1", done: [],
  set: { items: [{ id: "a" }, { id: "b" }], arabicShown: false } }) as
  never as { set: { items: { id: string }[];
    approval?: { verdict: string; seat: string } };
  talks?: { acted?: string; stands?: boolean }[] };

/** A senior seat that never passes the set, so the talk goes up.
 * `acts` is what the maker says when it acts on the ruling, `drop` what
 * it takes out then, `reads` the senior's verdict on the changed set. */
function ports(stands: boolean, acts = "Taken out as ruled.",
  drop = ["b"], reads: { verdict: string; notes: string[];
    coded?: boolean } = { verdict: "approved", notes: ["As ruled."] }) {
  const count = { acted: 0, read: 0, all: 0 }, shown: unknown[] = [];
  const given: [string[], string][] = [];
  return pointedSeats({ count, shown, given,
    approve: async (_s: unknown, seat: string) => {
      count.all += 1;
      if (count.acted === 0) {
        return { seat, verdict: "returned", at: "",
          notes: ["mend the title"] };
      }
      count.read += 1;
      shown.push(_s);
      return { seat, at: "", ...reads };
    },
    answer: async (_s: unknown, open: string) => {
      count.all += 1;
      given.push([(_s as { items: { id: string }[] }).items.map((x) => x.id),
        open]);
      if (open !== "Ruled.") return { words: "Kept as is.", drop: [] };
      count.acted += 1;
      return { words: acts, drop: acts.trim() ? drop : [] };
    },
    seen: async (_o: unknown, work: string) =>
      ({ brief: "the signed brief", client: "the client's words", work }),
    rule: async (...a: unknown[]) => { shown.push(a[2]);
      return { words: "Ruled.", stands, drop: [] }; },
    have: async () => ({ confirmed: true, words: "Accepted." }) });
}
const run = (o: object, p: object, at = AT) => seniorApproval(o as never,
  p as never, at, { seat: "senior-seat" } as never);

describe("a ruling on the search change set", () => {
  it("is put as a take-back with the whole case", async () => {
    const p = ports(false), put: unknown[] = [];
    let noes = 0, rulings = 0;
    // a "stands" after "does not stand" is what goes to the take-back
    await run(order(), pointedSeats({ ...p, rule: async () => ({ drop: [],
      words: "Ruled.", stands: (rulings += 1) > 1 }),
    have: async () => (noes += 1) === 1
      ? { confirmed: false, words: "Which title?" }
      : { confirmed: true, words: "Accepted." },
    takeBack: async (...a: unknown[]) => { put.push(a[3]);
      return '{"takeBack":true,"words":"It may go on."}'; } }));
    expect(put[0]).toMatchObject({ brief: "the signed brief",
      client: "the client's words" });
  });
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
    // the maker is given the ruling whole beside the set as it stood
    expect(p.given.at(-1)).toEqual([["a", "b"], "Ruled."]);
    expect(o.set.items.map((x) => x.id)).toEqual(["a"]);
    expect(o.talks![0]!.acted).toBe(AT);
    expect(o.set.approval).toMatchObject({ verdict: "approved",
      seat: "senior-seat", notes: ["As ruled."] });
    // the senior who asked read the set as changed
    expect((p.shown.at(-1) as { items: unknown[] }).items)
      .toEqual([{ id: "a" }]);
  });
  const NOT_APPROVED = [
    ["nothing in the set changed", ports(false, "Done.", [])],
    ["the senior says no to the changed set", ports(false, "Done.", ["b"],
      { verdict: "returned", notes: ["b was needed"] })],
    ["the senior's yes has no words", ports(false, "Done.", ["b"],
      { verdict: "approved", notes: [] })],
    ["only a coded gate passes it", ports(false, "Done.", ["b"],
      { verdict: "approved", notes: ["gate"], coded: true })],
  ] as const;
  it.each(NOT_APPROVED)("holds for a person where %s", async (_n, p) => {
    const o = order();
    await expect(run(o, p)).rejects.toThrow(/held/);
    const t = o.talks![0] as unknown as MarketingTalk;
    expect(t.acted).toBeUndefined();
    expect(marketingTalkNeedsPerson(t)).toBe(true);
    expect(o.set.approval?.verdict).not.toBe("approved");
    const calls = p.count.all;
    await expect(run(o, p)).rejects.toThrow(/held/);
    expect(p.count.all).toBe(calls);
    // the answer to the alarm: the talk is taken up again
    o.talks![0] = marketingTalkRetry(t, AT) as never;
    expect(marketingTalkNeedsPerson(o.talks![0] as never)).toBe(false);
  });
  it("holds, and calls a silent maker three times in all", async () => {
    const o = order(), p = ports(false, " "), clock = passClock(AT);
    for (let n = 0; n < 10; n += 1) {
      await expect(run(o, p, clock.now())).rejects
        .toThrow(/held|not acted|not confirmed/);
      clock.next();
    }
    expect(p.count.acted).toBe(3);
    expect(o.set.approval?.verdict).not.toBe("approved");
  });
});
