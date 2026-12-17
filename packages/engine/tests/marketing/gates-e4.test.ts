import { describe, expect, it } from "vitest";
import { MARKETING_LIFECYCLE, MARKETING_SERVICES } from "@payroll/contract";
import type { MarketingArtifactId } from "@payroll/contract";
import { marketingCanStart } from "../../src/marketing/gates";
import type { MarketingHave } from "../../src/marketing/gates";
import {
  marketingCatalogueEntry,
  marketingLifecycleRow,
  marketingServiceOf,
} from "../../src/marketing/common";
import type { MarketingNeed } from "../../src/marketing/common";
import { FULL, PERIOD } from "./e4-kit";

type Id = MarketingArtifactId;
const ids = Object.keys(MARKETING_LIFECYCLE) as Id[];
const row = (id: Id) => marketingLifecycleRow(id)!;
const have = (n: MarketingNeed, over: Partial<MarketingHave> = {}):
  MarketingHave => ({ artifact: n.artifact, version: 9, status: "released",
  clientApproved: true, period: PERIOD, ...over });
const can = (id: Id, h: MarketingHave[], over = {}) =>
  marketingCanStart(id, h, { scope: FULL, period: PERIOD, conditions: [],
    ...over });
/** A document and one need of it whose artifact keeps the cadence. */
const pair = (c: string, status = "signed-off") => {
  for (const id of ids) {
    const n = row(id).needs.find((x) => row(x.artifact).cadence === c
      && x.status === status && x.clientApproved !== true
      && x.version === undefined && marketingServiceOf(x.artifact)
        === "always");
    if (n && marketingServiceOf(id) === "always") return { id, n };
  }
  throw new Error(`no document needs a ${c} one`);
};
/** What exists when every need but the one given is met. */
const others = (p: { id: Id; n: MarketingNeed }) => row(p.id).needs
  .filter((x) => x.artifact !== p.n.artifact).map((x) => have(x));

describe("scope in the gates", () => {
  const id = ids.find((x) => row(x).needs.length > 0
    && marketingServiceOf(x) === "organic-social")!;
  const all = row(id).needs.map((n) => have(n));
  it("a document out of scope cannot start", () => {
    const r = can(id, all, { scope: ["always"] });
    expect(r).toMatchObject({ ok: false, code: "out-of-scope" });
  });
  it("a document of a service in scope can", () => {
    expect(can(id, all).ok).toBe(true);
  });
  it("a document the product does not make cannot start", () => {
    const out = ids.find((x) => x === "proposal" || x === "account-plan")!;
    expect(can(out, [])).toMatchObject({ ok: false, code: "out-of-scope" });
    const wide = MARKETING_SERVICES.map((s) => s.id);
    expect(marketingCanStart(out, [], { scope: wide, period: PERIOD,
      conditions: [] })).toMatchObject({ ok: false,
      code: "not-in-product" });
  });
  it("a need on a document out of scope is no gate", () => {
    const apart = (x: Id, n: MarketingNeed) => {
      const s = marketingServiceOf(n.artifact);
      return s !== marketingServiceOf(x) && s !== "always"
        && s !== "agency-only";
    };
    const gated = ids.find((x) => marketingCatalogueEntry(x)?.inProduct
      && row(x).needs.some((n) => apart(x, n)))!;
    const out = marketingServiceOf(
      row(gated).needs.find((n) => apart(gated, n))!.artifact);
    const rest = row(gated).needs.filter((n) =>
      marketingServiceOf(n.artifact) !== out);
    const scope = FULL.filter((s) => s !== out);
    const h = rest.map((n) => have(n));
    expect(can(gated, h, { scope }).ok).toBe(true);
    expect(can(gated, h).ok).toBe(false);
  });
});

describe("conditional needs in the gates", () => {
  const id = ids.find((x) => (row(x).needsWhen ?? []).some((n) =>
    n.whenId !== undefined && marketingServiceOf(n.artifact) === "always"))!;
  const w = row(id).needsWhen!.find((n) =>
    marketingServiceOf(n.artifact) === "always")!;
  const base = row(id).needs.map((n) => have(n));
  it("is only advice while its id does not hold", () => {
    const r = can(id, base);
    expect(r.ok).toBe(true);
    expect(r.advice.map((a) => a.whenId)).toContain(w.whenId);
  });
  it("is a gate once its id holds", () => {
    const r = can(id, base, { conditions: [w.whenId!] });
    expect(r.ok).toBe(false);
    expect(r.missing.map((m) => m.artifact)).toContain(w.artifact);
    expect(can(id, [...base, have(w)], { conditions: [w.whenId!] }).ok)
      .toBe(true);
  });
  it("the old wording of a condition changes nothing", () => {
    expect(can(id, base, { conditions: [w.when!] }).ok).toBe(true);
  });
});

describe("cadence in the gates", () => {
  const monthly = pair("monthly");
  const weekly = pair("weekly", "draft");
  const quarterly = pair("quarterly");
  const go = (p: { id: Id; n: MarketingNeed }, mine: MarketingHave[],
    period = PERIOD) => marketingCanStart(p.id, [...others(p), ...mine],
    { scope: FULL, period, conditions: [] });
  const at = (p: { n: MarketingNeed }, period: string,
    over: Partial<MarketingHave> = {}) => have(p.n, { period, ...over });
  it("a monthly need is met by the version for the period only", () => {
    expect(go(monthly, [at(monthly, PERIOD)]).ok).toBe(true);
    expect(go(monthly, [at(monthly, "2026-11-01-31d")]).ok).toBe(false);
    expect(go(monthly, [at(monthly, "2027-01-01-31d")]).ok).toBe(false);
  });
  it("a monthly need takes the latest version of the period", () => {
    const old = at(monthly, PERIOD, { version: 1 });
    const draft = at(monthly, PERIOD, { version: 2, status: "draft" });
    expect(go(monthly, [old, draft]).ok).toBe(false);
  });
  it("a weekly need is met by any version inside the period", () => {
    const early = at(weekly, PERIOD, { version: 1 });
    const late = at(weekly, PERIOD, { version: 2, status: "draft" });
    expect(go(weekly, [early, late]).ok).toBe(true);
    expect(go(weekly, [at(weekly, "2026-11-01-31d")]).ok).toBe(false);
  });
  it("a quarterly need is met by a version at most two periods old", () => {
    expect(go(quarterly, [at(quarterly, "2026-10-01-31d")]).ok).toBe(true);
    expect(go(quarterly, [at(quarterly, "2026-09-01-31d")]).ok).toBe(false);
    expect(go(quarterly, [at(quarterly, "2027-01-01-31d")]).ok).toBe(false);
  });
  it("a quarterly need counts across the year end", () => {
    expect(go(quarterly, [at(quarterly, "2026-11-01-31d")],
      "2027-01-01-31d").ok)
      .toBe(true);
    expect(go(quarterly, [at(quarterly, "2026-10-01-31d")],
      "2027-01-01-31d").ok)
      .toBe(false);
  });
  it("a quarterly need takes the latest of the versions in range", () => {
    const old = at(quarterly, "2026-10-01-31d", { version: 3 });
    const draft = at(quarterly, "2026-12-01-31d", { version: 1,
      status: "draft" });
    expect(go(quarterly, [old, draft]).ok).toBe(false);
  });
  it("every cadence of the data is one the gates know", () => {
    const words = new Set(ids.map((id) => row(id).cadence));
    for (const w of words) {
      expect(["once", "on-event", "per-campaign", "weekly", "monthly",
        "quarterly"]).toContain(w);
    }
  });
});

describe("weekly needs", () => {
  // A channel report is a need only where the client runs the channel:
  // the need is conditional, and its id holds.
  const rule = (consumer: Id, need: Id) => {
    const all = [...row(consumer).needs, ...(row(consumer).needsWhen ?? [])];
    const n = all.find((x) => x.artifact === need)!;
    const others = row(consumer).needs.filter((x) => x.artifact !== need)
      .map((x) => have(x, { key: "2026-W51" }));
    return { n, others, held: [(n as { whenId?: string }).whenId ?? ""] };
  };
  const go = (consumer: Id, others: MarketingHave[], mine: MarketingHave[],
    held: string[], week = "2026-W51") => marketingCanStart(consumer,
    [...others, ...mine], { scope: FULL, period: PERIOD, conditions: held,
      week });
  it("a weekly document's need is met by a version of its own week", () => {
    const { n, others, held } =
      rule("performance-report" as Id, "paid-report" as Id);
    const same = have(n, { key: "2026-W51" });
    const other = have(n, { key: "2026-W50" });
    expect(go("performance-report" as Id, others, [same], held).ok)
      .toBe(true);
    expect(go("performance-report" as Id, others, [other], held).ok)
      .toBe(false);
  });
  it("any version of the week counts, not only the newest", () => {
    const { n, others, held } =
      rule("performance-report" as Id, "paid-report" as Id);
    const good = have(n, { key: "2026-W51", version: 1 });
    const newest = have(n, { key: "2026-W51", version: 2, status: "draft" });
    expect(go("performance-report" as Id, others, [good, newest], held).ok)
      .toBe(true);
  });
  it("a monthly document takes any week of the period", () => {
    const { n, others, held } =
      rule("learning-log" as Id, "paid-report" as Id);
    const early = have(n, { key: "2026-W49", version: 1 });
    const late = have(n, { key: "2026-W51", version: 2, status: "draft" });
    expect(go("learning-log" as Id, others, [early, late], held).ok)
      .toBe(true);
    expect(go("learning-log" as Id, others, [have(n, { period: "2026-11-01-30d",
      key: "2026-W49" })], held).ok).toBe(false);
  });
});

describe("the door", () => {
  it("refuses what is not valid, and never throws", () => {
    const o = { scope: FULL, period: PERIOD, conditions: [] };
    for (const bad of [[{}], [{ artifact: "nope" }], "x", null]) {
      expect(marketingCanStart("client-brief", bad as never, o))
        .toMatchObject({ ok: false, code: "invalid-input" });
    }
    expect(marketingCanStart("client-brief", [], { ...o, period: "soon" }))
      .toMatchObject({ ok: false, code: "invalid-input" });
    expect(marketingCanStart("nope" as never, [], o)).toMatchObject({
      ok: false, code: "unknown-artifact" });
  });
});
