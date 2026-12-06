import { describe, expect, it } from "vitest";
import {
  MARKETING_ACTION_CLASSES,
  MARKETING_ARTIFACTS,
  MARKETING_STANDING_RELEASES,
  MarketingAgentId,
  MarketingNeverId,
} from "@payroll/contract";
import { marketingIsMajor } from "../../src/marketing/major";
import { marketingLifecycleRow } from "../../src/marketing/common";
import { LEVEL_1_ADAPTATIONS } from "./walkthrough-adapt";
import { WalkRefusal, dayOf } from "./walkthrough-kit";
import type { Alter, Id, Settings } from "./walkthrough-kit";
import { walk } from "./walkthrough-run";
import type { Walk } from "./walkthrough-run";
import { classOf, decide, recordOf } from "./walkthrough-standing";

const major = (regulated: boolean) => marketingIsMajor({ firstStrategy: true,
  changesPositioning: false, budgetChange: 0, regulatedSector: regulated,
  largestAccount: false });

const settings = (level: 0 | 1 | 2, alter?: Alter): Settings => ({
  client: "walk-client", level, major: major(level === 1),
  ...(level === 1 ? { adapt: LEVEL_1_ADAPTATIONS } : {}),
  ...(alter ? { alter } : {}) });

const row = (id: string) => marketingLifecycleRow(id as Id);
const pick = (pred: (id: Id) => boolean): Id =>
  MARKETING_ARTIFACTS.find((a) => pred(a.id))?.id as Id;

function expectFinished(w: Walk) {
  const current = new Map(w.docs.map((d) => [d.envelope.artifact, d]));
  expect(current.size)
    .toBe(MARKETING_ARTIFACTS.filter((a) => a.inProduct).length);
  for (const e of MARKETING_ARTIFACTS.filter((a) => a.inProduct)) {
    const r = row(e.id);
    const docs = w.docs.filter((d) => d.envelope.artifact === e.id);
    const last = docs.sort((a, b) =>
      b.envelope.version - a.envelope.version)[0];
    const want = r?.release ? "released"
      : e.signOff === null ? "draft" : "signed-off";
    expect(last?.envelope.status, e.id).toBe(want);
  }
}

function once<T>(make: () => T): () => T {
  let v: T | undefined;
  return () => (v ??= make());
}

describe("walk: regulated, level 1", () => {
  const walked = once(() => walk(settings(1)));
  it("walks every artifact, the measurement plan twice", () => {
    const w = walked();
    expectFinished(w);
    expect(w.docs.length).toBe(MARKETING_ARTIFACTS.filter((a) => a.inProduct)
      .length + 1);
    expect(w.moves).toBeGreaterThan(40);
  });
  it("is refused at level 1 without the adaptation", () => {
    const bare = { ...settings(1), adapt: [] };
    expect(() => walk(bare)).toThrow(WalkRefusal);
    try { walk(bare); } catch (e) {
      expect(e).toMatchObject({ artifact: "community-rules",
        step: "release: parse", code: "schema" });
    }
  });
  it("lets a standing release carry the owner's class", () => {
    const w = walked();
    const based = ["content-calendar", "lifecycle-map"];
    const kinds = MARKETING_STANDING_RELEASES
      .filter((k) => k.basedOn !== null && based.includes(k.basedOn));
    expect(kinds.length).toBe(2);
    for (const kind of kinds) {
      const c = classOf(kind, "level1");
      expect(c, kind.id).toBeDefined();
      if (!c) continue;
      const today = dayOf(w.day + 1);
      const rec = recordOf(kind, w.docs, "walk-client", w.day);
      const ask = { client: "walk-client", today };
      expect(decide(c, { ...ask, level: 1 }, { record: rec }))
        .toEqual({ ok: true, basis: "standing" });
      expect(decide(c, { ...ask, level: 0 }, { record: rec }).ok).toBe(false);
      const ended = { ...rec, status: "ended" as const };
      expect(decide(c, { ...ask, level: 1 }, { record: ended }))
        .toMatchObject({ ok: false, code: "record-not-active" });
      expect(decide(c, { ...ask, level: 1 })).toMatchObject({ ok: false });
    }
  });
  it("keeps protective classes with their owner", () => {
    const w = walked();
    const c = MARKETING_ACTION_CLASSES.find((x) => x.kind === "protective");
    expect(c).toBeDefined();
    if (!c) return;
    const ask = { client: "walk-client", level: 1 as const,
      today: dayOf(w.day + 1) };
    expect(decide(c, ask)).toEqual({ ok: true, basis: "protective" });
    const other = MarketingAgentId.options.find((a) => a !== c.owner);
    expect(decide(c, ask, { agent: other as typeof c.owner }))
      .toMatchObject({ ok: false, code: "not-owner" });
  });
  // No paid class has a standing cell at level 1 (standing starts at
  // level 2), so the spend-cap proof is in the level-2 scenario below.
  it("needs a person for paid actions at level 1", () => {
    const w = walked();
    const paid = MARKETING_ACTION_CLASSES.filter((c) => c.kind === "paid"
      && c.level1 === "person");
    expect(paid.length).toBeGreaterThan(0);
    for (const c of paid) {
      const ask = { client: "walk-client", level: 1 as const,
        today: dayOf(w.day + 1) };
      expect(decide(c, ask, { amount: "10.00" }).ok, c.id).toBe(false);
    }
  });
});

describe("walk: not regulated, level 2", () => {
  const walked = once(() => walk(settings(2)));
  it("walks every artifact with the approval needed", () => {
    const w = walked();
    expectFinished(w);
    expect(w.docs.some((d) => d.envelope.approval)).toBe(true);
  });
  const kindOf = (w: Walk) => MARKETING_STANDING_RELEASES.find((k) =>
    classOf(k, "level2") && !classOf(k, "level1") && (k.basedOn === null
    || w.docs.some((d) => d.envelope.artifact === k.basedOn)));
  it("refuses a standing cell with no record, allows it with one", () => {
    const w = walked();
    const kind = kindOf(w);
    expect(kind).toBeDefined();
    if (!kind) return;
    const c = classOf(kind, "level2");
    if (!c) return;
    const ask = { client: "walk-client", level: 2 as const,
      today: dayOf(w.day + 1) };
    const rec = recordOf(kind, w.docs, "walk-client", w.day);
    expect(decide(c, ask)).toMatchObject({ ok: false, code: "no-record" });
    expect(decide(c, ask, { record: rec }))
      .toEqual({ ok: true, basis: "standing" });
    const flag = MarketingNeverId.options[0] as MarketingNeverId;
    expect(decide(c, ask, { record: rec, flags: [flag] }))
      .toMatchObject({ ok: false, code: "flagged" });
  });
  it("refuses a paid class above its cap", () => {
    const w = walked();
    const paid = MARKETING_STANDING_RELEASES.find((k) =>
      classOf(k, "level2")?.kind === "paid" && k.id === "released-paid-plan"
      && (k.basedOn === null
        || w.docs.some((d) => d.envelope.artifact === k.basedOn)));
    expect(paid).toBeDefined();
    if (!paid) return;
    const c = classOf(paid, "level2");
    if (!c) return;
    const rec = recordOf(paid, w.docs, "walk-client", w.day,
      { limits: { perActionCap: "100.00", budgetCap: "900.00" } });
    const ask = { client: "walk-client", level: 2 as const,
      today: dayOf(w.day + 1) };
    expect(decide(c, ask, { record: rec, amount: "100.00" }).ok).toBe(true);
    expect(decide(c, ask, { record: rec, amount: "100.01" }))
      .toMatchObject({ ok: false, code: "spend-above-limit" });
  });
});

describe("the walk fails when one step is altered", () => {
  const fails = (alter: Alter) => {
    try { walk(settings(2, alter)); } catch (e) {
      expect(e).toBeInstanceOf(WalkRefusal);
      return e as WalkRefusal;
    }
    throw new Error("the walk passed");
  };
  const signed = pick((id) => MARKETING_ARTIFACTS.find((a) => a.id === id)
    ?.signOff != null);
  const needing = pick((id) => row(id)?.clientApproval === "always"
    && row(id)?.release === true
    && MARKETING_ARTIFACTS.find((a) => a.id === id)?.signOff != null);
  const reviewed = pick((id) => (MARKETING_ARTIFACTS.find((a) => a.id === id)
    ?.reviewers.length ?? 0) > 0);
  const gated = pick((id) => MARKETING_ARTIFACTS.some((a) =>
    a.id === id && a.inProduct)
    && MARKETING_ARTIFACTS.some((a) => a.id === row(id)?.needs[0]?.artifact
      && a.inProduct));
  it("skips a signer", () => {
    expect(fails({ skipSignOff: signed }).artifact).toBe(signed);
  });
  it("skips a client approval that is needed", () => {
    expect(fails({ skipClientApproval: needing }))
      .toMatchObject({ artifact: needing, code: "client-approval-missing" });
  });
  it("removes a need from what exists", () => {
    const need = row(gated)?.needs[0]?.artifact as Id;
    expect(fails({ dropNeed: { artifact: gated, need } }).code)
      .toBe("needs-missing");
  });
  it("lets a reviewer review who is not in the catalogue", () => {
    expect(fails({ outsiderReview: reviewed }))
      .toMatchObject({ artifact: reviewed, code: "not-reviewer" });
  });
});
