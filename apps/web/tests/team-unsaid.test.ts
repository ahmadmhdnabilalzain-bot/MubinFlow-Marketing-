// Words that say nothing are refused at the one door every answer takes,
// whatever the reply declared: the row stays open and unanswered.
import { describe, expect, it } from "vitest";
import {
  MarketingAlarm, MarketingAlarmReply,
} from "@payroll/contract";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { CLIENT, m2aRig } from
  "../../../packages/marketing/tests/marketing/services/m2a-kit";

const AT = "2026-12-06T09:00:00.000Z";
const REPLIES = MarketingAlarmReply.options.map((o) => {
  const d = o.shape.do.value;
  return d === "send-draft" ? { do: d, print: "p1" }
    : d === "done" ? { do: d, dailyAed: 0 } : { do: d };
});
const JUNK = ["...", "?", "false", '{"error":"x"}', "  "];

async function row() {
  const store = (await m2aRig()).ports.store;
  await store.create(CLIENT, "alarm", MarketingAlarm.parse({
    client: CLIENT, kind: "talk-held", subject: "run abc", raisedAt: AT,
    answerBy: AT, figures: "held", clientWords: "held",
    owner: "account-manager" }));
  return store;
}

describe("every declared reply refuses words that say nothing", () => {
  it.each(REPLIES.flatMap((r) => JUNK.map((w) => [r.do, r, w] as const)))(
    "%s with %j", async (_d, reply, words) => {
      const store = await row();
      const said = await marketingAnswerAlarm(store, CLIENT, "talk-held",
        "run abc", AT, "account-manager",
        { kind: "action", words, reply: reply as never });
      expect(said.ok).toBe(false);
      expect(said.ok === false && said.why).toContain("says nothing");
      const got = await store.get(CLIENT, "alarm", "talk-held/run abc");
      expect(got.ok && [got.record.answer, got.record.closedAt])
        .toEqual([undefined, undefined]);
    });
});
