import { describe, expect, it } from "vitest";
import {
  MARKETING_LIFECYCLE,
  MARKETING_ORDER,
  MarketingServiceId,
} from "@payroll/contract";
import type { MarketingArtifactId } from "@payroll/contract";
import { marketingLifecycleRow } from "../../src/marketing/common";
import { marketingNextSteps as rawNext } from "../../src/marketing/lifecycle";
import type {
  MarketingHaveDoc,
  MarketingNextFacts,
} from "../../src/marketing/lifecycle";
import { marketingApplyMove } from "../../src/marketing/status";
import type { MarketingMove } from "../../src/marketing/status";
import {
  approvalOf, approver, clientOwned, DAY0, entries, envelope, facts,
  noSigner, plain, reviewed, signer, unreleasable, usedAsIs,
  withApprover,
} from "./helpers";
import type { Entry } from "./helpers";
import { marks } from "./marks";

const F: MarketingNextFacts = { major: false, conditions: [],
  client: "walk-client", period: "2026-12-01-31d", today: "2026-12-20",
    level: 1,
  scope: MarketingServiceId.options.filter((x) => x !== "agency-only") };
const marketingNextSteps = (have: readonly MarketingHaveDoc[],
  f: MarketingNextFacts) => {
  const r = rawNext(have, f);
  if (!r.ok) throw new Error(r.message);
  return r.steps;
};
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
        { kind: "submit", artifact: e.id, version: 1, by: e.producer }]);
    }
  });
  it("a draft with no signer is used as it is", () => {
    expect(next(doc(usedAsIs()))).toEqual([]);
  });
  it("a no-signer draft shown to the client is shown by its producer", () => {
    const e = entries.find((x) => x.signOff === null && x.inProduct
      && marketingLifecycleRow(x.id)?.releasedBy === "show")!;
    expect(next(doc(e, { passed: true,
      reviewedBy: [...e.reviewers] }))).toEqual([
      { kind: "show", artifact: e.id, version: 1, by: e.producer }]);
  });
  it("a document outside the product has no steps", () => {
    const e = entries.find((x) => !x.inProduct)!;
    expect(next(doc(e))).toEqual([]);
  });
  it("in review: each reviewer who has not reviewed, then the signer", () => {
    const e = reviewed();
    const d = doc(e, { status: "in-review" });
    expect(next(d).map((s) => [s.kind, s.by])).toEqual(
      e.reviewers.map((r) => ["review", r]));
    const all = doc(e, { status: "in-review", reviewedBy: [...e.reviewers] });
    expect(next(all)).toEqual([
      { kind: "sign-off", artifact: e.id, version: 1, by: signer(e) }]);
  });
  it("signed off: the approver first when the strategy is major", () => {
    const e = withApprover();
    const d = doc(e, { status: "signed-off" });
    expect(next(d, { ...F, major: true })).toEqual([
      { kind: "approve", artifact: e.id, version: 1, by: approver(e) }]);
    expect(next(d, F)[0]?.kind).not.toBe("approve");
  });
  it("signed off: the client, then a person releases", () => {
    const e = clientOwned();
    const d = doc(e, { status: "signed-off" });
    expect(next(d)).toMatchObject([
      { kind: "client-approve", artifact: e.id, version: 1, by: "client" }]);
    expect(next({ ...d, clientApproved: true })).toMatchObject([
      { kind: "release", artifact: e.id, version: 1, by: "person" }]);
  });
  it("signed off and never released: finished", () => {
    const e = unreleasable();
    expect(next(doc(e, { status: "signed-off" }))).toEqual([]);
  });
  it("4qp: signed off and releasable: the named agent seat releases", () => {
    const e = plain();
    expect(row(e.id).releasedBy).toBe("agent");
    expect(next(doc(e, { status: "signed-off" }))).toMatchObject([
      { kind: "release", artifact: e.id, version: 1,
        by: row(e.id).releaseSeat }]);
  });
  it.each(["released", "superseded"] as const)("%s is finished", (status) => {
    expect(next(doc(clientOwned(), { status }))).toEqual([]);
  });
});

describe("what may start", () => {
  const first = (MARKETING_ORDER.onboarding as readonly string[]).find(
    (id) => entries.some((e) => e.id === id && e.inProduct)) as
    MarketingArtifactId;
  it("lists an artifact whose gate is open, by its producer", () => {
    const steps = marketingNextSteps([], F);
    const s = steps.find((x) => x.artifact === first)!;
    const e = entries.find((x) => x.id === first)!;
    expect(s).toEqual({ kind: "start", artifact: first, version: 1,
      by: e.producer });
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
      by: s.by === "person" ? "Layla" : s.by, date, level: 1,
      ...(e.signOff === null && approvalOf(e.id) !== "none"
        ? { clientApproval: { name: "F", role: "R", date, proof: "P" } }
        : {}) });
    const by = s.by as never;
    const date = "2026-12-05";
    switch (s.kind) {
      case "client-approve":
        return { kind: s.kind, name: "F", role: "R", date, proof: "P" };
      case "show": return { kind: "show", by, date, level: 1 };
      case "release": return release(date);
      case "submit": return { kind: s.kind, by };
      case "review": return { kind: s.kind, by, verdict: "agree", date,
        scores: marks(s.artifact) };
      case "sign-off": return { kind: s.kind, by, date,
        scores: marks(s.artifact) };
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
    let proposed = 0;
    for (const e of entries) {
      for (const status of statuses) for (const major of [false, true]) {
        for (const clientApproved of [false, true]) for (const approved of
          [false, true]) {
          const reviewedBy = status === "in-review" ? [...e.reviewers] : [];
          const d = doc(e, { status, clientApproved, approved, reviewedBy });
          if (status !== "signed-off" && (clientApproved || approved)) continue;
          for (const s of next(d, { ...F, major })) {
            proposed += 1;
            const r = marketingApplyMove(stateOf(e, d), synth(e, s),
              facts(e, { major }));
            expect(r.ok, `${e.id} ${status} ${s.kind}`).toBe(true);
          }
        }
      }
    }
    expect(proposed).toBeGreaterThan(0);
  });
});

const row = (id: string) => marketingLifecycleRow(id as MarketingArtifactId)!;
const has = (artifact: string, status = "signed-off", version = 1,
  clientApproved = false) =>
  ({ artifact, version, status, clientApproved,
    period: "2026-12-01-31d" }) as MarketingHaveDoc;

describe("version 2 and the roadmap", () => {
  const id = Object.keys(MARKETING_LIFECYCLE).find((x) =>
    row(x).needsV2)! as MarketingArtifactId;
  const v1 = row(id).needs.map((n) => has(n.artifact, "signed-off", 1,
    n.clientApproved === true));
  const v2 = row(id).needsV2!.map((n) => has(n.artifact, "signed-off", 1,
    n.clientApproved === true));
  const mine = (version = 1, status = "signed-off") => has(id, status,
    version);
  const starts = (have: MarketingHaveDoc[]) =>
    marketingNextSteps(have, F).filter((s) => s.kind === "start");
  it("proposes start version 2 when version 1 is signed off", () => {
    const s = starts([...v1, ...v2, mine()]).find((x) => x.artifact === id);
    expect(s).toMatchObject({ kind: "start", version: 2,
      by: entries.find((e) => e.id === id)!.producer });
  });
  it("not before the version-2 needs are met", () => {
    expect(starts([...v1, mine()]).some((x) => x.artifact === id))
      .toBe(false);
  });
  it("not while version 1 is only a draft, nor once v2 exists", () => {
    const all = [...v1, ...v2];
    expect(starts([...all, mine(1, "draft")]).some((x) => x.artifact === id))
      .toBe(false);
    expect(starts([...all, mine(1), mine(2, "draft")])
      .some((x) => x.artifact === id)).toBe(false);
  });
  it("a first start is version 1", () => {
    const s = starts(v1).find((x) => x.artifact === id);
    expect(s?.version).toBe(1);
  });
  it("the reviewer's case opens the roadmap", () => {
    const have = [
      has("client-brief", "released", 1, true),
      has("access-checklist"), has("measurement-plan"),
      has("marketing-strategy", "released", 1, true),
      has("agency-recommendation", "released", 1, true),
      has("budget-allocation"), has("research-dossier"),
    ];
    const first = starts(have).find((s) => s.artifact === "measurement-plan");
    expect(first?.version).toBe(2);
    expect(starts(have).some((s) => s.artifact === "roadmap-90d"))
      .toBe(false);
    const next = starts([...have, has("measurement-plan", "signed-off", 2)]);
    expect(next.some((s) => s.artifact === "roadmap-90d")).toBe(true);
  });
});

describe("required reviewers agree with marketingApplyMove", () => {
  const e = reviewed();
  const d = doc(e, { status: "in-review" });
  it("a named subset is all that is asked", () => {
    const one = [e.reviewers[0]!];
    const s = next(d, { ...F, requiredReviewers: one });
    expect(s.map((x) => x.by)).toEqual(one);
    expect(next({ ...d, reviewedBy: one }, { ...F, requiredReviewers: one })
      .map((x) => x.kind)).toEqual(["sign-off"]);
  });
  it("an empty list goes straight to the sign-off", () => {
    expect(next(d, { ...F, requiredReviewers: [] }).map((x) => x.kind))
      .toEqual(["sign-off"]);
  });
  it("omitted: every catalogue reviewer", () => {
    expect(next(d).map((x) => x.by)).toEqual([...e.reviewers]);
  });
});

describe("the latest live version, in the order of the order data", () => {
  const e = plain();
  const old = doc(e, { status: "released", version: 1 });
  const cur = doc(e, { status: "draft", version: 2 });
  it("uses the latest version whatever the order of have", () => {
    for (const have of [[old, cur], [cur, old]]) {
      expect(marketingNextSteps(have, F).filter((s) => s.kind !== "start"))
        .toEqual([{ kind: "submit", artifact: e.id, version: 2,
          by: e.producer }]);
    }
  });
  it("ignores a superseded version", () => {
    const dead = doc(e, { status: "superseded", version: 3 });
    const s = marketingNextSteps([dead, cur], F)
      .filter((x) => x.kind !== "start");
    expect(s[0]).toMatchObject({ kind: "submit", version: 2 });
  });
  it("document moves follow MARKETING_ORDER", () => {
    const order = Object.values(MARKETING_ORDER).flat() as string[];
    const some = entries.filter((x) => x.signOff !== null)
      .slice(0, 12).reverse();
    const s = marketingNextSteps(some.map((x) => doc(x)), F)
      .filter((x) => x.kind !== "start");
    const idx = s.map((x) => order.indexOf(x.artifact));
    expect(idx).toEqual([...idx].sort((a, b) => a - b));
  });
});
