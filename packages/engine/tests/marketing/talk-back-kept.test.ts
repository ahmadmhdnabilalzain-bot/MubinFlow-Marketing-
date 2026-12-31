// A held talk asked again from its shelf stores each call before the ask:
// a seat that throws leaves it on file as failed, and its gap is kept.
import { describe, expect, it } from "vitest";
import { pointedSeats }
  from "../../../../tools/lib/points-testkit.mjs";
import {
  marketingTalkForced, marketingTalkJudged, marketingTalkMute,
  marketingTalkOpen, marketingTalkUp, marketingTalkWake,
  type MarketingTalk, type MarketingTalkSeats,
} from "../../src/marketing";

const at = (min: number) =>
  new Date(Date.parse("2026-12-07T09:00:00Z") + min * 60_000).toISOString();

describe("the shelf's come-back", () => {
  it("keeps a call that throws, and the next one waits its gap", async () => {
    let filed = JSON.stringify(marketingTalkMute(marketingTalkForced(
      marketingTalkOpen({ id: "f1", client: "demo", channel: "consult",
        opener: "copywriter", to: "graphic-designer",
        question: "The light is cold." }, at(0))),
    "creative-director", at(0)));
    const shelf = {
      get: async (id: string) => id === "f1"
        ? JSON.parse(filed) as MarketingTalk : undefined,
      put: async (t: MarketingTalk) => { filed = JSON.stringify(t); },
      claim: () => true,
    };
    let asked = 0;
    const seats = pointedSeats({
      rule: async () => { asked += 1; throw new Error("the seat broke"); },
      have: async () => ({ confirmed: true, words: "Kept." }),
      back: async (t: MarketingTalk, now: string,
        keep: (x: MarketingTalk) => Promise<void>) => {
        const { talk, who } = marketingTalkWake(t, now);
        return who === undefined ? t
          : marketingTalkUp(talk, seats, () => now, keep);
      },
    }) as unknown as MarketingTalkSeats;
    const judge = (min: number) => marketingTalkJudged(shelf, { id: "f1",
      client: "demo", channel: "consult", opener: "copywriter",
      answerer: "graphic-designer", at: at(min), open: "Still cold.",
      words: "Still cold." }, seats).catch(() => undefined);
    const last = () => (JSON.parse(filed) as MarketingTalk).calls?.at(-1);
    await judge(10);
    expect(asked).toBe(1);
    expect(last()).toMatchObject({ by: "creative-director", end: "failed" });
    await judge(11);
    expect(asked).toBe(1);
    await judge(20);
    expect(asked).toBe(2);
  });
});
