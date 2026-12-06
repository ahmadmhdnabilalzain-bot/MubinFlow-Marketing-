import { describe, expect, it } from "vitest";
import { MARKETING_LIFECYCLE, MARKETING_ORDER } from "@payroll/contract";
import type { MarketingArtifactId } from "@payroll/contract";
import { marketingLifecycleRow } from "../../src/marketing/common";
import { marketingNextSteps } from "../../src/marketing/lifecycle";
import type { MarketingHaveDoc } from "../../src/marketing/lifecycle";
import { marketingApplyMove } from "../../src/marketing/status";
import type { MarketingMove } from "../../src/marketing/status";
import {
  approvalOf, approver, clientOwned, DAY0, entries, envelope, facts,
  noSigner, plain, reviewed, signer, withApprover,
} from "./helpers";
import type { Entry } from "./helpers";

const F = { major: false, conditions: [] };
const doc = (e: Entry, over: Partial<MarketingHaveDoc> = {}):
  MarketingHaveDoc => ({ artifact: e.id, version: 1, status: "draft",
    clientApproved: false, ...over });
const next = (d: MarketingHaveDoc, f = F) =>
  marketingNextSteps([d], f).filter((s) => s.kind !== "start");

describe("next step of a document", () => {
  it("draft and changes-requested: the producer submits", () => {
    const e = plain();
    for (const status of ["draft", "changes-requested"] as const) {
      expect(next(doc(e, { status }))).toEqual([
        { kind: "submit", artifact: e.id, by: e.producer }]);
    }
  });
  it("a draft with no signer is used as it is", () => {
    expect(next(doc(noSigner()))).toEqual([]);
  });
  it("a no-signer draft the client approves goes out by a release", () => {
    const e = entries.find((x) => x.signOff === null
      && approvalOf(x.id) !== "none")!;
    expect(next(doc(e))).toEqual([
      { kind: "release", artifact: e.id, by: "person" }]);
  });
  it("in review: each reviewer who has not reviewed, then the signer", () => {
    const e = reviewed();
    const d = doc(e, { status: "in-review" });
    expect(next(d).map((s) => [s.kind, s.by])).toEqual(
      e.reviewers.map((r) => ["review", r]));
    const all = doc(e, { status: "in-review", reviewedBy: [...e.reviewers] });
    expect(next(all)).toEqual([
      { kind: "sign-off", artifact: e.id, by: signer(e) }]);
  });
  it("signed off: the approver first when the strategy is major", () => {
    const e = withApprover();
    const d = doc(e, { status: "signed-off" });
    expect(next(d, { ...F, major: true })).toEqual([
      { kind: "approve", artifact: e.id, by: approver(e) }]);
    expect(next(d, F)[0]?.kind).not.toBe("approve");
  });
  it("signed off: the client, then a person releases", () => {
    const e = clientOwned();
    const d = doc(e, { status: "signed-off" });
    expect(next(d)).toEqual([
      { kind: "client-approve", artifact: e.id, by: "client" }]);
    expect(next({ ...d, clientApproved: true })).toEqual([
      { kind: "release", artifact: e.id, by: "person" }]);
  });
  it("signed off and inside the agency: nothing more", () => {
    const e = plain();
    expect(next(doc(e, { status: "signed-off" }))).toEqual([]);
  });
  it.each(["released", "superseded"] as const)("%s is finished", (status) => {
    expect(next(doc(clientOwned(), { status }))).toEqual([]);
  });
});

describe("what may start", () => {
  const first = MARKETING_ORDER.onboarding[0] as MarketingArtifactId;
  it("lists an artifact whose gate is open, by its producer", () => {
    const steps = marketingNextSteps([], F);
    const s = steps.find((x) => x.artifact === first)!;
    const e = entries.find((x) => x.id === first)!;
    expect(s).toEqual({ kind: "start", artifact: first, by: e.producer });
  });
  it("does not list one that exists, or whose gate is shut", () => {
    const e = entries.find((x) => x.id === first)!;
    const steps = marketingNextSteps([doc(e)], F);
    expect(steps.some((x) => x.kind === "start" && x.artifact === first))
      .toBe(false);
    const shut = Object.keys(MARKETING_LIFECYCLE).find((id) =>
      marketingLifecycleRow(id as MarketingArtifactId)!.needs.length > 0)!;
    expect(marketingNextSteps([], F).some((x) => x.artifact === shut))
      .toBe(false);
  });
  it("lists starts in the order of MARKETING_ORDER", () => {
    const order = Object.values(MARKETING_ORDER).flat() as string[];
    const idx = marketingNextSteps([], F).map((s) => order.indexOf(s.artifact));
    expect(idx).toEqual([...idx].sort((a, b) => a - b));
  });
  it("is the same list for the same input", () => {
    const have = [doc(plain(), { status: "signed-off" })];
    expect(marketingNextSteps(have, F)).toEqual(marketingNextSteps(have, F));
  });
});

describe("agreement with status.ts", () => {
  const synth = (e: Entry, s: ReturnType<typeof next>[number]):
  MarketingMove => {
    const release = (date: string): MarketingMove => ({ kind: "release",
      by: "Layla", date, level: 1,
      ...(e.signOff === null && approvalOf(e.id) !== "none"
        ? { clientApproval: { name: "F", role: "R", date, proof: "P" } }
        : {}) });
    const by = s.by as never;
    const date = "2026-12-05";
    switch (s.kind) {
      case "client-approve":
        return { kind: s.kind, name: "F", role: "R", date, proof: "P" };
      case "release": return release(date);
      case "submit": return { kind: s.kind, by };
      case "review": return { kind: s.kind, by, verdict: "agree", date };
      default: return { kind: s.kind, by, date } as MarketingMove;
    }
  };
  const stateOf = (e: Entry, d: MarketingHaveDoc) => envelope(e, {
    status: d.status, date: DAY0,
    reviews: (d.reviewedBy ?? []).map((by) => ({ by, verdict: "agree",
      date: DAY0 })),
    ...(d.status === "signed-off" ? { signOff: { by: signer(e),
      date: DAY0 } } : {}),
    ...(d.approved ? { approval: { by: approver(e), date: DAY0 } } : {}),
    ...(d.clientApproved ? { clientApproval: { name: "F", role: "R",
      date: DAY0, proof: "P" } } : {}),
  });
  it("every proposed move is accepted by marketingApplyMove", () => {
    const statuses = ["draft", "changes-requested", "in-review",
      "signed-off"] as const;
    for (const e of entries) {
      for (const status of statuses) for (const major of [false, true]) {
        for (const clientApproved of [false, true]) for (const approved of
          [false, true]) {
          const reviewedBy = status === "in-review" ? [...e.reviewers] : [];
          const d = doc(e, { status, clientApproved, approved, reviewedBy });
          if (status !== "signed-off" && (clientApproved || approved)) continue;
          for (const s of next(d, { major, conditions: [] })) {
            const r = marketingApplyMove(stateOf(e, d), synth(e, s),
              facts(e, { major }));
            expect(r.ok, `${e.id} ${status} ${s.kind}`).toBe(true);
          }
        }
      }
    }
  });
});
