import { marketingShowerOf } from "../../src/marketing/shower";
import { describe, expect, it } from "vitest";
import {
  MARKETING_ACTION_CLASSES,
  MARKETING_SCREENS,
} from "@payroll/contract";
import type { MarketingArtifactId } from "@payroll/contract";
import {
  marketingCatalogueEntry as entryOf,
  marketingLifecycleRow as rowOf,
  marketingServiceOf,
} from "../../src/marketing/common";
import { marketingNextSteps } from "../../src/marketing/lifecycle";
import { recordOf } from "./outward-kit";
import { judged } from "./marks";
import { CLIENT, docOf, entries, facts, FULL, PERIOD, stepsOf, TODAY }
  from "./e4-kit";

const rows = (pred: (id: MarketingArtifactId) => boolean) => entries
  .filter((e) => e.inProduct && pred(e.id));
const signed = (id: string, over = {}) => docOf(id,
  { status: "signed-off", ...over });
const standingKinds = (id: MarketingArtifactId) => {
  const producer = entryOf(id)!.producer;
  const waived = rowOf(id)!.waivedBy ?? [];
  return MARKETING_ACTION_CLASSES.filter((c) => c.owner === producer
    && c.standing !== null && c.level2 === "standing"
    && waived.includes(c.standing)).map((c) => c.standing!);
};

describe("a document is moved by an agent or a person on a screen", () => {
  const e = rows((id) => rowOf(id)!.clientApproval === "always"
    && rowOf(id)!.release && entryOf(id)!.signOff !== null
    && entryOf(id)!.approval === null)[0]!;
  it("asks the client on the screen that lists it, or the queue", () => {
    const s = stepsOf([signed(e.id)]).find((x) => x.artifact === e.id)!;
    expect(s).toMatchObject({ kind: "client-approve", by: "client",
      person: "client" });
    const screens = MARKETING_SCREENS as unknown as Record<string,
      { documents?: { artifact: string }[] }>;
    expect(screens[s.screen!]?.documents?.map((d) => d.artifact))
      .toContain(e.id);
  });
  it("then a person releases on the same screen", () => {
    const s = stepsOf([signed(e.id, { clientApproved: true })])
      .find((x) => x.artifact === e.id)!;
    expect(s).toMatchObject({ kind: "release", by: "person",
      person: "client" });
    expect(Object.keys(MARKETING_SCREENS)).toContain(s.screen);
  });
  it("4qp: a document no screen lists is released by its seat, on no "
    + "person's queue", () => {
    const lone = rows((id) => rowOf(id)!.release
      && entryOf(id)!.signOff !== null && entryOf(id)!.approval === null
      && rowOf(id)!.clientApproval === "none"
      && rowOf(id)!.releasedBy === "agent"
      && !Object.values(MARKETING_SCREENS).some((s) =>
        ((s as { documents?: { artifact: string }[] }).documents ?? [])
          .some((d) => d.artifact === id)))[0]!;
    const s = stepsOf([signed(lone.id)]).find((x) =>
      x.artifact === lone.id);
    expect(s).toMatchObject({ kind: "release",
      by: rowOf(lone.id)!.releaseSeat });
    expect(s?.screen).toBeUndefined();
  });
});

describe("a standing release waives the client's approval", () => {
  const id = rows((x) => rowOf(x)!.clientApproval === "unless-standing"
    && entryOf(x)!.signOff !== null
    && standingKinds(x).length > 0)[0]!.id;
  const kind = standingKinds(id)[0]!;
  const rec = (over: object = {}) => recordOf(kind, { id: "rec-1", ...over });
  const stepFor = (standing: object[], level: 0 | 1 | 2 = 2) =>
    stepsOf([signed(id)], { level, standing }).find((x) =>
      x.artifact === id)!;
  it("a live record at the level lets a person release at once", () => {
    expect(stepFor([rec()])).toMatchObject({ kind: "release",
      standing: "rec-1" });
  });
  it.each([
    ["ended", { status: "ended" }], ["revoked", { status: "revoked" }],
    ["not started", { start: "2026-12-21", end: "2027-01-01" }],
    ["lapsed", { start: "2026-01-01", end: "2026-12-19" }],
    ["another client's", { client: "someone-else" }],
  ])("a record that is %s does not", (_n, over) => {
    expect(stepFor([rec(over)])).toMatchObject({ kind: "client-approve" });
  });
  it("is judged on the client's own date", () => {
    const edge = [rec({ end: TODAY })];
    expect(stepFor(edge).kind).toBe("release");
    const next = stepsOf([signed(id)], { standing: edge,
      today: "2026-12-21" }).find((x) => x.artifact === id)!;
    expect(next.kind).toBe("client-approve");
  });
  it("a level above the record's does not", () => {
    expect(stepFor([rec({ level: 2 })], 1).kind).toBe("client-approve");
  });
  it("level 0 proposes no release, and says what it waits for", () => {
    const r = marketingNextSteps([signed(id)], facts({ level: 0,
      hold: "paused", standing: [rec()] }));
    expect(r.ok && r.steps).toEqual([]);
    expect(r.ok && r.blocked).toMatchObject([{ artifact: id,
      why: expect.stringContaining("paused") }]);
  });
  it("no records: the client approves, as for any `always` document", () => {
    expect(stepFor([])).toMatchObject({ kind: "client-approve" });
  });
  it("an approval already given needs no record", () => {
    const s = stepsOf([signed(id, { clientApproved: true })])
      .find((x) => x.artifact === id)!;
    expect(s).toMatchObject({ kind: "release" });
    expect(s.standing).toBeUndefined();
  });
});

describe("a report shown to the client is released by being shown", () => {
  const show = rows((id) => rowOf(id)!.releasedBy === "show");
  it("there are such documents", () => {
    expect(show.length).toBeGreaterThan(0);
  });
  it.each(show.map((e) => [e.id, marketingShowerOf(e)]))(
    "%s: its shower shows it once signed off", (id, producer) => {
      const e = entryOf(id as MarketingArtifactId)!;
      const have = e.signOff === null
        ? { ...docOf(id!), passed: true, reviewedBy: judged(id!, "")
            .map((r) => r.by) } : signed(id!);
      const s = stepsOf([have]).filter((x) => x.artifact === id);
      expect(s).toEqual([{ kind: "show", artifact: id, version: 1,
        period: PERIOD, by: producer }]);
    });
  it("a released one is done", () => {
    const id = show[0]!.id;
    expect(stepsOf([docOf(id, { status: "released" })])
      .filter((x) => x.artifact === id)).toEqual([]);
  });
});

describe("level 0", () => {
  const have = [signed("budget-allocation"), docOf("client-brief",
    { status: "changes-requested" })];
  it("starts nothing new", () => {
    expect(stepsOf([], { level: 0 })).toEqual([]);
    expect(stepsOf([], { level: 1 }).some((s) => s.kind === "start"))
      .toBe(true);
    expect(stepsOf(have, { level: 0 }).some((s) => s.kind === "start"))
      .toBe(false);
  });
  it("a plan document shown for approval can still be approved", () => {
    const s = stepsOf(have, { level: 0, hold: "no-plan" }).filter((x) =>
      x.artifact === "budget-allocation");
    expect(s).toMatchObject([{ kind: "client-approve" }]);
  });
  it("drafting that is under way carries on", () => {
    expect(stepsOf(have, { level: 0 }).some((s) => s.kind === "submit"))
      .toBe(true);
  });
});

describe("scope and the product in the next steps", () => {
  const organic = rows((id) => marketingServiceOf(id)
    === "organic-social")[0]!.id;
  it("starts nothing out of scope, moves nothing out of scope", () => {
    const small = FULL.filter((x) => x !== "organic-social");
    const have = [docOf(organic), docOf(organic, { version: 2 })];
    expect(stepsOf(have, { scope: small }).filter((s) =>
      marketingServiceOf(s.artifact) === "organic-social")).toEqual([]);
    expect(stepsOf(have).some((s) => s.artifact === organic)).toBe(true);
  });
  it("never proposes a document the product does not make", () => {
    const out: string[] = entries.filter((e) => !e.inProduct)
      .map((e) => e.id);
    const all = stepsOf(out.map((id) => docOf(id)), { scope: [...FULL,
      "agency-only"] });
    expect(all.filter((s) => out.includes(s.artifact))).toEqual([]);
  });
  it("is the same list for the same input", () => {
    const have = [signed("budget-allocation"), docOf(organic)];
    expect(stepsOf(have)).toEqual(stepsOf(have));
  });
  it("a start is for the period given, a new period starts again", () => {
    const monthly = rows((id) => rowOf(id)!.cadence === "monthly"
      && marketingServiceOf(id) === "always"
      && rowOf(id)!.needs.every((n) => marketingServiceOf(n.artifact)
        === "always"))[0]!.id;
    const needs = rowOf(monthly)!.needs.flatMap((n) => [PERIOD,
      "2027-01-01-31d"]
      .map((period) => docOf(n.artifact, { status: "released", version: 9,
        clientApproved: true, period })));
    const there = [...needs, docOf(monthly, { status: "released" })];
    const again = (period: string) => stepsOf(there, { period })
      .some((s) => s.kind === "start" && s.artifact === monthly);
    expect(again(PERIOD)).toBe(false);
    expect(again("2027-01-01-31d")).toBe(true);
  });
});

describe("the door", () => {
  it("refuses input that is not valid, and never throws", () => {
    for (const bad of [null, {}, [], 7]) {
      expect(() => marketingNextSteps(bad as never, bad as never))
        .not.toThrow();
    }
    expect(marketingNextSteps([{ artifact: "nope" }] as never,
      { client: CLIENT } as never)).toMatchObject({ ok: false,
      code: "invalid-input" });
  });
});
