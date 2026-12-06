import { describe, expect, it } from "vitest";
import { MarketingEmailCampaign } from "../src/marketing-art-email-campaign";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("email-campaign");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingEmailCampaign, withPath(good, p, v));

describe("email-campaign", () => {
  it("accepts the pack's example", () => {
    const r = MarketingEmailCampaign.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing objective", "body.campaign.objective", undefined],
    ["a send time that is words", "body.campaign.sendAt", "17 December"],
    ["an unknown channel", "body.campaign.channel", "post"],
    ["an exclusion count that is text", "body.audience.exclusions.0.count",
      "36"],
    ["a threshold that is text", "body.sendPlan.releaseGate.threshold",
      "250"],
    ["a missing sender address", "body.message.sender.address", undefined],
    ["a final count that does not add up", "body.audience.finalCount", 900],
    ["a holdout that is a number", "body.sendPlan.holdout", 10],
    ["a read date that is words", "body.measurement.readDate", "1 Jan"],
    ["a report to a non-agent", "body.measurement.reportTo", "Faisal"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it("rejects a signed-off sheet without its sign-off", () => {
    const bad = withPath(good, "envelope.signOff", undefined);
    expect(firstIssuePath(MarketingEmailCampaign, bad))
      .toBe("envelope.signOff");
  });
});
