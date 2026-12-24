import { describe, expect, it } from "vitest";
import { MarketingPost } from "../src/marketing-product-post";
import {
  MarketingAction,
  MarketingBatch,
  MarketingQueueItem,
  MarketingRelease,
  MarketingStandingUsage,
} from "../src/marketing-product-action";
import { withPath } from "./marketing-fixture";
import { checkRecord, issuePath, product } from "./marketing-product-fixture";

const REC = "released-content-calendar-2026-12";
const REL = "00000000-0000-4000-8000-000000000013";
const ACT = "00000000-0000-4000-8000-000000000010";

describe("post", () => {
  checkRecord("post", MarketingPost, [
    ["a kind outside the twelve", "kind", "podcast"],
    ["no documents it comes from", "builtFrom", []],
    ["a public post with no platform id", "state", "public",
      "platformPostId"],
    ["a draft that holds a platform id", "platformPostId", "123"],
    ["a due time that is a date", "dueAt", "2026-12-08"],
    ["a privacy choice that is unknown", "platformFields.privacy", "all"],
    ["a field value that is a list", "platformFields.other",
      { tags: ["a"] }, "platformFields.other.tags"],
    ["a field named token", "platformFields.other", { token: "x" },
      "platformFields.other.token"],
    ["a field named apiKey", "platformFields.other", { apiKey: "x" },
      "platformFields.other.apiKey"],
    ["a field named password", "platformFields.other", { password: "x" },
      "platformFields.other.password"],
    ["a field named authorization", "platformFields.other",
      { authorization: "x" }, "platformFields.other.authorization"],
    ["a field named secret", "platformFields.other", { secret: "x" },
      "platformFields.other.secret"],
    ["a field with an unsafe name", "platformFields.other",
      { "a b": "x" }, "platformFields.other.a b"],
  ]);
  it("accepts scalar platform fields, up to 20", () => {
    const twenty = Object.fromEntries(
      Array.from({ length: 20 }, (_, i) => [`f${i}`, i]));
    const p = withPath(product("post"), "platformFields.other", twenty);
    expect(issuePath(MarketingPost, p)).toBe(null);
    const many = { ...twenty, f20: 1 };
    expect(issuePath(MarketingPost,
      withPath(product("post"), "platformFields.other", many)))
      .toBe("platformFields.other");
  });
  it("rejects a post with neither words nor media", () => {
    const p = withPath(withPath(product("post"), "words", undefined),
      "media", []);
    expect(issuePath(MarketingPost, p)).toBe("words");
  });
});
describe("action (rule 4)", () => {
  checkRecord("action", MarketingAction, [
    ["no idempotency key", "idempotencyKey", undefined],
    ["an idempotency key that is empty", "idempotencyKey", ""],
    ["allowed by standing with no record", "allowedBy", { by: "standing" },
      "allowedBy.record"],
    ["allowed by a person with no release", "allowedBy",
      { by: "person" }, "allowedBy.release"],
    ["allowed by a release that is not an id", "allowedBy",
      { by: "person", release: "yes" }, "allowedBy.release"],
    ["allowed by something else", "allowedBy", { by: "agent" },
      "allowedBy.by"],
    ["a class that does not exist", "classId", "wire-money"],
    ["an agent that is a person", "agent", "Mariam"],
    ["a payload hash of 63 characters", "payload.hash", "a".repeat(63)],
    ["attempts below zero", "attempts", -1],
  ]);
  const as = (over: Record<string, unknown>) =>
    ({ ...product("action"), ...over });
  it("accepts an action allowed by standing, with its record", () => {
    const a = as({ classId: "write-copy-inside-released-calendar",
      allowedBy: { by: "standing", record: REC } });
    expect(issuePath(MarketingAction, a)).toBe(null);
  });
  it("rejects standing for a class that names no standing release", () => {
    const a = as({ allowedBy: { by: "standing", record: REC } });
    expect(issuePath(MarketingAction, a)).toBe("allowedBy.by");
  });
  it("rejects alone for a class that is never alone", () => {
    const a = as({ classId: "move-client-date-or-scope" });
    expect(issuePath(MarketingAction, a)).toBe("allowedBy.by");
  });
  it("accepts protective for a protective class only", () => {
    const ok = as({ classId: "pause-own-sends",
      allowedBy: { by: "protective" } });
    expect(issuePath(MarketingAction, ok)).toBe(null);
    const bad = as({ allowedBy: { by: "protective" } });
    expect(issuePath(MarketingAction, bad)).toBe("allowedBy.by");
  });
  it("rejects a leased action with no lease end", () => {
    expect(issuePath(MarketingAction, as({ state: "leased" })))
      .toBe("leaseUntil");
    const ok = as({ state: "leased", leaseUntil: "2026-12-06T09:05:00Z" });
    expect(issuePath(MarketingAction, ok)).toBe(null);
  });
  it("rejects a done action with no attempt", () => {
    expect(issuePath(MarketingAction, as({ state: "done" })))
      .toBe("attempts");
    expect(issuePath(MarketingAction, as({ state: "done", attempts: 1 })))
      .toBe(null);
  });
  it("accepts an answer under 16 KB and rejects one over it", () => {
    const small = as({ answerData: { id: "p1" } });
    expect(issuePath(MarketingAction, small)).toBe(null);
    const big = as({ answerData: { text: "x".repeat(17000) } });
    expect(issuePath(MarketingAction, big)).toBe("answerData");
  });
  it("accepts an action allowed by a person, with the release", () => {
    const a = withPath(product("action"), "allowedBy",
      { by: "person", release: REL });
    expect(MarketingAction.safeParse(a).success).toBe(true);
  });
});
const UUID = "00000000-0000-4000-8000-000000000011";
const base = () => product("action");
const asClass = (classId: string, over: Record<string, unknown> = {}) =>
  ({ ...base(), classId, allowedBy: { by: "person", release: REL }, ...over });

describe("action target (platform, item, Arabic, amount)", () => {
  it("accepts a shown-to-client action with none of them", () => {
    expect(issuePath(MarketingAction, base())).toBe(null);
  });
  it.each(["publish-copy-or-creative", "run-creative-in-paid",
    "edit-business-profile"])(
    "rejects a %s action with no platform", (c) => {
      const a = asClass(c, { carriesArabic: false, amount: "10.00" });
      expect(issuePath(MarketingAction, a)).toBe("platform");
    });
  it.each(["publish-copy-or-creative", "run-creative-in-paid"])(
    "rejects a %s action that does not say about Arabic", (c) => {
      const a = asClass(c, { platform: "instagram", amount: "10.00" });
      expect(issuePath(MarketingAction, a)).toBe("carriesArabic");
    });
  it("rejects a paid action with no amount", () => {
    const a = asClass("run-creative-in-paid",
      { platform: "meta-ads", carriesArabic: true });
    expect(issuePath(MarketingAction, a)).toBe("amount");
  });
  it("accepts a paid action with platform, Arabic flag and amount", () => {
    const a = asClass("run-creative-in-paid", { platform: "meta-ads",
      carriesArabic: true, amount: "50.00",
      item: { type: "campaign", id: UUID } });
    expect(issuePath(MarketingAction, a)).toBe(null);
  });
  it("accepts a public action: platform and Arabic, no amount", () => {
    const a = asClass("publish-copy-or-creative", { platform: "instagram",
      carriesArabic: false, item: { type: "calendar-slot", id: "d3-s1" } });
    expect(issuePath(MarketingAction, a)).toBe(null);
  });
  it("accepts a live change with a platform alone", () => {
    expect(issuePath(MarketingAction,
      asClass("edit-business-profile", { platform: "tiktok" }))).toBe(null);
  });
  it("accepts a platform on a class that does not need one", () => {
    expect(issuePath(MarketingAction, { ...base(), platform: "x" }))
      .toBe(null);
  });
  it.each([
    ["a platform that does not exist", { platform: "myspace" }, "platform"],
    ["an amount that is a number", { amount: 10 }, "amount"],
    ["an Arabic flag that is a word", { carriesArabic: "yes" },
      "carriesArabic"],
    ["an item of another type", { item: { type: "post", id: UUID } },
      "item.type"],
    ["a campaign item that is not an id",
      { item: { type: "campaign", id: "c1" } }, "item.id"],
    ["a piece item that is not an id",
      { item: { type: "piece", id: "p1" } }, "item.id"],
    ["an item with no id", { item: { type: "piece" } }, "item.id"],
  ])("rejects %s", (_n, over, at) => {
    expect(issuePath(MarketingAction, { ...base(), ...over })).toBe(at);
  });
  it.each([
    { type: "calendar-slot", id: "d3-s1" },
    { type: "campaign", id: UUID },
    { type: "reply-class", id: "price-question" },
    { type: "piece", id: UUID },
  ])("accepts an item of type $type", (item) => {
    expect(issuePath(MarketingAction, { ...base(), item })).toBe(null);
  });
});
describe("queue item", () => {
  checkRecord("queue-item", MarketingQueueItem, [
    ["for no-one", "for", "no-one"],
    ["a flag that is not on the list", "flags.0.id", "bad-vibes"],
    ["a flag with no time", "flags.0.raisedAt", undefined],
    ["nothing prepared", "prepared.actions", []],
    ["a state that is unknown", "state", "lost"],
  ]);
});
describe("release (rule 4)", () => {
  checkRecord("release", MarketingRelease, [
    ["no role", "by.role", undefined],
    ["an agent id as the role", "by.role", "copywriter"],
    ["a client member releasing", "by.role", "client-member"],
    ["an operator named a client person", "by.role", "operator",
      "personKind"],
    ["a person kind of no-one", "personKind", "no-one"],
    ["no actions", "actions", []],
    ["an action with no hash", "actions.0.payloadHash", undefined],
    ["a screen that does not exist", "screen", "back-door"],
    ["an operator on a client's screen", "by.role", "operator",
      "personKind"],
    ["a withdrawal before the release", "withdrawnAt",
      "2026-12-05T09:00:00Z"],
    ["an action twice", "actions",
      [{ action: ACT, payloadHash: "a".repeat(64) },
        { action: ACT, payloadHash: "b".repeat(64) }],
      "actions.1.action"],
  ]);
  it("rejects an operator releasing on the switch screen", () => {
    const r = { ...product("release"), screen: "switch",
      by: { userId: "u-op-1", name: "Olu", role: "operator" },
      personKind: "operator" };
    expect(issuePath(MarketingRelease, r)).toBe("by.role");
  });
  it("accepts an operator release on a queue screen", () => {
    const r = { ...product("release"), screen: "queue",
      by: { userId: "u-op-1", name: "Olu", role: "operator" },
      personKind: "operator" };
    expect(issuePath(MarketingRelease, r)).toBe(null);
  });
  it("accepts a withdrawal after the release", () => {
    const r = withPath(product("release"), "withdrawnAt",
      "2026-12-06T10:00:00Z");
    expect(issuePath(MarketingRelease, r)).toBe(null);
  });
});
describe("batch", () => {
  checkRecord("batch", MarketingBatch, [
    ["no items", "items", []],
    ["an end before the start", "to", "2026-12-01"],
    ["a state that is unknown", "state", "lost"],
  ]);
});

describe("standing usage", () => {
  checkRecord("standing-usage", MarketingStandingUsage, [
    ["an amount that is a number", "amountSpent", 120],
    ["a negative amount", "amountSpent", "-1.00"],
    ["a count below zero", "actionsPerDay.0.count", -1],
    ["a day that is words", "actionsPerDay.0.day", "Monday"],
    ["a record id that is not a slug", "record", "Not A Slug"],
  ]);
});

describe("sends that are not ours", () => {
  it.each(["send-creator-brief", "send-creative-to-people"])(
    "refuses the class %s: we book and contact nobody", (c) => {
      expect(issuePath(MarketingAction, asClass(c, { platform: "tiktok" })))
        .toBe("classId");
    });
});
