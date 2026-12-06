import { describe, expect, it } from "vitest";
import {
  MarketingAccountState,
  MarketingCapability,
  MarketingConnection,
} from "../src/marketing-product-connection";
import {
  MarketingAudienceSpec,
  MarketingCampaignSpec,
  MarketingPlatformCampaign,
}
  from "../src/marketing-product-campaign";
import { checkRecord, issuePath, product } from "./marketing-product-fixture";

describe("connection by the client's own key (rule 6)", () => {
  checkRecord("connection", MarketingConnection, [
    ["a last four of three characters", "ownKey.lastFour", "a1b",
      "ownKey.lastFour"],
    ["a last four of five characters", "ownKey.lastFour", "a1b2c",
      "ownKey.lastFour"],
    ["a last four with a symbol", "ownKey.lastFour", "a1b!"],
    ["a secret ref shaped like a live key", "secretRef",
      ["sk", "live", "x".repeat(24)].join("_")],
    ["a secret ref shaped like a code host token", "secretRef",
      ["gh" + "p", "y".repeat(36)].join("_")],
    ["a secret ref with no prefix", "secretRef", "conn-0001-abcd"],
    ["a revoked connection that holds a secret ref", "state", "revoked",
      "secretRef"],
    ["a field that could hold the key", "ownKey.key", "sk-live-1",
      "ownKey"],
    ["a token beside the key", "token", "abc", ""],
    ["no key record", "ownKey", undefined],
    ["a test result that is not known", "ownKey.lastTest", "ok"],
    ["a linked connection with no secret ref", "secretRef", undefined],
    ["a linked connection with no account label", "accountLabelData",
      undefined],
    ["an account field without Data", "account", "x", ""],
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
  it("accepts a capability with a placement key", () => {
    const c = { ...product("capability"), placement: "reel" };
    expect(MarketingCapability.safeParse(c).success).toBe(true);
  });
  it("rejects a placement that is empty", () => {
    const c = { ...product("capability"), placement: "" };
    expect(issuePath(MarketingCapability, c)).toBe("placement");
  });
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
    ["a customer list with no file", "source", "customer-list",
      "listFile"],
    ["a file where the source is not a list", "listFile",
      "lists/customers.csv", "listFile"],
    ["a customer list held as an address", "source", "customer-list",
      "listFile"],
  ]);
});
describe("audience from a customer list", () => {
  const list = () => ({ ...product("audience-spec"),
    source: "customer-list", listFile: "lists/customers.csv" });
  it("accepts a file reference", () => {
    expect(issuePath(MarketingAudienceSpec, list())).toBe(null);
  });
  it("rejects entries held in the record", () => {
    const a = { ...list(), entries: ["a@example.test"] };
    expect(issuePath(MarketingAudienceSpec, a)).toBe("");
  });
  it("rejects a file reference that is an address", () => {
    const a = { ...list(), listFile: "https://x.example/l.csv" };
    expect(issuePath(MarketingAudienceSpec, a)).toBe("listFile");
  });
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
    ["a platform that is not for adverts", "platform.platform",
      "instagram"],
    ["a budget in the settings", "platform.settings.budget", 5,
      "platform.settings"],
    ["a daily budget in the settings", "platform.settings.dailyBudget", 5,
      "platform.settings"],
    ["a total in the settings", "platform.settings.total", 5,
      "platform.settings"],
    ["a status in the settings", "platform.settings.status", "ACTIVE",
      "platform.settings"],
    ["a schedule in the settings", "platform.settings.schedule", {},
      "platform.settings"],
  ]);
});
describe("platform campaign (as created)", () => {
  checkRecord("platform-campaign", MarketingPlatformCampaign, [
    ["no platform campaign id", "platformCampaignIdData", undefined],
    ["an id field without Data", "platformCampaignId", "1", ""],
    ["no specification", "spec", undefined],
    ["a specification that is not an id", "spec", "spec-1"],
    ["no total", "total", undefined],
    ["a total that is a number", "total", 400],
    ["no totalEnforced", "totalEnforced", undefined],
    ["a totalEnforced that is a word", "totalEnforced", "yes"],
    ["a state that is unknown", "state", "live"],
    ["a platform that is not for adverts", "platform", "instagram"],
  ]);
  it("accepts a campaign whose total the platform does not enforce", () => {
    const c = { ...product("platform-campaign"), totalEnforced: false };
    expect(issuePath(MarketingPlatformCampaign, c)).toBe(null);
  });
  it.each(["paused", "active", "ended", "removed"])(
    "accepts the state %s", (state) => {
      const c = { ...product("platform-campaign"), state };
      expect(issuePath(MarketingPlatformCampaign, c)).toBe(null);
    });
});
