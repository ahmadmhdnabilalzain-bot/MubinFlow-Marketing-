import { describe, expect, it } from "vitest";
import { MARKETING_LIFECYCLE, MarketingServiceId } from "@payroll/contract";
import type { MarketingArtifactId } from "@payroll/contract";
import { marketingCanStart as start } from "../../src/marketing/gates";
import type { MarketingStartOptions } from "../../src/marketing/gates";
import type { MarketingHave } from "../../src/marketing/gates";
import { marketingLifecycleRow } from "../../src/marketing/common";
import type { MarketingNeed } from "../../src/marketing/common";

const SCOPE = MarketingServiceId.options.filter((x) => x !== "agency-only");
const marketingCanStart = (id: MarketingArtifactId,
  have: readonly MarketingHave[], o: Partial<MarketingStartOptions> = {}) =>
  start(id, have, { scope: SCOPE, period: "2026-12-01-31d", conditions: [],
    order: "acme-job-1",
    orders: [{ id: "acme-job-1", paid: true }], ...o });

const ids = Object.keys(MARKETING_LIFECYCLE) as MarketingArtifactId[];
const row = (id: MarketingArtifactId) => marketingLifecycleRow(id)!;
const found = (pred: (id: MarketingArtifactId) => boolean) =>
  ids.find(pred)!;
const hasNeed = (pred: (n: MarketingNeed) => boolean) =>
  found((id) => row(id).needs.some(pred));

/** What exists when every need is met (signed off, approved, v9). */
const meeting = (needs: readonly MarketingNeed[]): MarketingHave[] =>
  needs.map((n) => ({ artifact: n.artifact, version: 9,
    status: "signed-off", clientApproved: true, period: "2026-12-01-31d" }));
const change = (have: MarketingHave[], a: string,
  patch: Partial<MarketingHave>) =>
  have.map((h) => (h.artifact === a ? { ...h, ...patch } : h));
const without = (have: MarketingHave[], a: string) =>
  have.filter((h) => h.artifact !== a);

describe("marketingCanStart: signed-off needs", () => {
  const id = hasNeed((n) => n.status === "signed-off");
  const need = row(id).needs.find((n) => n.status === "signed-off")!;
  const ok = meeting(row(id).needs);
  it("is ok when every need is signed off", () => {
    expect(marketingCanStart(id, ok).ok).toBe(true);
  });
  it("accepts released for a signed-off need", () => {
    const have = change(ok, need.artifact, { status: "released" });
    expect(marketingCanStart(id, have).ok).toBe(true);
  });
  it.each(["draft", "in-review", "changes-requested"] as const)(
    "refuses %s and says what is there", (status) => {
      const r = marketingCanStart(id, change(ok, need.artifact, { status }));
      expect(r.ok).toBe(false);
      expect(r.code).toBe("needs-missing");
      expect(r.missing[0]).toMatchObject({ artifact: need.artifact,
        needed: "signed-off", there: { status } });
    });
  it("refuses a need that does not exist at all", () => {
    const r = marketingCanStart(id, without(ok, need.artifact));
    expect(r.ok).toBe(false);
    expect(r.missing[0]?.there).toBeNull();
  });
});

describe("marketingCanStart: draft needs", () => {
  const id = hasNeed((n) => n.status === "draft");
  const need = row(id).needs.find((n) => n.status === "draft")!;
  const ok = meeting(row(id).needs);
  it.each(["draft", "in-review", "changes-requested", "signed-off",
    "released"] as const)("is met by %s", (status) => {
    const have = change(ok, need.artifact, { status });
    expect(marketingCanStart(id, have).ok).toBe(true);
  });
  it("is not met when the artifact does not exist", () => {
    expect(marketingCanStart(id, without(ok, need.artifact)).ok)
      .toBe(false);
  });
});

describe("marketingCanStart: client approval", () => {
  const id: MarketingArtifactId = "rough-cut";
  const need = row(id).needs.find((n) => n.clientApproved === true)!;
  const ok = meeting(row(id).needs);
  it("needs the client approval when the row asks for it", () => {
    const have = change(ok, need.artifact, { clientApproved: false });
    const r = marketingCanStart(id, have);
    expect(r.ok).toBe(false);
    expect(r.missing[0]).toMatchObject({ clientApproved: true });
    expect(marketingCanStart(id, ok).ok).toBe(true);
  });
  it("does not ask for it when the row does not", () => {
    const other = hasNeed((n) => n.clientApproved !== true);
    const need2 = row(other).needs.find((n) => n.clientApproved !== true)!;
    const have = change(meeting(row(other).needs), need2.artifact,
      { clientApproved: false });
    expect(marketingCanStart(other, have).ok).toBe(true);
  });
});

describe("marketingCanStart: versions", () => {
  const id = hasNeed((n) => n.version === "v2");
  const need = row(id).needs.find((n) => n.version === "v2")!;
  const ok = meeting(row(id).needs);
  it("needs the version asked or a later one", () => {
    const at = (version: number) => change(ok, need.artifact, { version });
    expect(marketingCanStart(id, at(1)).ok).toBe(false);
    expect(marketingCanStart(id, at(2)).ok).toBe(true);
    expect(marketingCanStart(id, at(3)).ok).toBe(true);
  });
  it("reports the version it needs", () => {
    const r = marketingCanStart(id, change(ok, need.artifact,
      { version: 1 }));
    expect(r.missing[0]).toMatchObject({ version: 2 });
  });
});

describe("marketingCanStart: version 2 rows", () => {
  const id = found((x) => row(x).needsV2 !== undefined);
  const v1 = meeting(row(id).needs);
  const extra = meeting(row(id).needsV2!);
  it("version 1 does not ask for the version 2 rows", () => {
    expect(marketingCanStart(id, v1).ok).toBe(true);
    expect(marketingCanStart(id, v1, { version: 1 }).ok).toBe(true);
  });
  it("version 2 adds its rows", () => {
    const need = row(id).needsV2![0]!;
    const base = v1.filter((h) => h.artifact !== need.artifact);
    const r = marketingCanStart(id, base, { version: 2 });
    expect(r.ok).toBe(false);
    expect(r.missing.map((m) => m.artifact)).toContain(need.artifact);
    expect(marketingCanStart(id, [...base, ...extra], { version: 2 }).ok)
      .toBe(true);
  });
});

describe("marketingCanStart: conditions", () => {
  const id = found((x) => row(x).needsWhen !== undefined);
  const w = row(id).needsWhen![0]!;
  const ok = meeting(row(id).needs);
  it("a row whose condition is not declared is advice only", () => {
    const r = marketingCanStart(id, ok);
    expect(r.ok).toBe(true);
    expect(r.advice.map((a) => a.whenId)).toContain(w.whenId);
  });
  it("a declared condition makes the row a gate", () => {
    const opts = { conditions: [w.whenId!] };
    const r = marketingCanStart(id, ok, opts);
    expect(r.ok).toBe(false);
    expect(r.advice.map((a) => a.whenId)).not.toContain(w.whenId);
    expect(marketingCanStart(id, [...ok, ...meeting([w])], opts).ok)
      .toBe(true);
  });
  it("an unrelated condition changes nothing", () => {
    const r = marketingCanStart(id, ok, { conditions: ["something else"] });
    expect(r.ok).toBe(true);
  });
});

describe("marketingCanStart: unknown artifact", () => {
  it("refuses an artifact without a lifecycle row", () => {
    const r = marketingCanStart("nope" as MarketingArtifactId, []);
    expect(r.ok).toBe(false);
    expect(r.code).toBe("unknown-artifact");
  });
});

describe("marketingCanStart: the latest live version", () => {
  const id = hasNeed((n) => n.version === "v2");
  const need = row(id).needs.find((n) => n.version === "v2")!;
  const ok = meeting(row(id).needs);
  const mine = (over: Partial<MarketingHave>): MarketingHave =>
    ({ artifact: need.artifact, version: 1, status: "signed-off",
      clientApproved: true, period: "2026-12-01-31d", ...over });
  const others = ok.filter((h) => h.artifact !== need.artifact);
  it("takes the highest version whatever the order", () => {
    const a = mine({ version: 1 });
    const b = mine({ version: 2 });
    expect(marketingCanStart(id, [...others, a, b]).ok).toBe(true);
    expect(marketingCanStart(id, [...others, b, a]).ok).toBe(true);
  });
  it("skips a superseded version", () => {
    const live = mine({ version: 1 });
    const dead = mine({ version: 2, status: "superseded" });
    expect(marketingCanStart(id, [...others, live, dead]).ok).toBe(false);
    expect(marketingCanStart(id, [...others, dead, live]).ok).toBe(false);
  });
  it("a draft latest version hides a signed-off earlier one", () => {
    const r = marketingCanStart(id, [...others, mine({ version: 2 }),
      mine({ version: 3, status: "draft" })]);
    expect(r.ok).toBe(false);
  });
});
