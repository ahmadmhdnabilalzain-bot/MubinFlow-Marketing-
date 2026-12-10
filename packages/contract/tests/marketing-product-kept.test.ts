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
import {
  MARKETING_ARABIC_REVIEWER,
  MarketingArabicConfirmation,
  MarketingArabicReview,
  MarketingPieceTexts,
} from "../src/marketing-product-review";
import { MarketingMediaAsset } from "../src/marketing-product-asset";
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
  it("is the one agent titled Arabic editor, under the creative director",
    () => {
    const found = MARKETING_AGENTS.filter((a) =>
      /arabic.*editor/i.test(a.title));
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

describe("asset hash", () => {
  const asset = () => product("media-asset");
  it("accepts a signed-off asset with the hash of its file", () => {
    expect(issuePath(MarketingMediaAsset, asset())).toBe(null);
  });
  it("refuses a signed-off asset with no hash", () => {
    expect(issuePath(MarketingMediaAsset, withPath(asset(), "hash",
      undefined))).toBe("hash");
  });
  it.each([
    ["a hash of 63 characters", "a".repeat(63)],
    ["a hash in upper case", "A".repeat(64)],
    ["a hash that is a number", 1234],
    ["an empty hash", ""],
  ])("refuses %s", (_n, hash) => {
    expect(issuePath(MarketingMediaAsset, withPath(asset(), "hash", hash)))
      .toBe("hash");
  });
  it("accepts an asset not yet signed off, with or without a hash", () => {
    const a = withPath(withPath(asset(), "signOff", undefined), "state",
      "approved");
    const noSend = withPath(a, "destinations.0.platformPostId", undefined);
    expect(issuePath(MarketingMediaAsset, noSend)).toBe(null);
    expect(issuePath(MarketingMediaAsset,
      withPath(noSend, "hash", undefined))).toBe(null);
  });
});

describe("piece texts", () => {
  checkRecord("piece-texts", MarketingPieceTexts, [
    ["a version of zero", "version", 0],
    ["a version with a decimal", "version", 1.5],
    ["no version", "version", undefined],
    ["no piece", "piece", undefined],
    ["a piece in upper case", "piece",
      "0000000A-0000-4000-8000-000000000003"],
    ["a caption field without Data", "caption", "x", ""],
    ["a speech script field without Data", "speechScript", "x", ""],
    ["an on-screen field without Data", "onScreen", ["x"], ""],
    ["an on-screen line that is empty", "onScreenData.0", ""],
    ["on-screen lines that are not a list", "onScreenData", "x"],
    ["no time", "at", undefined],
  ]);
  const only = (over: object) => ({ client: "sample-cafe",
    piece: product("piece-texts").piece, version: 1, captionData: undefined,
    speechScriptData: undefined, onScreenData: [],
    at: "2026-12-06T09:00:00Z", ...over });
  it("refuses a record with none of the three parts", () => {
    expect(issuePath(MarketingPieceTexts, only({}))).toBe("captionData");
  });
  it.each([
    ["a caption", { captionData: "كلمة" }],
    ["a speech script", { speechScriptData: "كلمة" }],
    ["on-screen lines", { onScreenData: ["كلمة"] }],
  ])("accepts %s alone", (_n, over) => {
    expect(issuePath(MarketingPieceTexts, only(over))).toBe(null);
  });
});

describe("arabic confirmation", () => {
  checkRecord("arabic-confirmation", MarketingArabicConfirmation, [
    ["a confirmation by the operator", "by.role", "operator"],
    ["a confirmation by an agent id", "by.role", "copywriter"],
    ["a hash of 63 characters", "fileHash", "a".repeat(63)],
    ["a hash in upper case", "fileHash", "A".repeat(64)],
    ["no file hash", "fileHash", undefined],
    ["no piece", "piece", undefined],
    ["no time", "at", undefined],
    ["no signer", "by", undefined],
  ]);
  it.each(["client-owner", "client-member"])("accepts %s", (role) => {
    expect(issuePath(MarketingArabicConfirmation,
      withPath(product("arabic-confirmation"), "by.role", role)))
      .toBe(null);
  });
});

describe("arabic review: texts version", () => {
  it("refuses a review of a piece with no texts version", () => {
    expect(issuePath(MarketingArabicReview, withPath(
      product("arabic-review"), "textsVersion", undefined)))
      .toBe("textsVersion");
  });
  it.each([0, -1, 1.5, "1"])("refuses a texts version of %j", (v) => {
    expect(issuePath(MarketingArabicReview, withPath(
      product("arabic-review"), "textsVersion", v))).toBe("textsVersion");
  });
  it("accepts a review of a piece with its texts version", () => {
    expect(issuePath(MarketingArabicReview, product("arabic-review")))
      .toBe(null);
  });
  it("accepts a review of a document with no texts version", () => {
    const d = { ...product("arabic-review"), textsVersion: undefined,
      subject: { document: { artifact: "client-brief", version: 2 } } };
    expect(issuePath(MarketingArabicReview, d)).toBe(null);
  });
  it("has an id of its own, in lower case", () => {
    expect(issuePath(MarketingArabicReview, withPath(
      product("arabic-review"), "id",
      "0000000A-0000-4000-8000-000000000081"))).toBe("id");
  });
});
