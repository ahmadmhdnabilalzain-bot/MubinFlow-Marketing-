import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { MARKETING_ACTION_CLASSES } from "../src/marketing-policy";
import {
  MARKETING_SCHEMA_PENDING,
  marketingSchemaFor,
} from "../src/marketing-registry";
import { MarketingArtifactId } from "../src/marketing-org";
import {
  MARKETING_TOOLS,
  MarketingArtifactReadInput,
  MarketingArtifactSubmitInput,
  MarketingEscalateInput,
  MarketingPlatformReadInput,
  MarketingReleaseRequestInput,
  MarketingReviewRecordInput,
  MarketingSignoffDecideInput,
  MarketingTaskUpdateInput,
} from "../src/marketing-tools";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

type ToolRow = { description: string; input: z.ZodType };
const ref = { artifact: "client-brief", version: 1 };
const issues = (s: { safeParse(v: unknown): any }, v: unknown) => {
  const r = s.safeParse(v);
  return r.success ? [] : r.error.issues;
};
const at = (s: { safeParse(v: unknown): any }, v: unknown) =>
  firstIssuePath(s, v);

describe("MARKETING_TOOLS", () => {
  it("names the eight tools, each with an input and a description", () => {
    expect(Object.keys(MARKETING_TOOLS).sort()).toEqual([
      "artifact_read", "artifact_submit", "escalate", "platform_read",
      "release_request", "review_record", "signoff_decide", "task_update"]);
    for (const t of Object.values(MARKETING_TOOLS) as ToolRow[]) {
      expect(t.description.length).toBeGreaterThan(10);
      expect(t.input.safeParse({}).success).toBe(false);
    }
  });
  it("no input names the caller or a time of the call", () => {
    for (const t of Object.values(MARKETING_TOOLS) as ToolRow[]) {
      const keys = Object.keys((t.input as any).shape ?? {});
      for (const k of ["agent", "caller", "by", "at", "timestamp"]) {
        expect(keys).not.toContain(k);
      }
    }
  });
});

describe("artifact_read", () => {
  const good = { client: "Test Clinic", artifact: "client-brief" };
  it("accepts a latest read and a version read", () => {
    expect(issues(MarketingArtifactReadInput, good)).toEqual([]);
    expect(issues(MarketingArtifactReadInput, { ...good, version: 2 }))
      .toEqual([]);
  });
  it.each([
    ["an unknown artifact", { ...good, artifact: "nope" }, "artifact"],
    ["version 0", { ...good, version: 0 }, "version"],
    ["a fractional version", { ...good, version: 1.5 }, "version"],
    ["an extra key", { ...good, agent: "copywriter" }, ""],
  ])("rejects %s", (_n, v, p) => {
    expect(at(MarketingArtifactReadInput, v)).toBe(p);
  });
});

describe("artifact_submit", () => {
  const brief = loadFixture("client-brief");
  const draft = withPath(brief, "envelope.status", "draft");
  const inReview = withPath(brief, "envelope.status", "in-review");
  const clean = (d: any) => {
    const c = structuredClone(d);
    for (const k of ["signOff", "approval", "clientApproval", "release"]) {
      delete c.envelope[k];
    }
    c.envelope.reviews = [];
    return c;
  };
  const submit = (document: unknown, as: string) => ({ document, as });
  it("accepts a draft as draft and a review document for review", () => {
    expect(issues(MarketingArtifactSubmitInput,
      submit(clean(draft), "draft"))).toEqual([]);
    expect(issues(MarketingArtifactSubmitInput,
      submit(clean(inReview), "for-review"))).toEqual([]);
  });
  it("rejects a status that does not match `as`", () => {
    expect(at(MarketingArtifactSubmitInput,
      submit(clean(draft), "for-review"))).toBe("document.envelope.status");
    expect(at(MarketingArtifactSubmitInput,
      submit(clean(inReview), "draft"))).toBe("document.envelope.status");
  });
  it.each(["signed-off", "released"])(
    "never accepts a %s document, either way", (status) => {
      const d = withPath(brief, "envelope.status", status);
      for (const as of ["draft", "for-review"]) {
        expect(issues(MarketingArtifactSubmitInput, submit(d, as)).length)
          .toBeGreaterThan(0);
      }
    });
  it("carries the schema's issues under `document`", () => {
    const key = "body.goalTargetCeilingLeadDefinition.costCeiling";
    const bad = withPath(clean(draft), key, undefined);
    const got = issues(MarketingArtifactSubmitInput, submit(bad, "draft"));
    expect(got.map((i: any) => i.path.join("."))).toContain(
      `document.${key}`);
  });
  it("says so when no schema exists yet, at the artifact", () => {
    if (MARKETING_SCHEMA_PENDING.length === 0) {
      for (const id of MarketingArtifactId.options) {
        expect(marketingSchemaFor(id), id).toBeDefined();
      }
      return;
    }
    const pending = MARKETING_SCHEMA_PENDING[0] as string;
    const d = withPath(clean(draft), "envelope.artifact", pending);
    const got = issues(MarketingArtifactSubmitInput, submit(d, "draft"));
    const hit = got.find((i: any) =>
      i.path.join(".") === "document.envelope.artifact");
    expect(hit.message).toMatch(/no schema exists yet/);
  });
  it("refuses a document that already carries reviews", () => {
    const review = { by: "creative-director", verdict: "agree",
      date: "2026-12-07" };
    for (const [d, as] of [[draft, "draft"], [inReview, "for-review"]] as
      [Record<string, any>, string][]) {
      const doc = withPath(clean(d), "envelope.reviews", [review]);
      const got = issues(MarketingArtifactSubmitInput, submit(doc, as));
      const hit = got.find((i: any) =>
        i.path.join(".") === "document.envelope.reviews");
      expect(hit.message).toMatch(/review_record/);
    }
  });
  it("accepts a document with no reviews", () => {
    expect(at(MarketingArtifactSubmitInput,
      submit(clean(draft), "draft"))).toBe("");
  });
  it("rejects an unknown `as`, a missing body and an extra key", () => {
    expect(at(MarketingArtifactSubmitInput,
      submit(clean(draft), "final"))).toBe("as");
    expect(issues(MarketingArtifactSubmitInput, submit(
      { envelope: clean(draft).envelope }, "draft")).length).toBe(1);
    expect(issues(MarketingArtifactSubmitInput,
      { ...submit(clean(draft), "draft"), agent: "x" }).length).toBe(1);
  });
});

describe("review_record", () => {
  const good = { client: "Test Clinic", ref, verdict: "agree" };
  it("accepts agree with no note, and change with one", () => {
    expect(issues(MarketingReviewRecordInput, good)).toEqual([]);
    expect(issues(MarketingReviewRecordInput,
      { ...good, verdict: "change", note: "Tighten the ceiling." }))
      .toEqual([]);
  });
  it.each(["change", "object"])("needs a note for %s, at note", (verdict) => {
    expect(at(MarketingReviewRecordInput, { ...good, verdict }))
      .toBe("note");
  });
  it("rejects an unknown verdict and a bad ref", () => {
    expect(at(MarketingReviewRecordInput, { ...good, verdict: "ok" }))
      .toBe("verdict");
    expect(at(MarketingReviewRecordInput,
      { ...good, ref: { artifact: "client-brief", version: 0 } }))
      .toBe("ref.version");
  });
});

describe("signoff_decide", () => {
  const good = { client: "Test Clinic", ref, kind: "sign-off",
    decision: "pass", openItems: [] };
  const item = { item: "Fix the ceiling", owner: "account-manager" };
  it("accepts a pass with no items and a return with one", () => {
    expect(issues(MarketingSignoffDecideInput, good)).toEqual([]);
    expect(issues(MarketingSignoffDecideInput,
      { ...good, decision: "return", kind: "approval", openItems: [item] }))
      .toEqual([]);
  });
  it("needs an open item for a return, at openItems", () => {
    expect(at(MarketingSignoffDecideInput,
      { ...good, decision: "return" })).toBe("openItems");
  });
  it("rejects an item that is not the envelope's shape", () => {
    expect(at(MarketingSignoffDecideInput, { ...good,
      decision: "return", openItems: [{ item: "x", owner: "Faisal" }] }))
      .toMatch(/^openItems\.0\.owner/);
    expect(at(MarketingSignoffDecideInput, { ...good, kind: "release" }))
      .toBe("kind");
  });
});

describe("release_request", () => {
  const pickClass = (kind: string): string => {
    const c = MARKETING_ACTION_CLASSES.find(
      (x: { kind: string }) => x.kind === kind);
    if (!c) throw new Error(`no ${kind} class in the policy data`);
    return c.id;
  };
  const base = (action: string, extra: object = {}) => ({
    client: "Test Clinic", action, summary: "Do the thing", ...extra });
  it("needs the amount when the class is paid, at amount", () => {
    const paid = pickClass("paid");
    expect(at(MarketingReleaseRequestInput, base(paid))).toBe("amount");
    expect(issues(MarketingReleaseRequestInput,
      base(paid, { amount: "250.00" }))).toEqual([]);
  });
  it("needs no amount for another kind", () => {
    for (const k of ["public", "internal", "protective", "sent-to-client",
      "shown-to-client"]) {
      expect(issues(MarketingReleaseRequestInput, base(pickClass(k))))
        .toEqual([]);
    }
  });
  it("takes every optional field when well formed", () => {
    expect(issues(MarketingReleaseRequestInput, base(pickClass("public"), {
      ref, standingRelease: "clinic-calendar", audience: "All followers",
      scheduledFor: "2027-01-05T08:00:00Z", amount: "10.00" }))).toEqual([]);
  });
  it.each([
    ["an unknown action", { action: "made-up" }, "action"],
    ["an amount that is not Money", { amount: "10" }, "amount"],
    ["a standing release that is not an id", { standingRelease: "A B" },
      "standingRelease"],
    ["a time with no zone", { scheduledFor: "2027-01-05T08:00:00" },
      "scheduledFor"],
    ["an empty summary", { summary: " " }, "summary"],
  ])("rejects %s, at its path", (_n, extra, p) => {
    expect(at(MarketingReleaseRequestInput,
      base(pickClass("public"), extra))).toBe(p);
  });
});

describe("task_update", () => {
  const good = { client: "Test Clinic", task: "t-1", status: "started" };
  it("accepts started and done with no note, blocked with one", () => {
    for (const status of ["started", "done"]) {
      expect(issues(MarketingTaskUpdateInput, { ...good, status }))
        .toEqual([]);
    }
    expect(issues(MarketingTaskUpdateInput,
      { ...good, status: "blocked", note: "Waiting for access" }))
      .toEqual([]);
  });
  it("needs a note for blocked, at note", () => {
    expect(at(MarketingTaskUpdateInput, { ...good, status: "blocked" }))
      .toBe("note");
  });
  it("rejects another status and an optional ref that is bad", () => {
    expect(at(MarketingTaskUpdateInput, { ...good, status: "paused" }))
      .toBe("status");
    expect(at(MarketingTaskUpdateInput,
      { ...good, ref: { artifact: "nope", version: 1 } }))
      .toBe("ref.artifact");
  });
});

describe("escalate", () => {
  const good = { client: "Test Clinic", to: "person", reason: "complaint",
    summary: "The client is unhappy", urgent: true };
  it("accepts a person and an agent as the target", () => {
    expect(issues(MarketingEscalateInput, good)).toEqual([]);
    expect(issues(MarketingEscalateInput,
      { ...good, to: "account-manager", urgent: false })).toEqual([]);
  });
  it.each([
    ["every reason", "reason", "other", true],
    ["an unknown reason", "reason", "bored", false],
    ["a target that is not an agent", "to", "the-client", false],
    ["a non-boolean urgent", "urgent", "yes", false],
  ])("handles %s", (_n, key, value, accepted) => {
    expect(MarketingEscalateInput.safeParse({ ...good, [key]: value })
      .success).toBe(accepted);
  });
  it("needs urgent to be stated", () => {
    const { urgent: _u, ...rest } = good;
    expect(at(MarketingEscalateInput, rest)).toBe("urgent");
  });
});

describe("platform_read", () => {
  const good = {
    client: "Test Clinic", platform: "meta-ads", question: "audiences",
  };
  it("accepts every question, with and without the optional parts", () => {
    for (const question of ["structure", "audiences", "targeting-options",
      "audience-estimate", "results", "pixels", "catalogues",
      "account-state"]) {
      expect(issues(MarketingPlatformReadInput, { ...good, question }))
        .toEqual([]);
    }
    expect(issues(MarketingPlatformReadInput, { ...good,
      about: "lookalike audiences", params: { country: "AE" } }))
      .toEqual([]);
  });
  it("is read-only: its description says the answer is data", () => {
    const d = MARKETING_TOOLS.platform_read.description;
    expect(d).toMatch(/read-only/i);
    expect(d).toMatch(/data/i);
  });
  it.each([
    ["an unknown question", { ...good, question: "publish" }, "question"],
    ["no client", { platform: "meta-ads", question: "results" }, "client"],
    ["a platform in capitals", { ...good, platform: "Meta" }, "platform"],
    ["a one-letter platform", { ...good, platform: "x" }, "platform"],
    ["a 41-character platform",
      { ...good, platform: "a".repeat(41) }, "platform"],
    ["an empty about", { ...good, about: "" }, "about"],
    ["a 201-character about",
      { ...good, about: "a".repeat(201) }, "about"],
    ["a non-text param", { ...good, params: { n: 5 } }, "params.n"],
    ["an extra key", { ...good, agent: "copywriter" }, ""],
  ])("rejects %s", (_n, v, p) => {
    expect(at(MarketingPlatformReadInput, v)).toBe(p);
  });
  it("accepts a platform of 2 and of 40 characters", () => {
    expect(issues(MarketingPlatformReadInput, { ...good, platform: "ab" }))
      .toEqual([]);
    expect(issues(MarketingPlatformReadInput,
      { ...good, platform: "a".repeat(40) })).toEqual([]);
  });
  it("takes at most 20 params", () => {
    const params = (n: number) => Object.fromEntries(
      Array.from({ length: n }, (_, i) => [`k${i}`, "v"]));
    expect(issues(MarketingPlatformReadInput,
      { ...good, params: params(20) })).toEqual([]);
    expect(issues(MarketingPlatformReadInput,
      { ...good, params: params(21) }).length).toBeGreaterThan(0);
  });
});

describe("platform_read: dates, metrics and a specification", () => {
  const good = {
    client: "Test Clinic", platform: "meta-ads", question: "results",
  };
  it("accepts from, to, metrics and a spec reference", () => {
    expect(issues(MarketingPlatformReadInput, { ...good,
      from: "2026-11-01", to: "2026-11-30", metrics: ["spend", "reach"],
      spec: { artifact: "paid-media-plan", version: 2 } })).toEqual([]);
  });
  it.each([
    ["a bad from date", { ...good, from: "1 Nov" }, "from"],
    ["a bad to date", { ...good, to: "2026-13-01" }, "to"],
    ["an empty metric", { ...good, metrics: [""] }, "metrics.0"],
    ["a spec of an unknown artifact",
      { ...good, spec: { artifact: "nope", version: 1 } }, "spec.artifact"],
    ["a spec with no version",
      { ...good, spec: { artifact: "paid-media-plan" } }, "spec.version"],
  ])("rejects %s", (_n, v, p) => {
    expect(at(MarketingPlatformReadInput, v)).toBe(p);
  });
  it("takes at most 20 metrics", () => {
    const m = (n: number) => Array.from({ length: n }, (_, i) => `m${i}`);
    expect(issues(MarketingPlatformReadInput,
      { ...good, metrics: m(20) })).toEqual([]);
    expect(issues(MarketingPlatformReadInput,
      { ...good, metrics: m(21) }).length).toBeGreaterThan(0);
  });
  it("rejects a from date after the to date", () => {
    expect(at(MarketingPlatformReadInput,
      { ...good, from: "2026-12-01", to: "2026-11-01" })).toBe("to");
  });
});

