import { describe, expect, it } from "vitest";
import { change } from "./change-parts";
import type { z } from "zod";
import { MARKETING_ACTION_CLASSES } from "../src/marketing-policy";
import {
  MARKETING_SCHEMA_PENDING,
  marketingSchemaFor,
} from "../src/marketing-registry";
import { MarketingArtifactId } from "../src/marketing-org";
import { MARKETING_CLASS_PAYLOADS }
  from "../src/marketing-product-class-payloads";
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
  it("names the tools, each with an input and a description", () => {
    expect(Object.keys(MARKETING_TOOLS).sort()).toEqual([
      "ad_build", "ad_math", "alarm_answer", "artifact_check",
      "artifact_patch", "artifact_read",
      "artifact_submit", "brand_kit", "comment_moderate", "consult",
      "consult_answer", "escalate", "film_finish", "hour_to_post",
      "intake_read", "learning_note", "lesson_decide", "lesson_list",
      "lesson_propose", "media_make", "media_render",
      "meeting_call", "meeting_close", "meeting_contribute",
      "meeting_read", "order_pictures", "platform_read", "public_read",
      "release_request",
      "reply_send", "review_record", "signoff_decide", "site_check",
      "site_look", "site_speed", "site_survey", "site_workspace",
      "social_report", "spend_watch",
      "talk_close", "talk_read",
      "targets_project", "task_update", "web_capture",
      "web_read"]);
    for (const [name, t] of Object.entries(MARKETING_TOOLS) as
      [string, ToolRow][]) {
      expect(t.description.length).toBeGreaterThan(10);
      // `intake_read` has one optional part and nothing else.
      expect(t.input.safeParse({}).success).toBe(name === "intake_read");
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
  it("needs a note for object, at note", () => {
    expect(at(MarketingReviewRecordInput, { ...good, verdict: "object" }))
      .toBe("note");
  });
  const point = { id: "ops-1", ...change("The figure has no basis."),
    rule: "a figure has a basis", kind: "blocking", ground: "figure" };
  it("takes points, closes and touches, and the verdict may follow", () => {
    const input = { client: "Test Clinic", ref, points: [point,
      { ...point, id: "ops-2", kind: "note", ground: undefined }],
    closes: [{ point: "ops-0", how: "fixed" }], touches: ["budget"] };
    expect(issues(MarketingReviewRecordInput, input)).toEqual([]);
  });
  it("needs a ground for a blocking point and none for a note", () => {
    const { ground: _g, ...bare } = point;
    expect(at(MarketingReviewRecordInput, { ...good, points: [bare] }))
      .toBe("points.0.ground");
    expect(at(MarketingReviewRecordInput, { ...good, points: [
      { ...point, kind: "note" }] })).toBe("points.0.ground");
  });
  it("uses a point id and closes it once", () => {
    expect(at(MarketingReviewRecordInput, { ...good,
      points: [point, point] })).toBe("points");
    const close = { point: "ops-0", how: "fixed" };
    expect(at(MarketingReviewRecordInput, { ...good,
      closes: [close, close] })).toBe("closes");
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
  const item = { item: "Fix the ceiling", owner: "account-manager",
    change: change("Fix the ceiling") };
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
    expect(at(MarketingSignoffDecideInput, { ...good, kind: "nonsense" }))
      .toBe("kind");
  });
  it("4qp: a seat releases with a pass, never with a return", () => {
    expect(MarketingSignoffDecideInput.safeParse({ ...good,
      kind: "release" }).success).toBe(true);
    expect(at(MarketingSignoffDecideInput, { ...good, kind: "release",
      decision: "return", openItems: [] })).toMatch(/^(decision|openItems)/);
    const bad = MarketingSignoffDecideInput.safeParse({ ...good,
      kind: "release", decision: "return", openItems: [] });
    expect(bad.success).toBe(false);
  });
});

describe("release_request", () => {
  const pickClass = (kind: string): string => {
    const c = MARKETING_ACTION_CLASSES.find(
      (x: { kind: string }) => x.kind === kind);
    if (!c) throw new Error(`no ${kind} class in the policy data`);
    return c.id;
  };
  const POST = "0a0b0c0d-0000-4000-8000-00000000000a";
  const BODIES: Record<string, object> = {
    pause: { type: "pause", target: { kind: "campaign", id: POST } },
    "remove-post": { type: "remove-post", post: POST,
      platformPostIdData: "p-1" },
    reply: { type: "reply", conversation: POST, words: "Thanks",
      replyClass: "thanks" },
    "raise-campaign-total": { type: "raise-campaign-total",
      campaign: POST, newTotal: "500.00" },
  };
  /** What a class needs: a stored post, a body, or nothing. */
  const need = (action: string): object => {
    const carried = (MARKETING_CLASS_PAYLOADS as unknown as Record<string,
      { payload: string }[]>)[action]!.map((c) => c.payload);
    if (carried.length === 0) return {};
    if (carried.includes("post")) return { post: POST };
    const type = carried.find((t: string) => BODIES[t]);
    return type ? { payload: BODIES[type] } : {};
  };
  const base = (action: string, extra: object = {}) => ({
    client: "Test Clinic", action, summary: "Do the thing",
    ...need(action), ...extra });
  it("needs the amount when the class is paid, at amount", () => {
    const paid = "spend-above-client-budget";
    expect(MARKETING_ACTION_CLASSES.find((c: { id: string }) =>
      c.id === paid)?.kind).toBe("paid");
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

describe("release_request payload", () => {
  const POST = "0a0b0c0d-0000-4000-8000-00000000000a";
  const req = (action: string, extra: object = {}) => ({
    client: "Test Clinic", action, summary: "Do it", ...extra });
  const pause = { type: "pause", target: { kind: "schedule", id: POST } };
  it("takes a pause body for a pausing class", () => {
    expect(issues(MarketingReleaseRequestInput,
      req("pause-own-campaign", { payload: pause }))).toEqual([]);
  });
  it("needs the payload where the class carries one", () => {
    expect(at(MarketingReleaseRequestInput, req("pause-own-campaign")))
      .toBe("payload");
  });
  it("takes a stored post, named by its id, for a post class", () => {
    expect(issues(MarketingReleaseRequestInput,
      req("publish-post-in-released-calendar", { post: POST })))
      .toEqual([]);
  });
  it("refuses a stored post for a class that carries none", () => {
    expect(at(MarketingReleaseRequestInput,
      req("pause-own-campaign", { post: POST }))).toBe("post");
  });
  it("refuses a payload of a type the class does not carry", () => {
    expect(at(MarketingReleaseRequestInput,
      req("take-down-own-post", { payload: pause }))).toBe("payload.type");
  });
  it("refuses a payload and a post together", () => {
    expect(at(MarketingReleaseRequestInput,
      req("pause-own-campaign", { payload: pause, post: POST })))
      .toBe("post");
  });
  it("refuses a hash the agent supplies", () => {
    expect(at(MarketingReleaseRequestInput,
      req("pause-own-campaign", { payload: pause, hash: "a".repeat(64) })))
      .toBe("");
  });
  it("needs no payload for a show of a document", () => {
    const shown = MARKETING_ACTION_CLASSES.find(
      (c: { kind: string }) => c.kind === "shown-to-client")!.id;
    expect(issues(MarketingReleaseRequestInput, req(shown, { ref })))
      .toEqual([]);
  });
  it("refuses a payload body that is broken, at its path", () => {
    expect(at(MarketingReleaseRequestInput, req("pause-own-campaign",
      { payload: { type: "pause", target: { kind: "campaign", id: "X" } } })))
      .toMatch(/^payload/);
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
  it("accepts a one-letter platform name (x)", () => {
    expect(issues(MarketingPlatformReadInput, { ...good, platform: "x",
      question: "results" })).toEqual([]);
    expect(issues(MarketingPlatformReadInput, { ...good, platform: "",
      question: "results" })).not.toEqual([]);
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
    ["a 41-character platform",
      { ...good, platform: "a".repeat(41) }, "platform"],
    ["an empty about", { ...good, about: "" }, "about"],
    ["a non-text param", { ...good, params: { n: 5 } }, "params.n"],
    ["an extra key", { ...good, agent: "copywriter" }, ""],
  ])("rejects %s", (_n, v, p) => {
    expect(at(MarketingPlatformReadInput, v)).toBe(p);
  });
  it.each([
    ["a long about",
      { ...good, about: "a".repeat(900) }, "about"],
  ])("takes %s: no limit (4za)", (_n, v, p) => {
    expect(at(MarketingPlatformReadInput, v)).toBe("");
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


describe("the web tools' inputs", () => {
  const read = MARKETING_TOOLS.web_read.input;
  const cap = MARKETING_TOOLS.web_capture.input;
  it("takes three modes; a crawl is cut to ten pages by the host", () => {
    const ok = { mode: "crawl", address: "https://example.com/" };
    expect(read.safeParse(ok).success).toBe(true);
    expect(read.safeParse({ ...ok, limit: 10 }).success).toBe(true);
    expect(read.safeParse({ ...ok, limit: 51 }).success).toBe(false);
    expect(read.safeParse({ ...ok, mode: "post" }).success).toBe(false);
    expect(read.safeParse({ ...ok, form: {} }).success).toBe(false);
  });
  it("asks a capture for an address, a size and a recording", () => {
    const a = "https://example.com/";
    expect(cap.safeParse({ address: a }).success).toBe(true);
    expect(cap.safeParse({ address: a, video: true, phoneOnly: true })
      .success).toBe(true);
    expect(cap.safeParse({ address: a, out: "/tmp" }).success).toBe(false);
  });
  it("takes a glance, which is one look: no size, no recording", () => {
    const a = "https://www.instagram.com/sandcafe/";
    expect(cap.safeParse({ address: a, glance: true }).success).toBe(true);
    expect(cap.safeParse({ address: a, glance: true, video: true })
      .success).toBe(false);
    expect(cap.safeParse({ address: a, glance: true, phoneOnly: true })
      .success).toBe(false);
    expect(cap.safeParse({ address: a, glance: false, video: true })
      .success).toBe(true);
  });
});
