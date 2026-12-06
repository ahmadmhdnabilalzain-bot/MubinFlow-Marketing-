import { describe, expect, it } from "vitest";
import {
  MarketingAccountState,
  MarketingCapability,
  MarketingConnection,
} from "../src/marketing-product-connection";
import { MarketingAudienceSpec, MarketingCampaignSpec }
  from "../src/marketing-product-campaign";
import { checkRecord, issuePath, product } from "./marketing-product-fixture";

describe("connection by the client's own key (rule 6)", () => {
  checkRecord("connection", MarketingConnection, [
    ["a last four of three characters", "ownKey.lastFour", "a1b",
      "ownKey.lastFour"],
    ["a last four of five characters", "ownKey.lastFour", "a1b2c",
      "ownKey.lastFour"],
    ["a field that could hold the key", "ownKey.key", "sk-live-1",
      "ownKey"],
    ["a token beside the key", "token", "abc", ""],
    ["no key record", "ownKey", undefined],
    ["a test result that is not known", "ownKey.lastTest", "ok"],
    ["a linked connection with no secret ref", "secretRef", undefined],
    ["a linked connection with no account", "account", undefined],
    ["a state that is not known", "state", "gone"],
  ]);
});
describe("connection by the operator's application", () => {
  checkRecord("connection-operator-app", MarketingConnection, [
    ["a key record where none belongs", "ownKey",
      { lastFour: "abcd", savedAt: "2026-12-06T09:00:00Z",
        lastTest: "passed" }, ""],
    ["a way in that is unknown", "wayIn", "password", "wayIn"],
    ["a linked state with no secret ref", "state", "linked", "secretRef"],
    ["a secret ref that is too short", "secretRef", "x"],
  ]);
});
describe("capability (rule 5)", () => {
  checkRecord("capability", MarketingCapability, [
    ["offered with no page and date", "source", undefined, "offered"],
    ["a page that is not a web address", "source.page", "see docs"],
    ["a date that is words", "source.date", "June"],
    ["an operation that does not exist", "operation", "hack"],
    ["no confirmation setting", "holderConfirmsEachPost", undefined],
    ["a quota of zero", "quota.amount", 0],
  ]);
  it("accepts a capability that is not offered and has no page", () => {
    const c = { ...product("capability"), offered: false };
    delete (c as any).source;
    expect(MarketingCapability.safeParse(c).success).toBe(true);
  });
  it("rejects a capability naming no operation and no kind", () => {
    const c = { ...product("capability") };
    delete (c as any).operation;
    delete (c as any).contentKind;
    expect(issuePath(MarketingCapability, c)).toBe("operation");
  });
});
describe("account state", () => {
  checkRecord("account-state", MarketingAccountState, [
    ["no payment method flag", "paymentMethodPresent", undefined],
    ["a restricted flag that is a word", "restricted", "yes"],
    ["no time of the check", "checkedAt", undefined],
  ]);
});
describe("audience spec", () => {
  checkRecord("audience-spec", MarketingAudienceSpec, [
    ["no location", "targeting.locations", []],
    ["a youngest age above the oldest", "targeting.ageMin", 50,
      "targeting.ageMin"],
    ["a source that is unknown", "source", "scraped"],
    ["settings that are not JSON", "settings.f", () => 1],
  ]);
});
describe("campaign spec (rule 7)", () => {
  checkRecord("campaign-spec", MarketingCampaignSpec, [
    ["no total", "common.total", undefined],
    ["a status at creation of active", "statusAtCreation", "active"],
    ["no status at creation", "statusAtCreation", undefined],
    ["a budget above the total", "common.budget.amount", "500.00",
      "common.budget.amount"],
    ["an end before the start", "common.schedule.end",
      "2026-12-01T00:00:00Z", "common.schedule.end"],
    ["no audience", "common.audiences", []],
    ["a platform that is not known", "platform.platform", "myspace"],
    ["settings that are a list", "platform.settings", [1]],
  ]);
});
