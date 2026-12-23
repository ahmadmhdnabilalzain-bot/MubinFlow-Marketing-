import { describe, expect, it } from "vitest";
import { MARKETING_LIFECYCLE } from "@payroll/contract";
import type { MarketingArtifactId } from "@payroll/contract";
import { marketingNextSteps } from "../../src/marketing/lifecycle";
import type { MarketingHaveDoc, MarketingNextFacts }
  from "../../src/marketing/lifecycle";
import {
  marketingIsoWeek,
  marketingLifecycleRow as rowOf,
  marketingServiceOf,
} from "../../src/marketing/common";
import { MARKETING_TRIGGER_EVENT_KINDS as MARKETING_EVENT_KINDS }
  from "@payroll/contract";
import {
  MARKETING_SELF_STARTING,
  MARKETING_TRIGGERED,
} from "../../src/marketing/triggers";
import { docOf, entries, facts, FULL, PERIOD, stepsOf, take } from "./e4-kit";

type Id = MarketingArtifactId;
const ids = Object.keys(MARKETING_LIFECYCLE) as Id[];
const inProduct = (id: string) => entries.find((e) => e.id === id)
  ?.inProduct === true;
const triggered = ids.filter((id) => MARKETING_TRIGGERED.includes(
  rowOf(id)!.cadence as never));
const selfStarting = ids.filter((id) => MARKETING_SELF_STARTING.includes(
  rowOf(id)!.cadence as never));
/** A triggered document in scope whose needs are all self-starting. */
const target = triggered.find((id) => inProduct(id)
  && FULL.includes(marketingServiceOf(id) as never)
  && rowOf(id)!.needs.every((n) => selfStarting.includes(n.artifact)))!;
const everything = (): MarketingHaveDoc[] => ids.filter((id) =>
  selfStarting.includes(id)).flatMap((id) => [PERIOD, "2026-11-01-31d"].map(
  (period) => docOf(id, { status: "released", version: 9,
    clientApproved: true, period, key: "2026-W51" })));
const trig = (key: string, over: object = {}) => ({ artifact: target, key,
  period: PERIOD, from: { event: "client-request" }, ...over });
const askFor = (triggers: object[], over: Partial<MarketingNextFacts> = {}) =>
  marketingNextSteps(everything(), facts({ triggers: triggers as never,
    ...over }));
const startsOf = (r: ReturnType<typeof askFor>) => (r.ok ? r.steps : [])
  .filter((s) => s.kind === "start" && s.artifact === target);

describe("cadences", () => {
  it("every cadence in the data is in exactly one list", () => {
    for (const id of ids) {
      const c = rowOf(id)!.cadence as never;
      const a = MARKETING_SELF_STARTING.includes(c);
      const b = MARKETING_TRIGGERED.includes(c);
      expect(a !== b, `${id} ${String(c)}`).toBe(true);
    }
  });
  it("there is a document to test the triggers with", () => {
    expect(target).toBeDefined();
  });
});

describe("a triggered document starts only from a trigger", () => {
  it("no trigger, no start, though its gate is open", () => {
    expect(startsOf(askFor([]))).toEqual([]);
  });
  it("one trigger gives one start, named by its key and period", () => {
    expect(startsOf(askFor([trig("slot-1")]))).toEqual([{ kind: "start",
      artifact: target, version: 1, period: PERIOD, key: "slot-1",
      by: entries.find((e) => e.id === target)!.producer }]);
  });
  it("two triggers give two documents; the same trigger twice, one", () => {
    expect(startsOf(askFor([trig("a"), trig("b")])).map((s) => s.key))
      .toEqual(["a", "b"]);
    expect(startsOf(askFor([trig("a"), trig("a")]))).toHaveLength(1);
    expect(startsOf(askFor([trig("a"), trig("a",
      { period: "2026-11-01-30d" })])))
      .toHaveLength(1);
  });
  it("once made, the trigger is spent; the other still stands", () => {
    const made = [...everything(), docOf(target, { period: PERIOD,
      key: "a" })];
    const r = marketingNextSteps(made, facts({ triggers: [trig("a"),
      trig("b")] as never }));
    expect(startsOf(r).map((s) => s.key)).toEqual(["b"]);
  });
  it("taking the start makes its document, and the list moves on", () => {
    const first = startsOf(askFor([trig("a")]))[0]!;
    const after = marketingNextSteps(take(everything(), first),
      facts({ triggers: [trig("a")] as never }));
    expect(startsOf(after)).toEqual([]);
  });
  it("nothing starts at level 0", () => {
    expect(startsOf(askFor([trig("a")], { level: 0, hold: "no-plan" })))
      .toEqual([]);
  });
  it("the gate still has to be open", () => {
    const r = marketingNextSteps([], facts({ triggers: [trig("a")] as never }));
    expect(r.ok && r.steps.some((s) => s.artifact === target)).toBe(false);
  });
});

describe("a trigger that cannot be answered says why", () => {
  const why = (t: object, over: Partial<MarketingNextFacts> = {}) => {
    const r = askFor([t], over);
    return r.ok ? r.blocked.find((b) => b.key === "z")?.why : undefined;
  };
  it("for a document out of scope", () => {
    expect(why(trig("z"), { scope: ["always"] })).toMatch(/out of scope/);
  });
  it("for a document outside the product", () => {
    const out = entries.find((e) => !e.inProduct && triggered.includes(
      e.id))?.id;
    expect(out).toBeDefined();
    expect(why(trig("z", { artifact: out! }), { scope: [...FULL,
      "agency-only"] })).toMatch(/outside the product/);
  });
  it("for a document that starts by itself", () => {
    expect(why(trig("z", { artifact: selfStarting[0] }))).toMatch(/by itself/);
  });
  it("for an event of no known kind", () => {
    expect(why(trig("z", { from: { event: "made-up" } })))
      .toMatch(/not a known kind/);
    for (const kind of MARKETING_EVENT_KINDS) {
      expect(why(trig("z", { from: { event: kind } }))).toBeUndefined();
    }
  });
  it("for a source document that is not released", () => {
    const from = { document: { artifact: "client-brief", version: 1 } };
    expect(why(trig("z", { from }))).toMatch(/not released/);
    const have = [...everything(), docOf("client-brief",
      { status: "released", version: 1 })];
    const r = marketingNextSteps(have, facts({ triggers: [trig("z",
      { from })] as never }));
    expect(r.ok && r.blocked.some((b) => b.key === "z")).toBe(false);
  });
});

describe("a weekly document starts once each ISO week", () => {
  const weekly = ids.find((id) => rowOf(id)!.cadence === "weekly"
    && inProduct(id) && FULL.includes(marketingServiceOf(id) as never)
    && rowOf(id)!.needs.every((n) => !MARKETING_TRIGGERED.includes(
      rowOf(n.artifact)!.cadence as never)))!;
  const starts = (have: MarketingHaveDoc[], today: string) => stepsOf(have,
    { today }).filter((s) => s.kind === "start" && s.artifact === weekly);
  const base = everything().filter((d) => d.artifact !== weekly);
  it("starts in a week with none, keyed by that week", () => {
    expect(starts(base, "2026-12-16")).toMatchObject([{ period: PERIOD,
      key: marketingIsoWeek("2026-12-16") }]);
  });
  it("not twice in the same week, whatever the day", () => {
    const made = [...base, docOf(weekly, { key: "2026-W51" })];
    for (const day of ["2026-12-14", "2026-12-16", "2026-12-20"]) {
      expect(starts(made, day)).toEqual([]);
    }
  });
  it("again in the next week, even inside the same period", () => {
    const made = [...base, docOf(weekly, { key: "2026-W51" })];
    expect(starts(made, "2026-12-21")).toMatchObject([{ key: "2026-W52" }]);
  });
  it("and a week that crosses the year end is one week", () => {
    expect(marketingIsoWeek("2026-12-31")).toBe(marketingIsoWeek("2027-01-01"));
  });
});
