import { describe, expect, it } from "vitest";
import {
  MarketingCustomerMaterial,
  MarketingMediaJob,
} from "../src/marketing-product-media";
import { MarketingOutputProfile }
  from "../src/marketing-product-media-profile";
import {
  MarketingAnalysis,
  MarketingArabicCheck,
  MarketingViewerReport,
} from "../src/marketing-product-analysis";
import { MarketingAgentRun, MarketingTask }
  from "../src/marketing-product-agent";
import { withPath } from "./marketing-fixture";
import { checkRecord, issuePath, product } from "./marketing-product-fixture";

const REL = "00000000-0000-4000-8000-000000000013";

describe("output profile", () => {
  checkRecord("output-profile", MarketingOutputProfile, [
    ["a width of zero", "width", 0],
    ["a frame rate that is words", "frameRate", "thirty"],
    ["a negative bit rate", "bitRateKbps", -1],
    ["no format", "format", undefined],
    ["an extra field", "codecs", "h264", ""],
  ]);
});
describe("media job (rules 2 and 3)", () => {
  checkRecord("media-job", MarketingMediaJob, [
    ["an attempt of zero", "attempt", 0],
    ["a third attempt with no operator release", "attempt", 3],
    ["a fifth attempt with no operator release", "attempt", 5],
    ["a width above the right size", "asked.width", 1081,
      "asked.width"],
    ["a height above the right size", "asked.height", 2000,
      "asked.height"],
    ["a frame rate above the right size", "asked.frameRate", 60,
      "asked.frameRate"],
    ["a length above the right size", "asked.lengthSeconds", 9,
      "asked.lengthSeconds"],
    ["sound where the right size has none", "asked.sound",
      { channels: 2, sampleRateHz: 48000 }, "asked.sound"],
    ["a step that is not a paid call", "step", "browse"],
    ["a cost that is a float", "estimate", 0.5],
    ["a job that succeeded with no result", "state", "succeeded",
      "result"],
    ["an accepted job with no asset", "state", "accepted", "result"],
    ["a queued job that names an asset", "asset", REL, "asset"],
    ["a web address as the request sheet", "requestSheet",
      "https://x.example/r.md"],
    ["no piece", "piece", undefined],
  ]);
  it("accepts a third attempt with an operator release", () => {
    const j = withPath(withPath(product("media-job"), "attempt", 3),
      "operatorRelease", REL);
    expect(MarketingMediaJob.safeParse(j).success).toBe(true);
  });
  it("accepts an accepted job with its asset, and a rejected one without",
    () => {
      const base = { ...product("media-job"), result: "r/1.mp4" };
      const acc = { ...base, state: "accepted", asset: REL };
      expect(MarketingMediaJob.safeParse(acc).success).toBe(true);
      const rej = { ...base, state: "rejected" };
      expect(MarketingMediaJob.safeParse(rej).success).toBe(true);
      const bad = { ...rej, asset: REL };
      expect(issuePath(MarketingMediaJob, bad)).toBe("asset");
    });
  it("accepts a profile equal to the right size", () => {
    const j = product("media-job");
    j.asked = { ...j.rightSize };
    expect(MarketingMediaJob.safeParse(j).success).toBe(true);
  });
});
describe("customer material (rule 8)", () => {
  checkRecord("customer-material", MarketingCustomerMaterial, [
    ["usable with no permission", "permission", undefined, "usable"],
    ["a permission with no uses", "permission.uses", []],
    ["a permission with no date", "permission.at", undefined],
    ["a permission by an unknown way", "permission.how", "wink"],
    ["a kind that is generated", "kind", "generated"],
  ]);
  it("accepts material with no permission that is not usable", () => {
    const m = withPath(withPath(product("customer-material"),
      "permission", undefined), "usable", false);
    expect(MarketingCustomerMaterial.safeParse(m).success).toBe(true);
  });
});
describe("viewer report", () => {
  checkRecord("viewer-report", MarketingViewerReport, [
    ["a confidence above one", "answers.0.confidence", 1.1],
    ["a confidence below zero", "answers.0.confidence", -0.1],
    ["no range", "answers.0.range", undefined],
    ["a range that ends before it starts", "answers.0.range.endMs", -1],
    ["a question outside the list", "answers.0.question", "vibes"],
    ["no cost", "cost", undefined],
    ["a field for the answer without Data", "answers.0.answer", "x",
      "answers.0"],
  ]);
});
describe("analysis", () => {
  checkRecord("analysis", MarketingAnalysis, [
    ["a part with no mark", "parts.scopes", {}, "parts.scopes.status"],
    ["a part marked neither present nor missing", "parts.scopes.status",
      "unknown"],
    ["a missing part with no reason", "parts.scopes.why", undefined],
    ["no luminance part", "parts.luminance", undefined],
    ["no viewer report part", "parts.viewerReport", undefined],
    ["a loudness that is words", "parts.loudness.clips.0.integratedLufs",
      "loud"],
    ["a transcript line with no speaker", "parts.transcript.lines.0.speaker",
      undefined],
    ["a fifteenth part", "parts.extra", {}, "parts"],
    ["a viewer confidence above one",
      "parts.viewerReport.report.answers.0.confidence", 2],
  ]);
  it("holds fourteen parts", () => {
    expect(Object.keys(product("analysis").parts)).toHaveLength(14);
  });
});
describe("arabic check", () => {
  checkRecord("arabic-check", MarketingArabicCheck, [
    ["a result of maybe", "result", "maybe"],
    ["a subject that is not words or speech", "subject", "pictures"],
    ["a check that is not on the list", "check", "vibes"],
    ["no evidence", "evidenceData", undefined],
  ]);
});
describe("task", () => {
  checkRecord("task", MarketingTask, [
    ["an agent that does not exist", "agent", "wizard"],
    ["an artifact that does not exist", "artifact", "spell-book"],
    ["no instruction", "todo", undefined],
    ["a state that is unknown", "state", "lost"],
    ["a period that is a date", "period", "2026-12-06"],
  ]);
});
describe("agent run", () => {
  checkRecord("run-of-agent", MarketingAgentRun, [
    ["a cost that is a float", "actualCost", 0.25],
    ["a negative token count", "usage.inputTokens", -1],
    ["a finished run with no end", "endedAt", undefined],
    ["no model", "model", undefined],
    ["an agent that does not exist", "agent", "wizard"],
  ]);
  it("accepts a run still going with no end", () => {
    const r = withPath(withPath(product("run-of-agent"), "state", "running"),
      "endedAt", undefined);
    expect(issuePath(MarketingAgentRun, r)).toBe(null);
  });
});
