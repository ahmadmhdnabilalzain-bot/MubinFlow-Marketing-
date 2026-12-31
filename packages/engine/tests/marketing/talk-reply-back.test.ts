// One asking a pass, the first round too: a reply that cannot be taken is
// not asked for again in the same run. It goes back, with its why, at that
// seat's next due call. And a ruled talk has each party reckoned alone.
import { marketingPointsNow } from "@payroll/contract/holding";
import { describe, expect, it } from "vitest";
import { pointed, pointedSeats }
  from "../../../../tools/lib/points-testkit.mjs";
import {
  marketingTalkForced, marketingTalkOpen,
  marketingTalkParties, marketingTalkUp, type MarketingTalk,
  type MarketingTalkSeats,
} from "../../src/marketing";
import { marketingTalkNote } from "../../src/marketing/talk-asked";

const at = (min: number) =>
  new Date(Date.parse("2026-12-07T09:00:00Z") + min * 60_000).toISOString();
const open = () => marketingTalkForced(marketingTalkOpen({ id: "t1",
  client: "demo", channel: "consult", opener: "copywriter",
  to: "graphic-designer", question: "The light is cold." }, at(0)));

async function run(t: MarketingTalk, seats: MarketingTalkSeats,
  min: number) {
  let kept = t;
  await marketingTalkUp(t, seats, () => at(min), (u) => { kept = u; })
    .catch(() => undefined);
  return kept;
}

/** A ruler that first answers `first`, then rules; what each call read. */
function ruler(first: { words: string }) {
  const read: string[] = [];
  const seats = { rule: async () => {
    read.push(marketingPointsNow(""));
    return read.length === 1 ? pointed("ruling", first)
      : pointed("ruling", { stands: true, words: "Keep it warm." });
  }, have: async () => pointed("receipt",
    { confirmed: true, words: "Kept." }) } as unknown as MarketingTalkSeats;
  return { seats, read };
}

describe("a reply that cannot be taken", () => {
  it.each([
    ["does not say whether the work stands", "Warm it, I think.",
      "did not say whether the work stands"],
    ["only repeats the question", "The light is cold.",
      "It did not answer the matter."],
  ])("that %s is asked for once, and goes back at the next due call",
    async (_, words, why) => {
      const x = ruler({ words });
      const first = await run(open(), x.seats, 0);
      expect(x.read).toHaveLength(1);
      const early = await run(first, x.seats, 9);
      expect(x.read).toHaveLength(1);
      await run(early, x.seats, 10);
      expect(x.read).toHaveLength(2);
      expect(x.read[1]).toContain(why);
      expect(x.read[1]).toContain(words);
    });
});

describe("a ruled talk with one side silent", () => {
  it("still calls the others", async () => {
    const calls: string[] = [];
    const seats = pointedSeats({
      rule: async () => ({ stands: true, words: "Keep it warm." }),
      have: async (who: string) => {
        calls.push(who);
        return { confirmed: true, words: "Kept." };
      } }) as unknown as MarketingTalkSeats;
    // as the tools file a side's silence: a refusal and a silence
    const held = marketingTalkNote({ ...open(), state: "answered",
      turns: [...open().turns, { by: "managing-director", kind: "ruling",
        text: "Keep it warm.", at: at(0) }] } as MarketingTalk,
    "graphic-designer", "graphic-designer gave no words.", at(0),
    { refusal: true, silent: true });
    expect(marketingTalkParties(held).map((p) => p.who))
      .toContain("copywriter");
    await run(held, seats, 0);
    expect(calls).toContain("copywriter");
  });
});
