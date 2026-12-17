import { describe, expect, it } from "vitest";
import { MarketingAction } from "../src/marketing-product-action";
import { MarketingTask } from "../src/marketing-product-agent";
import { MarketingSwitch } from "../src/marketing-product-switch";
import { MarketingOperatorSettings }
  from "../src/marketing-product-operator";
import { MarketingPayloadBody } from "../src/marketing-product-payload";
import { MarketingClientRequest } from "../src/marketing-product-request";
import {
  MarketingPlatformResult, marketingPlatformResultKey,
} from "../src/marketing-product-result";
import {
  MarketingStoredDocument, marketingDocumentIdentity,
  marketingDocumentStorageKey,
} from "../src/marketing-product-stored";
import { loadFixture, withPath } from "./marketing-fixture";
import { checkRecord, issuePath, product } from "./marketing-product-fixture";

const doc = (artifact: string, extra: object = {}) => {
  const f = loadFixture(artifact);
  return { client: "sample-cafe",
    envelope: { ...f.envelope, client: "sample-cafe" }, body: f.body,
    ...extra };
};
const ID = "0a0b0c0d-0000-4000-8000-00000000000a";

describe("stored document identity", () => {
  it("accepts a once document with no period and no key", () => {
    expect(issuePath(MarketingStoredDocument, product("stored-document")))
      .toBeNull();
  });
  it.each([
    ["a period on a once document", "period", "2026-12-01-31d", "period"],
    ["a key on a once document", "key", "slot-1", "key"],
    ["major on a document that is no strategy", "major", true, "major"],
  ])("refuses %s", (_l, path, value, at) => {
    expect(issuePath(MarketingStoredDocument,
      withPath(product("stored-document"), path, value))).toBe(at);
  });
  it("needs a period, and no key, for a monthly document", () => {
    const d = doc("content-calendar");
    expect(issuePath(MarketingStoredDocument, d)).toBe("period");
    expect(issuePath(MarketingStoredDocument,
      { ...d, period: "2026-12-01-31d" })).toBeNull();
    expect(issuePath(MarketingStoredDocument,
      { ...d, period: "2026-12-01-31d", key: "x" })).toBe("key");
    expect(issuePath(MarketingStoredDocument,
      { ...d, period: "2026-13" })).toBe("period");
  });
  it("needs the ISO week as the key of a weekly document", () => {
    const d = doc("engagement-log", { period: "2026-12-01-31d" });
    expect(issuePath(MarketingStoredDocument, d)).toBe("key");
    expect(issuePath(MarketingStoredDocument,
      { ...d, key: "2026-W50" })).toBeNull();
    expect(issuePath(MarketingStoredDocument,
      { ...d, key: "week-50" })).toBe("key");
    expect(issuePath(MarketingStoredDocument,
      { ...d, key: "x".repeat(81) })).toBe("key");
  });
  it("needs a key for a triggered document", () => {
    const d = doc("campaign-build", { period: "2026-12-01-31d" });
    expect(issuePath(MarketingStoredDocument, d)).toBe("key");
    expect(issuePath(MarketingStoredDocument, { ...d, key: ID }))
      .toBeNull();
    expect(issuePath(MarketingStoredDocument,
      { ...d, key: "has space" })).toBe("key");
  });
  it("allows major on a strategy only", () => {
    const d = doc("marketing-strategy");
    expect(issuePath(MarketingStoredDocument, { ...d, major: true }))
      .toBeNull();
  });
  it("keeps two pieces of one calendar apart by key", () => {
    const a = { ...doc("campaign-build"), period: "2026-12-01-31d", key: "a" };
    const b = { ...a, key: "b" };
    expect(marketingDocumentStorageKey(a))
      .not.toBe(marketingDocumentStorageKey(b));
    expect(marketingDocumentStorageKey(a))
      .toBe(`campaign-build/2026-12-01-31d/a/v${a.envelope.version}`);
    expect(marketingDocumentIdentity(a))
      .toEqual({ artifact: "campaign-build", period: "2026-12-01-31d",
        key: "a" });
    expect(marketingDocumentStorageKey(doc("onboarding-pack")))
      .toMatch(/^onboarding-pack\/-\/-\/v\d+$/);
  });
});

describe("task", () => {
  const blocked = (o: object = {}) => ({ ...product("task"),
    state: "blocked", blockedReason: "budget",
    blockedAt: "2026-12-06T10:00:00Z", ...o });
  checkRecord("task", MarketingTask, [
    ["no step", "step", undefined],
    ["a step with capitals", "step", "Draft"],
    ["no version", "version", undefined],
    ["a version of zero", "version", 0],
    ["a key with a space", "key", "a b"],
  ]);
  it("accepts a blocked task with its reason and time", () => {
    expect(issuePath(MarketingTask, blocked())).toBeNull();
    for (const r of ["no-progress", "budget", "run-bound",
      "facts-unreadable", "failed-run"]) {
      expect(issuePath(MarketingTask, blocked({ blockedReason: r })))
        .toBeNull();
    }
  });
  it.each([
    ["no reason", { blockedReason: undefined }, "blockedReason"],
    ["no time", { blockedAt: undefined }, "blockedAt"],
    ["a reason outside the list", { blockedReason: "bored" },
      "blockedReason"],
  ])("refuses a blocked task with %s", (_l, o, at) => {
    expect(issuePath(MarketingTask, blocked(o))).toBe(at);
  });
  it("refuses a reason on a task that is not blocked", () => {
    expect(issuePath(MarketingTask,
      { ...product("task"), blockedReason: "budget" }))
      .toBe("blockedReason");
  });
});

describe("action awaiting a person", () => {
  const act = (classId: string, by: object, extra: object = {}) => ({
    ...product("action"), classId, allowedBy: by, ...extra });
  const post = { type: "post", ref: ID, hash: "a".repeat(64) };
  const CLASS = "publish-post-made-after-calendar-release";
  it("is accepted with the person it waits for", () => {
    expect(issuePath(MarketingAction, act(CLASS,
      { by: "awaiting", person: "client" },
      { payload: post, platform: "instagram", carriesArabic: false })))
      .toBeNull();
  });
  it.each([
    ["a person of no kind", { by: "awaiting", person: "agent" },
      "allowedBy.person"],
    ["no person", { by: "awaiting" }, "allowedBy.person"],
    ["a release id with it", { by: "awaiting", person: "client",
      release: ID }, "allowedBy"],
  ])("refuses %s", (_l, by, at) => {
    expect(issuePath(MarketingAction, act(CLASS, by,
      { payload: post, platform: "instagram", carriesArabic: false })))
      .toBe(at);
  });
  it("refuses a class that never waits for a person", () => {
    expect(issuePath(MarketingAction, act("send-client-update",
      { by: "awaiting", person: "client" }))).toBe("allowedBy.by");
  });
  it("is not carried out while it waits", () => {
    expect(issuePath(MarketingAction, act(CLASS,
      { by: "awaiting", person: "client" },
      { payload: post, platform: "instagram", carriesArabic: false,
        state: "done", attempts: 1 }))).toBe("state");
  });
});

describe("client request", () => {
  checkRecord("client-request", MarketingClientRequest, [
    ["the operator as author", "by.role", "operator", "by"],
    ["no words", "wordsData", undefined],
    ["more than 2,000 characters", "wordsData", "x".repeat(2001)],
    ["words with a control character", "wordsData", "a\u0007b"],
    ["an id in capitals", "id", "0A0B0C0D-0000-4000-8000-00000000000A"],
    ["no time", "at", undefined],
    ["a field for the words without Data", "words", "x", ""],
  ]);
  it("accepts a client member", () => {
    expect(issuePath(MarketingClientRequest,
      withPath(product("client-request"), "by.role", "client-member")))
      .toBeNull();
  });
});

describe("switch changed by the operator", () => {
  const op = { userId: "u-op", name: "Op", role: "operator" };
  const sw = (o: object) => ({ ...product("switch"), ...o });
  it("may pause or resume, not change the review switch", () => {
    expect(issuePath(MarketingSwitch,
      sw({ changedBy: op, changed: "pause" }))).toBeNull();
    expect(issuePath(MarketingSwitch,
      sw({ changedBy: op, changed: "resume" }))).toBeNull();
    for (const changed of ["review", "plan", undefined]) {
      expect(issuePath(MarketingSwitch, sw({ changedBy: op, changed })))
        .toBe("changedBy.role");
    }
  });
  it("is never changed by a client member", () => {
    const member = { userId: "u-m", name: "M", role: "client-member" };
    for (const changed of ["pause", "review"]) {
      expect(issuePath(MarketingSwitch, sw({ changedBy: member, changed })))
        .toBe("changedBy.role");
    }
  });
  it("still lets the owner change anything", () => {
    for (const changed of ["pause", "review", "plan", undefined]) {
      expect(issuePath(MarketingSwitch, sw({ changed }))).toBeNull();
    }
  });
});

describe("operator settings batchMax", () => {
  const good = product("operator-settings");
  it("is required", () => {
    expect(issuePath(MarketingOperatorSettings,
      withPath(good, "batchMax", undefined))).toBe("batchMax");
  });
  it.each([0, 201, 1.5, "7"])("refuses %s", (v) => {
    expect(issuePath(MarketingOperatorSettings,
      withPath(good, "batchMax", v))).toBe("batchMax");
  });
  it.each([1, 50, 200])("accepts %s", (v) => {
    expect(issuePath(MarketingOperatorSettings,
      withPath(good, "batchMax", v))).toBeNull();
  });
});

describe("pause payload", () => {
  const p = (target: object) => ({ type: "pause", target });
  it("pauses a campaign or a schedule by id", () => {
    for (const kind of ["campaign", "schedule"]) {
      expect(issuePath(MarketingPayloadBody, p({ kind, id: ID })))
        .toBeNull();
    }
  });
  it.each([
    ["no target", { type: "pause" }, "target"],
    ["a target of another kind", p({ kind: "post", id: ID }), "target.kind"],
    ["an id in capitals", p({ kind: "campaign", id: ID.toUpperCase() }),
      "target.id"],
    ["a field beside the target", { ...p({ kind: "campaign", id: ID }),
      hash: "x" }, ""],
  ])("refuses %s", (_l, v, at) => {
    expect(issuePath(MarketingPayloadBody, v)).toBe(at);
  });
});

describe("platform result", () => {
  checkRecord("platform-result", MarketingPlatformResult, [
    ["spend among the measures", "measures.spend", 5, "measures"],
    ["a negative measure", "measures.clicks", -1],
    ["a measure that is not a number", "measures.reach", "9"],
    ["no measures at all", "measures", {}, "measures"],
    ["a name outside the list", "measures.likes", 3, "measures"],
    ["a thing of no kind", "thing.kind", "story", "thing.kind"],
    ["a post with no id", "thing.id", undefined],
    ["a day that is a time", "day", "2026-12-05T00:00:00Z"],
    ["no read time", "readAt", undefined],
    ["a platform outside the list", "platform", "myspace"],
  ]);
  it("takes the account, with no id, and a campaign", () => {
    const base = product("platform-result");
    expect(issuePath(MarketingPlatformResult,
      { ...base, thing: { kind: "account" } })).toBeNull();
    expect(issuePath(MarketingPlatformResult,
      { ...base, thing: { kind: "account", id: ID } })).toBe("thing");
    expect(issuePath(MarketingPlatformResult,
      { ...base, thing: { kind: "campaign", id: ID } })).toBeNull();
  });
  it("is keyed by platform, thing and day, so a later read replaces", () => {
    const a = product("platform-result") as any;
    const later: any = { ...a, readAt: "2026-12-07T06:00:00Z",
      measures: { clicks: 99 } };
    const other: any = withPath(a, "day", "2026-12-04");
    expect(marketingPlatformResultKey(later)).toBe(
      marketingPlatformResultKey(a));
    expect(marketingPlatformResultKey(other)).not.toBe(
      marketingPlatformResultKey(a));
    expect(marketingPlatformResultKey(a)).toMatch(
      /^instagram\/post\/[0-9a-f-]{36}\/2026-12-05$/);
  });
});
