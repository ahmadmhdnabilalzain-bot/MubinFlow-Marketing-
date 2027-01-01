// A step's task is built only from what its own order has on file, or
// what names no order: the store refuses a document that cites another
// order's (month two of a client once cited month one's video brief).
import { describe, expect, it } from "vitest";
import type { MarketingStep } from "@payroll/engine/marketing";
import { marketingPickDoc } from
  "../../../src/marketing/services/doc-pick";
import { marketingStepOrder } from "../../../src/marketing/services/job-of";
import {
  marketingStepBuilt,
} from "../../../src/marketing/services/task-returned";
import type {
  MarketingView,
} from "../../../src/marketing/services/orchestrator-facts";

const ONE = "C-0001-J001";
const TWO = "C-0001-J002";
const doc = (artifact: string, version: number, jobNumber?: string) => ({
  envelope: { artifact, version }, ...(jobNumber ? { jobNumber } : {}) });
const docs = [doc("video-brief", 2, ONE), doc("creative-brief", 1, ONE),
  doc("creative-brief", 1, TWO), doc("brand-guidelines", 1),
  doc("video-brief", 1, TWO)];
const view = (all: ReturnType<typeof doc>[]) => ({ docs: all,
  have: all.map((d) => d.envelope) }) as unknown as MarketingView;
const step = { kind: "start", artifact: "production-plan",
  version: 1 } as MarketingStep;
const names = (b: { artifact: string; version: number }[]) =>
  b.map((x) => `${x.artifact}@${x.version}`).sort();

describe("what a step's task is built from", () => {
  it("is nothing of another order's", () => {
    const built = marketingStepBuilt(step, view(docs.slice(0, 4)), TWO);
    expect(names(built)).toEqual(
      ["brand-guidelines@1", "creative-brief@1"]);
  });
  it("is its own order's newest, not a newer one of another's", () => {
    expect(names(marketingStepBuilt(step, view(docs), TWO))).toEqual(
      ["brand-guidelines@1", "creative-brief@1", "video-brief@1"]);
  });
  it("is every order's where the step has none", () => {
    expect(names(marketingStepBuilt(step, view(docs), undefined)))
      .toContain("video-brief@2");
  });
});

describe("two social orders side by side in one month", () => {
  const month = "2027-02-01-28d";
  const calendar = (version: number, jobNumber: string, slot: string) => ({
    jobNumber, period: month, envelope: { artifact: "content-calendar",
      version, status: "released", reviews: [] }, body: {
      postSlots: [{ id: slot, slot: "2027-02-05 10:00",
        platform: "instagram" }],
      postContent: [{ id: slot, contentType: "reel" }],
      postMessage: [{ id: slot, language: "en" }] } });
  const docs = [calendar(1, ONE, "rim_202702_001"),
    calendar(101, TWO, "rim_202702_002"),
    ...[ONE, TWO].map((jobNumber) => ({ jobNumber, period: month,
      envelope: { artifact: "creative-brief", version: 1,
        status: "signed-off", reviews: [] }, body: {} }))];
  const view = { period: month, docs,
    jobs: [{ jobNumber: ONE }, { jobNumber: TWO }],
    have: docs.map((d) => d.envelope) } as unknown as MarketingView;

  it("builds each reel's video brief from its own calendar", () => {
    for (const [key, job, version] of [["rim-202702-001", ONE, 1],
      ["rim-202702-002", TWO, 101]] as const) {
      const s = { kind: "start", artifact: "video-brief", version: 1,
        period: month, key } as MarketingStep;
      const order = marketingStepOrder(view, s,
        marketingStepBuilt(s, view));
      expect(order).toEqual({ jobNumber: job });
      expect(names(marketingStepBuilt(s, view, order?.jobNumber)))
        .toContain(`content-calendar@${version}`);
    }
  });
});

describe("a slot's task takes no other slot's document", () => {
  const mine = "rim-202701-003", other = "rim-202701-002";
  const plan = (key: string) => ({ key, jobNumber: ONE, period: "2027-01",
    envelope: { artifact: "generation-plan", version: 1 } });
  const s = { kind: "start", artifact: "design-deliverable", version: 1,
    period: "2027-01", key: mine } as MarketingStep;
  const view = (docs: object[]) => ({ docs,
    have: docs.map((d: any) => ({ ...d.envelope, key: d.key,
      period: d.period })) }) as unknown as MarketingView;

  it("is built from its own slot's plan or from none", () => {
    expect(names(marketingStepBuilt(s, view([plan(other)]), ONE)))
      .toEqual([]);
    expect(names(marketingStepBuilt(s, view([plan(other), plan(mine)]),
      ONE))).toEqual(["generation-plan@1"]);
  });

  it("picks the same document whatever the store's order", () => {
    const rows = [plan(other), plan(mine)].map((record) => ({ record }));
    const at = { artifact: "design-deliverable", key: mine,
      period: "2027-01", jobNumber: ONE };
    for (const list of [rows, [...rows].reverse()]) {
      expect(marketingPickDoc(list as never, at)?.record)
        .toMatchObject({ key: mine });
    }
    expect(marketingPickDoc([rows[0]] as never, at)).toBeNull();
  });
});
