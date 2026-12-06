import { describe, expect, it } from "vitest";
import { MarketingEngagementLog } from "../src/marketing-art-engagement-log";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("engagement-log");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingEngagementLog, withPath(good, p, v));

describe("engagement-log", () => {
  it("accepts the pack's example", () => {
    const r = MarketingEngagementLog.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing handler", "body.itemsHandled.0.handler", undefined],
    ["a received time without the year", "body.itemsHandled.0.received",
      "04-14 19:20"],
    ["a handler that is not listed", "body.itemsHandled.1.handler",
      "robot"],
    ["a first response that is text",
      "body.actionsAndResponses.0.firstResponse", "21"],
    ["a missing total", "body.weeklySummary.total", undefined],
    ["a first response in hours",
      "body.actionsAndResponses.0.firstResponse.unit", "hours"],
    ["a summary handler not listed",
      "body.weeklySummary.perHandler.2.handler",
      "client-contact"],
    ["an ignored item with no reason", "body.actionsAndResponses.0.action",
      ["ignored"]],
    ["an escalation of an item not escalated",
      "body.actionsAndResponses.1.action", ["replied"]],
    ["an action on an unknown item", "body.actionsAndResponses.0.logId",
      "eng_dal_202704_999"],
  ])("rejects %s, at its path", (_n, p, value) => {
    const want: Record<string, string> = {
      "body.actionsAndResponses.0.action":
        "body.actionsAndResponses.0.ignoredReason",
      "body.actionsAndResponses.1.action": "body.escalations.1.logId",
    };
    expect(path(p, value)).toBe(want[p] ?? p);
  });
});
