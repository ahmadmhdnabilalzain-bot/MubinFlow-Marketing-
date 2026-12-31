import { marketingShowerOf } from "../../src/marketing/shower";
import { describe, expect, it } from "vitest";
import {
  MARKETING_LIFECYCLE,
  MarketingPause,
  MarketingServiceId,
} from "@payroll/contract";
import type { MarketingArtifactId } from "@payroll/contract";
import { marketingPeriodShift } from "@payroll/contract";
import {
  marketingIsoWeek,
  marketingLifecycleRow as rowOf,
  marketingPlanClosure,
  marketingServiceOf,
  marketingWeekThursday,
} from "../../src/marketing/common";
import { marketingNextSteps } from "../../src/marketing/lifecycle";
import type { MarketingHaveDoc, MarketingNextFacts }
  from "../../src/marketing/lifecycle";
import { guard as timed } from "../../../contract/tests/support/speed";
import { MARKETING_TRIGGERED } from "../../src/marketing/triggers";
import {
  docOf, entries, facts, FULL, heldFor, PERIOD, stepsOf, take,
} from "./e4-kit";

type Id = MarketingArtifactId;
const ids = Object.keys(MARKETING_LIFECYCLE) as Id[];
const ask = (have: MarketingHaveDoc[],
  over: Partial<MarketingNextFacts> = {}) =>
  marketingNextSteps(have, facts(over));
const blockedOf = (r: ReturnType<typeof ask>) => (r.ok ? r.blocked : []);

describe("1. a show step is an agent's, and waits when out of scope", () => {
  const shown = entries.filter((e) => e.inProduct
    && rowOf(e.id)?.releasedBy === "show");
  it.each(shown.map((e) => [e.id]))("%s", (id) => {
    const e = entries.find((x) => x.id === id)!;
    const service = marketingServiceOf(e.id)!;
    const have = [docOf(e.id, e.signOff === null ? {}
      : { status: "signed-off" })];
    const away = FULL.filter((s) => s !== service);
    const r = ask(have, { scope: away });
    const mine = r.ok ? r.steps.filter((s) => s.artifact === id) : [];
    if (service === "always") return; // always cannot leave scope
    expect(mine).toEqual([]);
    expect(blockedOf(r)).toMatchObject([{ artifact: id,
      why: expect.stringMatching(/out of scope.*show by/) }]);
    const inScope = ask(have);
    expect(inScope.ok && inScope.steps.filter((s) => s.artifact === id))
      .toMatchObject([{ kind: "show", by: marketingShowerOf(e) }]);
  });
  it("a service that can leave is among them", () => {
    expect(shown.some((e) => marketingServiceOf(e.id) !== "always"))
      .toBe(true);
  });
  it("a document of `always` shown with an empty scope also waits", () => {
    const id = shown.find((e) => marketingServiceOf(e.id) === "always")!;
    const r = ask([docOf(id.id, id.signOff === null ? {}
      : { status: "signed-off" })], { scope: [] });
    expect(r.ok && r.steps.filter((s) => s.artifact === id.id)).toEqual([]);
    expect(blockedOf(r)[0]?.why).toMatch(/out of scope/);
  });
});

describe("3. a weekly document is made once a week", () => {
  const weekly = "task-log" as Id;
  it("it has no needs, so it starts by itself", () => {
    expect(rowOf(weekly)!.cadence).toBe("weekly");
    expect(rowOf(weekly)!.needs).toEqual([]);
  });
  it("the week is filed under the period that holds its Thursday", () => {
    expect(marketingWeekThursday("2026-11-30")).toBe("2026-12-03");
    expect(marketingWeekThursday("2025-12-29")).toBe("2026-01-01");
    expect(marketingWeekThursday("2027-01-03")).toBe("2026-12-31");
    expect(marketingWeekThursday("2026-12-16")).toBe("2026-12-17");
  });
  it("a week whose Thursday is outside the period is left out", () => {
    const period = "2026-12-01-31d";
    const mon = (today: string) => stepsOf([], { today, period,
      scope: ["always"], level: 1 }).filter((s) => s.kind === "start"
      && s.artifact === weekly);
    expect(mon("2026-12-16")).toHaveLength(1);
    expect(mon("2026-11-26")).toHaveLength(0);
    expect(mon("2027-01-04")).toHaveLength(0);
  });
  it("one start for each artifact and week, every day of 2020 to 2030", () => {
    let have: MarketingHaveDoc[] = [];
    const seen = new Set<string>();
    const start = Date.UTC(2020, 0, 1);
    for (let t = start; t < Date.UTC(2031, 0, 1); t += 86_400_000) {
      const day = new Date(t).toISOString().slice(0, 10);
      const period = `${day.slice(0, 4)}-01-01-366d`;
      const steps = stepsOf(have, { today: day, period,
        scope: ["always"], level: 1 }).filter((s) => s.kind === "start"
        && s.artifact === weekly);
      expect(steps.length).toBeLessThanOrEqual(1);
      for (const s of steps) {
        const id = `${s.artifact}/${s.key}`;
        expect(seen.has(id), `${day} ${id}`).toBe(false);
        seen.add(id);
        expect(s.key).toBe(marketingIsoWeek(day));
        expect(s.period).toBe(period);
        have = take(have, s);
      }
    }
    expect(seen.size).toBeGreaterThan(570);
  }, 120_000);
});

describe("4. with no plan, the client steps open for the closure", () => {
  const hold = { level: 0 as const, hold: "no-plan" as const,
    conditions: heldFor(FULL) };
  const closure = marketingPlanClosure({ scope: FULL,
    conditions: hold.conditions });
  const kinds = (id: string, status: string, over = {}) => {
    const r = ask([docOf(id, { status: status as never, ...over })], hold);
    return r.ok ? r.steps.filter((s) => s.artifact === id
      && s.kind !== "start").map((s) => s.kind) : [];
  };
  it("the brief is approved by the client, the checklist released", () => {
    expect(kinds("client-brief", "signed-off")).toEqual(["client-approve"]);
    // its one approval: nothing releases it after
    expect(kinds("client-brief", "signed-off", { clientApproved: true }))
      .toEqual([]);
    expect(kinds("access-checklist", "signed-off")).toEqual(["release"]);
  });
  it("not so a document outside the closure", () => {
    const out = entries.find((e) => e.inProduct && !closure.has(e.id)
      && e.signOff !== null && rowOf(e.id)!.release
      && rowOf(e.id)!.clientApproval === "always"
      && FULL.includes(marketingServiceOf(e.id) as never))!;
    expect(kinds(out.id, "signed-off")).toEqual([]);
  });
  it("paused keeps them closed", () => {
    const r = ask([docOf("client-brief", { status: "signed-off" })],
      { ...hold, hold: "paused" });
    expect(r.ok && r.steps).toEqual([]);
  });
});

describe("5. the document a trigger names", () => {
  const target = ids.find((id) => (MARKETING_TRIGGERED as readonly string[])
    .includes(rowOf(id)!.cadence as string) && rowOf(id)!.needs.length === 0
    && entries.find((e) => e.id === id)!.inProduct
    && FULL.includes(marketingServiceOf(id) as never))!;
  const from = (artifact = "client-brief", version = 1) => ({
    document: { artifact, version } });
  const trig = (over: object = {}) => ({ artifact: target, key: "k",
    period: PERIOD, from: from(), ...over });
  const run = (have: MarketingHaveDoc[], t: object) => ask(have,
    { triggers: [t] as never });
  const started = (r: ReturnType<typeof ask>) => r.ok
    && r.steps.some((s) => s.kind === "start" && s.artifact === target);
  const brief = (period: string) => docOf("client-brief",
    { status: "released", period });
  it("there is a target", () => expect(target).toBeDefined());
  it("a once-only document called for from this period or earlier", () => {
    expect(started(run([brief(PERIOD)], trig()))).toBe(true);
  });
  const periodic = ids.find((id) => rowOf(id)!.cadence === "monthly"
    && rowOf(id)!.needs.every((n) => rowOf(n.artifact)!.cadence === "once")
    && FULL.includes(marketingServiceOf(id) as never)
    && entries.find((e) => e.id === id)!.inProduct)!;
  const needsOf = (id: Id) => rowOf(id)!.needs.map((n) => docOf(n.artifact,
    { status: "released", clientApproved: true, version: 9 }));
  const call = (period: string, version = 1) => run([...needsOf(periodic),
    docOf(periodic, { status: "released", period }), docOf("client-brief")],
  trig({ from: from(periodic, version) }));
  const last = marketingPeriodShift(PERIOD, -1)!;
  const older = marketingPeriodShift(PERIOD, -2)!;
  const later = marketingPeriodShift(PERIOD, 1)!;
  it("a periodic document of this period or the last may call", () => {
    expect(started(call(PERIOD))).toBe(true);
    expect(started(call(last))).toBe(true);
  });
  it("never a later one, nor an older one", () => {
    expect(started(call(later))).toBe(false);
    expect(started(call(older))).toBe(false);
    expect(blockedOf(call(older))[0]?.why)
      .toMatch(/not released for/);
  });
  it("a trigger for another period than the facts' is blocked", () => {
    const r = run([brief(PERIOD)], trig({ period: "2026-11-01-30d" }));
    expect(started(r)).toBe(false);
    expect(blockedOf(r)[0]?.why).toMatch(/not for this period/);
  });
  it("a trigger may not name a document of its own artifact", () => {
    const r = run([docOf(target, { status: "released" })],
      trig({ from: from(target) }));
    expect(started(r)).toBe(false);
    expect(blockedOf(r)[0]?.why).toMatch(/own kind/);
  });
});

describe("6. every trigger is answered, one by one", () => {
  const target = ids.find((id) => (MARKETING_TRIGGERED as readonly string[])
    .includes(rowOf(id)!.cadence as string) && rowOf(id)!.needs.length === 0
    && entries.find((e) => e.id === id)!.inProduct
    && FULL.includes(marketingServiceOf(id) as never))!;
  const good = (key: string) => ({ artifact: target, key, period: PERIOD,
    from: { event: "client-request" } });
  it("a malformed trigger is blocked by place; the rest are answered", () => {
    const r = ask([], { triggers: [good("a"), { nonsense: 1 }, null,
      good("b")] as never });
    expect(r.ok && r.steps.filter((s) => s.kind === "start"
      && s.artifact === target).map((s) => s.key)).toEqual(["a", "b"]);
    expect(blockedOf(r).map((b) => b.trigger)).toEqual([1, 2]);
    expect(blockedOf(r)[0]?.why).toMatch(/Trigger 2 does not read/);
  });
  it("one that already exists is said to be made", () => {
    const r = ask([docOf(target, { key: "a" })],
      { triggers: [good("a")] as never });
    expect(blockedOf(r)).toMatchObject([{ trigger: 0, why: "Already made." }]);
  });
  it("a repeated one is named as the same as the first", () => {
    const r = ask([], { triggers: [good("a"), good("a")] as never });
    expect(blockedOf(r)).toMatchObject([{ trigger: 1,
      why: "The same as trigger 1." }]);
  });
  it("a closed gate is said, with what is missing", () => {
    const needy = ids.find((id) => (MARKETING_TRIGGERED as readonly string[])
      .includes(rowOf(id)!.cadence as string) && rowOf(id)!.needs.length > 0
      && entries.find((e) => e.id === id)!.inProduct
      && FULL.includes(marketingServiceOf(id) as never))!;
    const r = ask([], { triggers: [{ ...good("a"), artifact: needy }] as
      never });
    expect(blockedOf(r)[0]?.why).toMatch(/^Not ready: /);
  });
  it("a trigger held back at level 0 is said so", () => {
    const r = ask([], { level: 0, hold: "paused",
      triggers: [good("a")] as never });
    expect(blockedOf(r)[0]?.why).toMatch(/paused/);
  });
});

describe("8. an unreadable today refuses the call", () => {
  it.each(["0000-01-01", "1969-12-31", "2200-01-01", "2026-02-30",
    "2026-13-01", "soon", "20261201"])("%s", (today) => {
    expect(ask([], { today })).toMatchObject({ ok: false,
      code: "invalid-input" });
  });
  it("a readable one starts once-only documents", () => {
    const r = ask([], { today: "2026-12-07" });
    expect(r.ok && r.steps.some((s) => s.kind === "start")).toBe(true);
  });
});

describe("9. a pause end with an offset", () => {
  it("is refused: the contract's timestamp takes no offset", () => {
    const pause = { by: { userId: "u", name: "L", role: "client-owner" },
      at: "2026-12-01T08:00:00Z", reason: "holiday" };
    expect(MarketingPause.safeParse({ ...pause,
      endedAt: "2026-12-02T08:00:00Z" }).success).toBe(true);
    expect(MarketingPause.safeParse({ ...pause,
      endedAt: "2026-12-02T08:00:00+04:00" }).success).toBe(false);
  });
});

describe("11. a big list is answered quickly", () => {
  const BASE = 20.5;
  const target = () => ids.find((id) => (MARKETING_TRIGGERED as readonly
    string[]).includes(rowOf(id)!.cadence as string)
    && rowOf(id)!.needs.length === 0
    && entries.find((e) => e.id === id)!.inProduct
    && FULL.includes(marketingServiceOf(id) as never))!;
  // n documents and n triggers, half of them already made
  const job = (n: number) => {
    const t = target();
    const have: MarketingHaveDoc[] = Array.from({ length: n }, (_, i) =>
      docOf(t, { key: `made-${i}` }));
    const triggers = Array.from({ length: n }, (_, i) => ({
      artifact: t, key: i < n / 2 ? `made-${i}` : `new-${i}`,
      period: PERIOD, from: { event: "client-request" } }));
    const ask1 = () => marketingNextSteps(have, facts({
      triggers: triggers as never, scope: [...MarketingServiceId.options] }));
    return ask1;
  };
  it("10,000 documents and 10,000 triggers for one artifact; the control "
    + "shows a 4x slowdown is caught; where the real ratio reads under about "
    + "15.4 a 2x one is not (limit 30.75)", () => {
    const r = job(10_000)();
    expect(r.ok && r.steps.filter((s) => s.kind === "start"
      && s.artifact === target())).toHaveLength(5000);
    // timed against 2,000 of each in this run, so load cancels out; a
    // list five times as long took BASE times as long idle. The control is
    // not run, for the minute it would take: it is four times the ratio
    // read. It shows a 4x slowdown is caught; where the real ratio reads
    // under about 15.4 a 2x one is not (limit 30.75)
    const g = timed(job(2000), job(10_000), BASE, 5, true, 4);
    expect(g.ratio).toBeLessThan(g.limit);
    expect(g.planted).toBeGreaterThan(g.limit);
  }, 60_000);
});
