import { describe, expect, it } from "vitest";
import { MarketingPost } from "../src/marketing-product-post";
import {
  MarketingAction,
  MarketingBatch,
  MarketingQueueItem,
  MarketingRelease,
} from "../src/marketing-product-action";
import { withPath } from "./marketing-fixture";
import { checkRecord, issuePath, product } from "./marketing-product-fixture";

const REC = "released-content-calendar-2026-12";
const REL = "00000000-0000-4000-8000-000000000013";

describe("post", () => {
  checkRecord("post", MarketingPost, [
    ["a kind outside the twelve", "kind", "podcast"],
    ["no documents it comes from", "builtFrom", []],
    ["a public post with no platform id", "state", "public",
      "platformPostId"],
    ["a draft that holds a platform id", "platformPostId", "123"],
    ["a due time that is a date", "dueAt", "2026-12-08"],
    ["a privacy choice that is unknown", "platformFields.privacy", "all"],
  ]);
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
  it("accepts an action allowed by standing, with its record", () => {
    const a = withPath(product("action"), "allowedBy",
      { by: "standing", record: REC });
    expect(MarketingAction.safeParse(a).success).toBe(true);
  });
  it("accepts an action allowed by a person, with the release", () => {
    const a = withPath(product("action"), "allowedBy",
      { by: "person", release: REL });
    expect(MarketingAction.safeParse(a).success).toBe(true);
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
  ]);
});
describe("batch", () => {
  checkRecord("batch", MarketingBatch, [
    ["no items", "items", []],
    ["an end before the start", "to", "2026-12-01"],
    ["a state that is unknown", "state", "lost"],
  ]);
});
