import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  MarketingClientId,
  MarketingFileRef,
  MarketingOperatorRelease,
  MarketingRate,
  MarketingSecretRef,
  MarketingSignedMoney,
  marketingSameMoney,
} from "../src/marketing-product-ids";
import { MarketingOperatorSettings } from "../src/marketing-product-operator";
import {
  MARKETING_SCHEDULER_OPERATIONS, MarketingOperation, marketingWayInCarries,
} from "../src/marketing-product-connection";
import { withPath } from "./marketing-fixture";
import { checkRecord, issuePath, product } from "./marketing-product-fixture";

const ok = (s: { safeParse(v: unknown): { success: boolean } }, v: unknown) =>
  s.safeParse(v).success;

// Built in pieces so no scanner reads a test shape as a real secret.
const LIVE_KEY = ["sk", "live", "x".repeat(24)].join("_");
const CODE_HOST_TOKEN = ["gh" + "p", "y".repeat(36)].join("_");
const CHAT_TOKEN = ["xox" + "b", "123456789012", "z".repeat(12)].join("-");

describe("secret ref", () => {
  it.each(["secret:conn:0001", "secret:operator-key:A1b2_C3-d4"])(
    "accepts %s", (v) => expect(ok(MarketingSecretRef, v)).toBe(true));
  it.each([
    LIVE_KEY, CODE_HOST_TOKEN, CHAT_TOKEN,
    "secret:conn:ab", "secret::0001", "SECRET:conn:0001",
    "secret:conn:with space", "token:conn:0001",
  ])("rejects %s", (v) => expect(ok(MarketingSecretRef, v)).toBe(false));
});
describe("file ref", () => {
  it.each(["files/a/logo.png", "assets/x_y-z/1.mp4", "a.pdf"])(
    "accepts %s", (v) => expect(ok(MarketingFileRef, v)).toBe(true));
  it.each([
    "https://cdn.example/x.mp4?X-Amz-Signature=abc",
    "https://cdn.example/x.mp4", "s3://bucket/key", "/etc/passwd",
    "files/../secret.txt", "files/a.mp4?sig=1", "files/a.mp4#frag",
    "C:/x/y.png", "files/UPPER.png", "files/a b.png", "files/a:b.png",
    "", "data:image/png;base64,AAAA",
  ])("rejects %s", (v) => expect(ok(MarketingFileRef, v)).toBe(false));
});
describe("client id", () => {
  it.each(["sample-cafe", "a1", "x-1-y"])("accepts %s", (v) =>
    expect(ok(MarketingClientId, v)).toBe(true));
  it.each(["Sample Cafe", "a", "-a", "sample_cafe", "SAMPLE", "",
    "a".repeat(64)])("rejects %s", (v) =>
    expect(ok(MarketingClientId, v)).toBe(false));
});
describe("exchange rate", () => {
  const good = { aedPerUsd: "3.6725", date: "2026-12-06", source: "Bank" };
  it("accepts AED per one US dollar", () => {
    expect(ok(MarketingRate, good)).toBe(true);
  });
  it("rejects a field named only rate", () => {
    expect(issuePath(MarketingRate, { rate: "3.6725", date: good.date,
      source: "Bank" })).toBe("aedPerUsd");
  });
  it("rejects a float rate and a zero rate", () => {
    expect(issuePath(MarketingRate, { ...good, aedPerUsd: 3.67 }))
      .toBe("aedPerUsd");
    expect(issuePath(MarketingRate, { ...good, aedPerUsd: "0" }))
      .toBe("aedPerUsd");
  });
});
describe("operator release", () => {
  const rel = { release: "00000000-0000-4000-8000-000000000013",
    signedBy: { userId: "u1", name: "Olu", role: "operator" },
    piece: "00000000-0000-4000-8000-000000000003", step: "shot-1",
    at: "2026-12-06T09:00:00Z" };
  it("accepts an object signed by an operator", () => {
    expect(ok(MarketingOperatorRelease, rel)).toBe(true);
  });
  it("accepts a release that does not say when it was made", () => {
    const { at: _at, ...bare } = rel;
    expect(ok(MarketingOperatorRelease, bare)).toBe(true);
  });
  it("accepts a withdrawal on or after the time it was made", () => {
    for (const t of ["2026-12-06T09:00:00Z", "2026-12-07T09:00:00Z"]) {
      expect(ok(MarketingOperatorRelease, { ...rel, withdrawnAt: t }))
        .toBe(true);
    }
  });
  it.each([
    ["a bare id", rel.release, ""],
    ["a client owner as signer",
      withPath(rel, "signedBy.role", "client-owner"), "signedBy.role"],
    ["no piece", withPath(rel, "piece", undefined), "piece"],
    ["no step", withPath(rel, "step", undefined), "step"],
    ["a withdrawal with no time it was made",
      withPath(withPath(rel, "at", undefined), "withdrawnAt",
        "2026-12-07T09:00:00Z"), "at"],
    ["a withdrawal before it was made",
      withPath(rel, "withdrawnAt", "2026-12-05T09:00:00Z"), "withdrawnAt"],
  ])("rejects %s", (_n, v, at) => {
    expect(issuePath(MarketingOperatorRelease, v)).toBe(at);
  });
});
describe("same money", () => {
  it("compares by cents", () => {
    expect(marketingSameMoney("10.00", "10.00")).toBe(true);
    expect(marketingSameMoney("10.00", "10.01")).toBe(false);
  });
});
describe("operator settings", () => {
  const full = product("operator-settings");
  checkRecord("operator-settings", MarketingOperatorSettings, [
    ["no retry schedule", "retryMinutes", undefined],
    ["an empty retry schedule", "retryMinutes", []],
    ["seven retries", "retryMinutes", [1, 2, 3, 4, 5, 6, 7]],
    ["a retry of zero minutes", "retryMinutes", [0], "retryMinutes.0"],
    ["a retry that is a float", "retryMinutes", [1.5], "retryMinutes.0"],
    ["no classifier sureness", "minClassifierSureness", undefined],
    ["a sureness of low", "minClassifierSureness", "low"],
    ["no viewer confidence", "minViewerConfidence", undefined],
    ["a viewer confidence above one", "minViewerConfidence", 1.1],
    ["a viewer confidence below zero", "minViewerConfidence", -0.1],
    ["no transcript thresholds", "transcriptThresholds", undefined],
    ["a fail above one", "transcriptThresholds.fail", 1.5],
    ["no fail threshold", "transcriptThresholds.fail", undefined],
    ["a fail threshold below zero", "transcriptThresholds.fail", -0.1],
    ["a fail threshold that is words", "transcriptThresholds.fail", "half"],
    ["a pass threshold that is no longer read",
      "transcriptThresholds.pass", 0.1, "transcriptThresholds"],
    ["a maxDiffer that is no longer read",
      "transcriptThresholds.maxDiffer", 3, "transcriptThresholds"],
    ["no operator client", "operatorClient", undefined],
    ["an operator client that is not a slug", "operatorClient", "Operator"],
    ["a multiplier, which sets no price (4ml)", "multiplier", 5, ""],
    ["attempts of zero", "attemptsPerStep", 0],
    ["days kept that are words", "masterKeptDays", "thirty"],
    ["a batch window of zero", "batchWindowDays", 0],
    ["no tax setting", "tax", undefined],
    ["a registered tax with no number", "tax",
      { status: "registered", rate: "5" }, "tax.number"],
    ["a registered tax with no rate", "tax",
      { status: "registered", number: "T1" }, "tax.rate"],
    ["a registered tax rate above 100", "tax",
      { status: "registered", number: "T1", rate: "101" }, "tax.rate"],
  ]);
  it.each([0, 0.25, 1])("accepts a fail threshold of %f", (n) => {
    const s = withPath(full, "transcriptThresholds.fail", n);
    expect(issuePath(MarketingOperatorSettings, s)).toBe(null);
  });
  it("defaults to two attempts and holds no multiplier (4ml)", () => {
    const { attemptsPerStep: _a, pieceCeilingFactor: _p,
      masterKeptDays: _k, batchWindowDays: _b, ...rest } = full;
    const r = MarketingOperatorSettings.parse(rest);
    expect(r).toMatchObject({ attemptsPerStep: 2,
      pieceCeilingFactor: 2, masterKeptDays: 30, batchWindowDays: 7 });
    expect(r).not.toHaveProperty("multiplier");
  });
  it("accepts a registered tax with a number and a rate of 0 to 100", () => {
    for (const rate of ["0", "5", "100"]) {
      const s = withPath(full, "tax", { status: "registered",
        number: "TRN1", rate });
      expect(issuePath(MarketingOperatorSettings, s)).toBe(null);
    }
  });
});
describe("signed money", () => {
  it.each(["0.00", "13.84", "-5.16", "-1.00", "999999999.99"])(
    "accepts %s", (v) => expect(ok(MarketingSignedMoney, v)).toBe(true));
  it.each(["-0.00", "+1.00", "1", "-1", "1.5", "--1.00", "1.000", "",
    "-", "1,000.00", "abc"])(
    "rejects %s", (v) => expect(ok(MarketingSignedMoney, v)).toBe(false));
  it("rejects a number", () => {
    expect(ok(MarketingSignedMoney, -5.16)).toBe(false);
  });
});

describe("a scheduling platform never carries spend (4l)", () => {
  const SPEND = ["boost", "createCampaign", "updateCampaign", "activate",
    "setAccountLimit", "createAudience", "readSpend", "readInvoices"];
  it.each(SPEND)("refuses %s through a scheduling platform", (op) => {
    expect(marketingWayInCarries("scheduling-platform",
      op as MarketingOperation)).toBe(false);
  });
  it.each(SPEND)("allows %s through the platform's own interface", (op) => {
    for (const w of ["operator-app", "client-key"] as const) {
      expect(marketingWayInCarries(w, op as MarketingOperation)).toBe(true);
    }
  });
  it("lets a scheduling platform publish and read", () => {
    expect(marketingWayInCarries("scheduling-platform", "publish"))
      .toBe(true);
    expect(MARKETING_SCHEDULER_OPERATIONS.every((o) =>
      MarketingOperation.safeParse(o).success)).toBe(true);
  });
});
