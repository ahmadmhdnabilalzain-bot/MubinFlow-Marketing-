// The manager who rules is shown the signed brief, the client's own words
// and the work, with the whole talk.
import { pointedSeats }
  from "../../../../tools/lib/points-testkit.mjs";
import { describe, expect, it } from "vitest";
import {
  marketingSeenText, marketingTalkForced, marketingTalkOpen,
  marketingTalkUp, type MarketingSeen, type MarketingTalk,
} from "../../src/marketing";

const AT = "2026-12-25T10:00:00.000Z";
const SEEN = { brief: "B".repeat(5000) + " brief end",
  client: "please keep it warm\nand no red", work: "v1: x\nv2: y" };
const talk = () => marketingTalkForced(marketingTalkOpen({ id: "t1",
  client: "demo-co", channel: "consult", opener: "account-manager",
  to: "copywriter", question: "Is this line true?" }, AT));

async function run(seen: () => MarketingSeen) {
  const got: MarketingTalk[] = [], shown: unknown[] = [];
  await marketingTalkUp(talk(), pointedSeats({ seen,
    rule: async (t: MarketingTalk, s?: unknown) => { got.push(t); shown.push(s);
      return { stands: true, words: "It stands." }; },
    have: async () => ({ confirmed: true, words: "I have it." }) }),
  () => AT, () => {});
  return { got, shown };
}

describe("what the ruling manager is shown", () => {
  it("is the brief, the client's words and the work, whole", async () => {
    const { shown, got } = await run(() => SEEN);
    expect(shown).toEqual([SEEN]);
    expect(marketingSeenText(SEEN)).toContain("brief end");
    expect(marketingSeenText(SEEN)).toContain("and no red");
    expect(marketingSeenText(SEEN)).toContain("v2: y");
    // shown to the ruler, never filed on the talk
    expect(JSON.stringify(got[0])).not.toContain("brief end");
  });
  it("refuses a blank part before any call", async () => {
    for (const k of ["brief", "client", "work"] as const) {
      await expect(run(() => ({ ...SEEN, [k]: " " }))).rejects
        .toThrow(new RegExp(k));
    }
  });
});
