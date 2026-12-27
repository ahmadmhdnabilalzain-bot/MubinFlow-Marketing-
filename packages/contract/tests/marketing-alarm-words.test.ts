// Every alarm says to the client what waits: no kind may go without, so
// no reader can print an absent sentence.
import { describe, expect, it } from "vitest";
import { MarketingAlarm, MarketingAlarmKind } from "../src";

const row = { client: "demo", subject: "s", raisedAt:
  "2026-12-01T09:00:00Z", answerBy: "2026-12-02T09:00:00Z", figures: "f",
owner: "account-manager" };

describe("an alarm's words for the client", () => {
  it.each(MarketingAlarmKind.options)("are on every %s row", (kind) => {
    expect(MarketingAlarm.safeParse({ ...row, kind }).success).toBe(false);
    expect(MarketingAlarm.safeParse({ ...row, kind,
      clientWords: "Something waits." }).success).toBe(true);
  });
});
