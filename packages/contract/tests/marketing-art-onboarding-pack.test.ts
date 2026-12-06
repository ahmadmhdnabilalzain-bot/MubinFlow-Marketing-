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
      "body.partDAgreedResponseTimes.agencyToClient.0.urgency", "high"],
    ["a milestone date in words",
      "body.partEOnboardingTimeline.0.date", "next week"],
    ["a milestone fixed flag as text",
      "body.partEOnboardingTimeline.4.fixed", "fixed"],
    ["a missing first visible value",
      "body.partFFirst14Days.firstVisibleValue", undefined],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
});
