import { describe, expect, it } from "vitest";
import {
  MarketingCustomerMaterial,
  MarketingMediaJob,
  marketingJobCharged,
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
const PIECE = "00000000-0000-4000-8000-000000000003";
const OPREL = {
  release: REL,
  signedBy: { userId: "u-op-1", name: "Olu", role: "operator" },
  piece: PIECE,
  step: "shot-1-gen",
  at: "2026-12-06T09:00:00Z",
};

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
    ["a third attempt with no release or decision", "attempt", 3, "via"],
    ["a fifth attempt with no release or decision", "attempt", 5, "via"],
    ["a step not declared with no release or decision", "beyondRules",
      ["undeclared-step"], "via"],
    ["a via with neither a release nor a decision", "via", {}, "via"],
    ["a via decision that is not an id", "via", { decision: "yes" },
      "via.decision"],
    ["a reason beyond the rules that is unknown", "beyondRules",
      ["boredom"], "beyondRules.0"],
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
    ["a bare id as the operator release", "via",
      { release: REL }, "via.release"],
    ["a step that is not a paid call", "step", "browse"],
    ["no frame rate where the right size states one", "asked.frameRate",
      undefined, "asked.frameRate"],
    ["no length where the right size states one", "asked.lengthSeconds",
      undefined, "asked.lengthSeconds"],
    ["no width where the right size states one", "asked.width",
      undefined, "asked.width"],
    ["a format that is not in the list", "asked.format", "avi"],
    ["a format the right size does not allow", "asked.format", "mov",
      "asked.format"],
    ["a cost that is a float", "estimate", 0.5],
    ["a job that succeeded with no result", "state", "succeeded",
      "result"],
    ["a state that is unknown", "state", "paid"],
    ["a charged job with no cost", "state", "failed-charged", "actualCost"],
    ["an accepted job with no asset", "state", "accepted", "result"],
    ["a queued job that names an asset", "asset", REL, "asset"],
    ["a web address as the request sheet", "requestSheet",
      "https://x.example/r.md"],
    ["no piece", "piece", undefined],
  ]);
  const bitRate = (j: Record<string, any>) => {
    j.rightSize.bitRateKbps = 8000;
    j.asked.bitRateKbps = 8000;
    j.rightSize.sound = { channels: 2, sampleRateHz: 48000 };
    j.asked.sound = { channels: 2, sampleRateHz: 48000 };
    return j;
  };
  it.each([
    ["a bit rate above the right size", "asked.bitRateKbps", 9000],
    ["no bit rate where the right size states one", "asked.bitRateKbps",
      undefined],
    ["more sound channels than the right size", "asked.sound.channels", 6],
    ["a higher sample rate than the right size",
      "asked.sound.sampleRateHz", 96000],
    ["no sound where the right size has some", "asked.sound", undefined],
  ])("rejects %s", (_n, path, value) => {
    const j = withPath(bitRate(product("media-job")), path, value);
    expect(issuePath(MarketingMediaJob, j))
      .toBe(path);
  });
  it("accepts a bit rate and sound equal to the right size", () => {
    expect(issuePath(MarketingMediaJob, bitRate(product("media-job"))))
      .toBe(null);
  });
  it("accepts a format the right size lists as allowed", () => {
    const j = product("media-job");
    j.rightSize.allowedFormats = ["mp4", "mov"];
    j.asked.format = "mov";
    expect(issuePath(MarketingMediaJob, j)).toBe(null);
  });
  const third = (via: unknown) => withPath(withPath(
    product("media-job"), "attempt", 3), "via", via);
  it("accepts a third attempt with an operator release", () => {
    expect(issuePath(MarketingMediaJob, third({ release: OPREL })))
      .toBe(null);
  });
  it("accepts a third attempt with an attempt decision by id", () => {
    expect(issuePath(MarketingMediaJob, third({ decision: REL })))
      .toBe(null);
  });
  it("accepts a release and a decision together", () => {
    expect(issuePath(MarketingMediaJob,
      third({ release: OPREL, decision: REL }))).toBe(null);
  });
  it("accepts a cost past the ceiling as a flag, with no via (4ys)", () => {
    const j = { ...product("media-job"), beyondRules: ["past-ceiling"] };
    expect(issuePath(MarketingMediaJob, j)).toBe(null);
  });
  it("accepts an undeclared step or a cost past the ceiling with via", () => {
    for (const why of ["undeclared-step", "past-ceiling"]) {
      const j = { ...product("media-job"), beyondRules: [why],
        via: { decision: REL } };
      expect(issuePath(MarketingMediaJob, j)).toBe(null);
    }
  });
  it.each([
    ["a release signed by the client owner",
      "via.release.signedBy.role", "client-owner"],
    ["a release for another piece", "via.release.piece", REL],
    ["a release for another step", "via.release.step", "edit-1"],
  ])("rejects %s", (_n, path, value) => {
    const j = third({ release: OPREL });
    expect(issuePath(MarketingMediaJob, withPath(j, path, value)))
      .toBe(path);
  });
  it("rejects a charged job with no actual cost", () => {
    const j = { ...product("media-job"), state: "succeeded",
      result: "r/1.mp4" };
    expect(issuePath(MarketingMediaJob, j)).toBe("actualCost");
    const acc = { ...j, state: "accepted", asset: REL };
    expect(issuePath(MarketingMediaJob, acc)).toBe("actualCost");
    expect(issuePath(MarketingMediaJob, { ...j, actualCost: 800000 }))
      .toBe(null);
  });
  it("tells a charged outcome from one that was not charged", () => {
    for (const s of ["succeeded", "accepted", "rejected", "failed-charged"]) {
      expect(marketingJobCharged(s)).toBe(true);
    }
    for (const s of ["queued", "running", "failed", "refused", "cancelled"]) {
      expect(marketingJobCharged(s)).toBe(false);
    }
  });
  it.each(["failed", "refused", "cancelled"])(
    "accepts a %s job that cost nothing", (state) => {
      const j = { ...product("media-job"), state };
      expect(issuePath(MarketingMediaJob, j)).toBe(null);
      expect(issuePath(MarketingMediaJob, { ...j, actualCost: 0 }))
        .toBe(null);
    });
  it.each(["failed", "refused", "cancelled"])(
    "rejects a %s job that has a cost", (state) => {
      const j = { ...product("media-job"), state, actualCost: 5 };
      expect(issuePath(MarketingMediaJob, j)).toBe("actualCost");
    });
  it("accepts a failed-charged job with its cost, and not without", () => {
    const j = { ...product("media-job"), state: "failed-charged" };
    expect(issuePath(MarketingMediaJob, j)).toBe("actualCost");
    expect(issuePath(MarketingMediaJob, { ...j, actualCost: 300000 }))
      .toBe(null);
  });
  it("accepts an accepted job with its asset, and a rejected one", () => {
    const base = { ...product("media-job"), result: "r/1.mp4",
      actualCost: 800000 };
    const acc = { ...base, state: "accepted", asset: REL };
    expect(issuePath(MarketingMediaJob, acc)).toBe(null);
    const rej = { ...base, state: "rejected" };
    expect(issuePath(MarketingMediaJob, rej)).toBe(null);
    expect(issuePath(MarketingMediaJob, { ...rej, asset: REL }))
      .toBe("asset");
    const noCost = { ...rej, actualCost: undefined };
    expect(issuePath(MarketingMediaJob, noCost)).toBe("actualCost");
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
    ["a purpose on a testimonial", "purpose", "licence"],
  ]);
  describe("a client document", () => {
    const doc = (o: object) => ({ ...withPath(withPath(product(
      "customer-material"), "permission", undefined), "usable", false),
      kind: "client-document", purpose: "price-list", ...o });
    it("is accepted, not usable, with a purpose", () => {
      expect(MarketingCustomerMaterial.safeParse(doc({})).success)
        .toBe(true);
    });
    it.each([["no purpose", { purpose: undefined }, "purpose"],
      ["an unknown purpose", { purpose: "selfie" }, "purpose"],
      ["usable", { usable: true }, "usable"],
      ["given by a customer", { givenBy: "customer" }, "givenBy"],
    ])("refuses %s", (_l, o, at) => {
      expect(issuePath(MarketingCustomerMaterial, doc(o))).toBe(at);
    });
    it("accepts every purpose of the list", () => {
      for (const purpose of ["profile", "price-list", "brand-book",
        "licence", "catalogue"]) {
        expect(MarketingCustomerMaterial.safeParse(doc({ purpose }))
          .success).toBe(true);
      }
    });
  });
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
    ["a partial report", "answers", [], "answers"],
  ]);
  it("rejects a report that answers seven of the eleven", () => {
    const r = product("viewer-report");
    r.answers = r.answers.slice(0, 7);
    expect(issuePath(MarketingViewerReport, r)).toBe("answers");
  });
  it("rejects a question answered twice", () => {
    const r = product("viewer-report");
    r.answers[7] = { ...r.answers[0] };
    expect(issuePath(MarketingViewerReport, r)).toBe("answers");
  });
  it("accepts not-applicable answers", () => {
    const r = product("viewer-report");
    expect(r.answers[7].result).toBe("not-applicable");
    expect(issuePath(MarketingViewerReport, r)).toBe(null);
  });
  it("accepts a not-answered answer with its reason, and no more", () => {
    const r = product("viewer-report");
    r.answers[2] = { question: "lips-and-sound", result: "not-answered",
      reasonData: "This viewer cannot hear." };
    expect(issuePath(MarketingViewerReport, r)).toBe(null);
    r.answers[2].reasonData = undefined;
    expect(issuePath(MarketingViewerReport, r)).toBe("answers.2.reasonData");
    r.answers[2] = { question: "lips-and-sound", result: "not-answered",
      reasonData: "x", confidence: 0.9 };
    expect(issuePath(MarketingViewerReport, r)).not.toBe(null);
  });
  it("rejects a not-applicable answer with no reason", () => {
    const r = withPath(product("viewer-report"), "answers.7.reasonData",
      undefined);
    expect(issuePath(MarketingViewerReport, r)).toBe("answers.7.reasonData");
  });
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
  it("rejects a viewer report for another file", () => {
    const a = withPath(product("analysis"),
      "parts.viewerReport.report.file", "files/other.mp4");
    expect(issuePath(MarketingAnalysis, a))
      .toBe("parts.viewerReport.report.file");
  });
  it("accepts the optional technical, pixel and sound fields", () => {
    const a = product("analysis");
    Object.assign(a.parts.technical, { bitRateKbps: 8000,
      frameRateMode: "constant", fastStart: true, channelLayout: "stereo" });
    Object.assign(a.parts.clippingAndSilence, { clicksFoundMs: [120] });
    a.parts.scopes = { status: "present", shots: [],
      luminanceHistogram: [0.1, 0.9], shadowNoise: 0.02 };
    Object.assign(a.parts.stemLevels, { spectrumRef: "stems/s.json",
      monoSumLufs: { voice: -17, music: -27 } });
    expect(issuePath(MarketingAnalysis, a)).toBe(null);
  });
  it.each([
    ["a frame rate mode that is unknown", "parts.technical.frameRateMode",
      "mixed"],
    ["a shadow noise above one", "parts.scopes.shadowNoise", 2],
    ["a click time below zero", "parts.clippingAndSilence.clicksFoundMs.0",
      -1],
  ])("rejects %s", (_n, path, value) => {
    const a = product("analysis");
    a.parts.technical.frameRateMode = "constant";
    a.parts.scopes = { status: "present", shots: [], shadowNoise: 0.1 };
    a.parts.clippingAndSilence.clicksFoundMs = [1];
    expect(issuePath(MarketingAnalysis, withPath(a, path, value)))
      .toBe(path);
  });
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
  it.each(["lettering", "client-confirmation"])("accepts the check %s",
    (check) => {
      expect(MarketingArabicCheck.safeParse(
        { ...product("arabic-check"), check }).success).toBe(true);
    });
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
