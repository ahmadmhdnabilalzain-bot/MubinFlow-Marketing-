// A talk of the search order is answered and closed only by a seat's
// own words: an empty one is asked for again, and nothing the code
// wrote stands in for it.
import { describe, expect, it } from "vitest";
import { holdOldReturn, seniorApproval } from "../src/search-talk";
import { pointedSeats }
  from "../../../tools/lib/points-testkit.mjs";

const SET = { items: [{ id: "a" }], arabicShown: false };
const RULES = { seat: "senior-seat" };
const order = (more = {}) => ({ id: "o1", client: "c1", done: [],
  set: structuredClone(SET), ...more }) as never as {
  talks?: { state: string; answer?: string;
    turns?: { kind: string; text: string }[] }[] };

/** Returns the set, then approves with `notes` in turn. */
function ports(notes: string[][], coded = false) {
  let asked = 0;
  const approve = async (_s: unknown, seat: string) => {
    asked += 1;
    return asked === 1
      ? { seat, verdict: "returned", at: "", notes: ["mend the title"] }
      : { seat, verdict: "approved", at: "", notes: notes.shift() ?? [],
        ...(coded ? { coded: true } : {}) };
  };
  return { approve, answer: async () => ({ words: "Mended.", drop: [] }),
    asked: () => asked };
}
const run = (o: object, p: object, at = "2026-12-25T00:00:00Z") =>
  seniorApproval(o as never, p as never, at, RULES as never);
/** The pass at which a seat that said nothing is due again. */
const NEXT = "2026-12-25T00:10:00Z";
const confirmed = (o: ReturnType<typeof order>) =>
  o.talks![0]!.turns!.filter((t) => t.kind === "confirm");

describe("the search talk holds only a seat's own words", () => {
  it("asks again for a pass with no words", async () => {
    const o = order(), p = ports([[], ["Title is right now."]]);
    await expect(run(o, p)).rejects.toThrow(/no words of its own/);
    await run(o, p, NEXT);
    expect(p.asked()).toBe(3);
    expect(confirmed(o).map((t) => t.text))
      .toEqual(["Title is right now."]);
  });
  it("stays unconfirmed when none come", async () => {
    const o = order(), p = ports([[], [" "]]);
    await expect(run(o, p)).rejects.toThrow(/no words of its own/);
    expect(o.talks![0]!.state).toBe("answered");
    expect(confirmed(o)).toEqual([]);
  });
  it("is not closed by a coded gate", async () => {
    const o = order(), p = ports([["coded gate"], ["coded gate"]], true);
    await expect(run(o, p)).rejects.toThrow(/no words of its own/);
    expect(o.talks![0]!.state).toBe("answered");
  });
  it("asks the maker again for an empty answer", async () => {
    const o = order(), p = ports([["Right."]]);
    let n = 0;
    const q = { ...p, answer: async () => ({
      words: (n += 1) === 1 ? "" : "Mended.", drop: [] }) };
    await expect(run(o, q)).rejects.toThrow();
    await run(o, q, NEXT);
    expect(n).toBe(2);
    expect(o.talks![0]!.answer).toBe("Mended.");
  });
  it("writes no answer for an old return", () => {
    const o = order({ returns: 1 });
    holdOldReturn(o as never, RULES as never, "2026-12-25T00:00:00Z");
    expect(o.talks![0]).toMatchObject({ state: "open" });
    expect(o.talks![0]!.answer).toBeUndefined();
    // a fact of the code, not a sentence in the senior seat's name
    expect(o.talks![0]!.turns!.map((t) => t.kind)).toEqual(["event"]);
  });
  it("has the maker act on a ruling that does not stand", async () => {
    const o = order({ set: { items: [{ id: "a" }, { id: "p" }],
      arabicShown: false } });
    const asked: string[] = [];
    let n = 0;
    const p = pointedSeats({
      approve: async (_s: unknown, seat: string) => ({ seat,
      at: "", ...(asked.at(-1) === "Name the price."
        ? { verdict: "approved", notes: ["The price is out."] }
        : { verdict: "returned", notes: [`mend ${(n += 1)}`] }) }),
    answer: async (_s: unknown, open: string) => {
      asked.push(open);
      return { words: `Did: ${open}`,
        drop: open === "Name the price." ? ["p"] : [] };
    },
    rule: async () => ({ words: "Name the price.", drop: [],
      stands: false }),
    seen: async (_o: unknown, work: string) =>
      ({ brief: "b", client: "c", work }),
    have: async () => ({ confirmed: true, words: "I have it." }) });
    await run(o, p);
    expect(asked.at(-1)).toBe("Name the price.");
    expect(o.talks![0]!.turns!.at(-1)).toMatchObject({ kind: "answer",
      text: "Did: Name the price." });
  });
});
