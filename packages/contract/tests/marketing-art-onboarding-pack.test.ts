import { describe, expect, it } from "vitest";
import {
  MarketingOnboardingPack,
} from "../src/marketing-art-onboarding-pack";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("onboarding-pack");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingOnboardingPack, withPath(good, p, v));
const A = "body.partAWelcomeMessage";

describe("onboarding-pack", () => {
  it("accepts the pack's example", () => {
    const r = MarketingOnboardingPack.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a kickoff time in words", `${A}.kickoff.time`, "eleven"],
    ["a kickoff date that is not a date", `${A}.kickoff.date`, "Wednesday"],
    ["an agenda with no items", "body.partBKickoffAgenda.items", []],
    ["a dashboard owner who is not an agent",
      "body.partCProjectSetup.dashboardRequests.0.owner", "Omar"],
    ["an urgency outside the list",
      "body.partDAgreedResponseTimes.responses.0.urgency", "high"],
    ["a channel outside the list",
      "body.partDAgreedResponseTimes.responses.0.channel", "sms"],
    ["a milestone date in words",
      "body.partEOnboardingTimeline.0.date", "next week"],
    ["a milestone fixed flag as text",
      "body.partEOnboardingTimeline.4.fixed", "fixed"],
    ["a first-14-days owner that is not an owner",
      "body.partFFirst14Days.0.owner", 42],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
});
