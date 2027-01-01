// An earlier yes is kept only on the same work: a ruling given again after
// new work was handed in is put to both sides.
import { describe, expect, it } from "vitest";
import { marketingTalkForced } from "../../src/marketing/talk-verdict";
import {
  marketingTalkOpen, marketingTalkSides,
} from "../../src/marketing/talks";

const AT = "2027-01-01T09:00:00.000Z";
const ASKER = "quality-reviewer" as const;
const MAKER = "generation-specialist" as const;

/** Ruled, the maker's yes, the asker's no, the same words ruled again;
 * `between` is what happened before that second ruling. */
function ruledTwice(between: string[]) {
  const t = marketingTalkForced(marketingTalkOpen({ id: "o1:film",
    client: "demo", channel: "consult", opener: ASKER, to: MAKER,
    question: "The light is cold." }, AT));
  const turn = (by: string, kind: string, text: string) =>
    ({ by, kind, text, at: AT }) as (typeof t.turns)[number];
  const ruling = turn(t.ruler!, "ruling", "Keep it warm.");
  t.turns.push(ruling, turn(MAKER, "confirm", "Kept."),
    turn(ASKER, "again", "How warm?"),
    ...between.map((x) => turn(MAKER, "event", x)), ruling);
  return marketingTalkSides(t).sort();
}

describe("a yes kept over a second ruling", () => {
  it("is not asked again on the same work", () => {
    expect(ruledTwice([])).toEqual([ASKER]);
  });
  it("is asked of both once new work came between", () => {
    for (const work of ["filed for the asker to read: the new film",
      "The work was made again."]) {
      expect(ruledTwice([work])).toEqual([MAKER, ASKER].sort());
    }
  });
});
