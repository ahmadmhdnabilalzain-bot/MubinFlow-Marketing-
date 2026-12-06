import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { MARKETING_AGENTS, MarketingAgentId } from "../src/marketing-org";
import {
  MarketingClassification,
  MarketingStoredPayload,
} from "../src/marketing-product-kept";
import { marketingPayloadHash } from "../src/marketing-product-hash";
import { MARKETING_ARABIC_REVIEWER } from "../src/marketing-product-review";
import { withPath } from "./marketing-fixture";
import { checkRecord, issuePath, product } from "./marketing-product-fixture";

describe("classification", () => {
  checkRecord("classification", MarketingClassification, [
    ["a status that is not ok or failed", "status", "maybe"],
    ["no event", "event", undefined],
    ["an event that is not an id", "event", "comment-1"],
    ["an event id in upper case", "event",
      "0000000A-0000-4000-8000-000000000061"],
    ["no reply class", "replyClass", undefined],
    ["a reply class with a space", "replyClass", "opening hours"],
    ["a reply class with a capital", "replyClass", "Opening"],
    ["a text key that is the words", "textKey", "What time do you open?"],
    ["a text key in upper case", "textKey",
      "0000000A-0000-4000-8000-000000000091"],
    ["no time", "at", undefined],
    ["a words field", "words", "hello", ""],
  ]);
  it.each(["ok", "failed"])("accepts the status %s", (status) => {
    const c = withPath(product("classification"), "status", status);
    expect(issuePath(MarketingClassification, c)).toBe(null);
  });
});

describe("stored payload", () => {
  const body = () => product("payload-reply");
  const ref = (over: object = {}) => ({ ...product("stored-payload").ref,
    ...over });
  checkRecord("stored-payload", MarketingStoredPayload, [
    ["a hash that is not the body's", "ref.hash", "a".repeat(64),
      "ref.hash"],
    ["a reference of another type", "ref.type", "moderate", "ref.type"],
    ["a reference that is not an id", "ref.ref", "ref-1"],
    ["a body of another shape", "body.words", undefined],
    ["a body with a changed word", "body.words", "We open at 9.",
      "ref.hash"],
    ["no body", "body", undefined],
    ["no reference", "ref", undefined],
    ["no client", "client", undefined],
  ]);
  it("holds the hash of the body it names", () => {
    expect(product("stored-payload").ref.hash)
      .toBe(marketingPayloadHash("reply", body()));
  });
  it("accepts a body of each of the five types with its own hash", () => {
    for (const name of ["payload-remove-post", "payload-moderate",
      "payload-update-campaign", "payload-raise-total", "payload-reply"]) {
      const b = product(name);
      const s = { client: "sample-cafe", body: b, ref: ref({ type: b.type,
        hash: marketingPayloadHash(b.type, b) }) };
      expect(issuePath(MarketingStoredPayload, s), name).toBe(null);
    }
  });
  it("refuses a type with no body shape", () => {
    expect(issuePath(MarketingStoredPayload,
      withPath(product("stored-payload"), "ref.type", "charge")))
      .toBe("ref.type");
  });
});

describe("the Arabic reviewer", () => {
  it("is an agent id of the roster", () => {
    expect(MarketingAgentId.safeParse(MARKETING_ARABIC_REVIEWER).success)
      .toBe(true);
  });
  it("is the one agent titled for Arabic, under the creative director", () => {
    const found = MARKETING_AGENTS.filter((a) => /arabic/i.test(a.title));
    expect(found).toHaveLength(1);
    expect(found[0]?.id).toBe(MARKETING_ARABIC_REVIEWER);
    expect(found[0]?.reportsTo).toBe("creative-director");
  });
  it("has a pack of its own in the skills folder", () => {
    const skills = join(dirname(fileURLToPath(import.meta.url)),
      "..", "..", "..", "skills", MARKETING_ARABIC_REVIEWER);
    expect(existsSync(join(skills, "SKILL.md"))).toBe(true);
  });
  it("is not the copywriter or the creative director", () => {
    expect(MARKETING_ARABIC_REVIEWER).not.toBe("copywriter");
    expect(MARKETING_ARABIC_REVIEWER).not.toBe("creative-director");
  });
});
