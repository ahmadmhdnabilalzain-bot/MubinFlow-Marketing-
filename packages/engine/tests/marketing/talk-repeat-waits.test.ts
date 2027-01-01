// A repeat is no new matter: the very words a side has said of a ruling
// before, however marked, do not call the manager again in that pass.
import { describe, expect, it } from "vitest";
import {
  marketingTalkForced, marketingTalkOpen, marketingTalkUp,
} from "../../src/marketing";
import { pointedSeats }
  from "../../../../tools/lib/points-testkit.mjs";

const AT = "2026-12-01T00:00:00.000Z";
const QUESTION = "The light is cold.";

/** One pass, the maker saying `noes` in turn and the asker yes. */
async function ruled(noes: readonly string[]) {
  const left = [...noes];
  let rulings = 0;
  const seats = pointedSeats({
    rule: async () => ({ words: `Ruling ${rulings += 1}.`,
      stands: true }),
    have: async (who: string) => who === "copywriter"
      ? { confirmed: true, words: "Yes, I will." }
      : { confirmed: false, words: left.shift()! } }) as never;
  await marketingTalkUp(marketingTalkForced(marketingTalkOpen({
    id: "talk-1", client: "demo", channel: "consult",
    opener: "copywriter", to: "graphic-designer", question: QUESTION },
  AT)), seats, () => AT, () => undefined).catch(() => undefined);
  return rulings;
}

describe("a repeat waits its gap", () => {
  it("new words are ruled on at once", async () => {
    expect(await ruled(["Too dark.", "Too flat.", "Why?", "No."]))
      .toBe(3);
  });
  it.each([["Too dark."], ["too dark"], ["Too dark!"]])(
    "said again as %s, the manager is not called again", async (again) => {
      expect(await ruled(["Too dark.", again, "Why?"])).toBe(2);
    });
});
