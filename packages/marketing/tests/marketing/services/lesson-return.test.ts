// The lessons loop and a return: a return files or adds to a proposal,
// a repeat counts and escalates, a sign-off holds, and lessons are
// ordered, marked as conflicting and listed by age.
import { change } from "../change-parts";
import { describe, expect, it } from "vitest";
import type { MarketingStep } from "@payroll/engine/marketing";
import { marketingLessonTodo } from
  "../../../src/marketing/services/orchestrator-lesson";
import { marketingLessonOnSignoff } from
  "../../../src/marketing/services/toolhost-lesson";
import {
  ART, ASK, CLIENT, PERIOD, approved, propose, rig,
} from "./lesson-kit";
import { storeDoc } from "./m2a-kit";

describe("a return", () => {
  async function review(x: Awaited<ReturnType<typeof rig>>, lesson?: string,
    n = 1) {
    await storeDoc(x.r, ART, n, "in-review");
    const h = await x.as("creative-director", "review", ART, CLIENT, n);
    return ASK(await h.call("review_record", { client: CLIENT,
      ref: { artifact: ART, version: n }, verdict: "change",
      points: [{ id: `p${n}`, ...change("The budget has no basis."),
        rule: "figures need a basis", kind: "blocking", ground: "figure" }],
      ...(lesson ? { lesson } : {}) } as never));
  }
  it("files a proposed lesson of its own", async () => {
    const x = await rig();
    const a = await review(x);
    expect(a.ok, a.message).toBe(true);
    const got = x.lessons.list(CLIENT);
    expect(got).toHaveLength(1);
    expect(got[0]).toMatchObject({ status: "proposed", ground: "figure",
      trigger: "return", roles: ["marketing-strategist"],
      proposedBy: "creative-director" });
    expect(got[0]!.rule).toBe("Do give each figure in the marketing "
      + "strategy its basis before it goes to review.");
    expect(got[0]!.quotes).toEqual(["The budget has no basis."]);
    expect(got[0]!.rule).not.toContain("budget");
  });
  it("escalates on the second repeat by the same role", async () => {
    const x = await rig();
    const id = await approved(x);
    const step = { kind: "start", artifact: ART, version: 1,
      period: PERIOD, by: "marketing-strategist" } as MarketingStep;
    marketingLessonTodo(x.lessons, CLIENT, step, "t",
      "2026-12-07T09:00:00.000Z");
    const first = await review(x, id, 1);
    expect(first.ok, first.message).toBe(true);
    expect(x.lessons.get(CLIENT, id)!.repeats).toBe(1);
    const tasks1 = await x.r.ports.store.list(CLIENT, "task",
      (t) => t.artifact === "escalation");
    expect(tasks1.ok && tasks1.records).toHaveLength(0);
    const second = await review(x, id, 2);
    expect(second.ok, second.message).toBe(true);
    expect(x.lessons.get(CLIENT, id)!.repeats).toBe(2);
    const tasks = await x.r.ports.store.list(CLIENT, "task",
      (t) => t.artifact === "escalation");
    expect(tasks.ok && tasks.records.map((t) => t.record.agent))
      .toEqual(["operations-manager"]);
  });
  it("adds a later return to the open proposal, never a second",
    async () => {
      const x = await rig();
      await review(x, undefined, 1);
      await review(x, undefined, 2);
      const got = x.lessons.list(CLIENT);
      expect(got).toHaveLength(1);
      expect(got[0]!.also).toEqual([`${ART}-v2-p2`]);
      expect(got[0]!.quotes).toHaveLength(2);
    });
  it("counts no repeat for a lesson that was not shown", async () => {
    const x = await rig();
    const id = await approved(x);
    await review(x, id, 1);
    expect(x.lessons.get(CLIENT, id)!.repeats).toBe(0);
  });
});

describe("held, order, conflicts, age", () => {
  const at = "2026-12-07T09:00:00.000Z";
  const step = { kind: "start", artifact: ART, version: 1, period: PERIOD,
    by: "marketing-strategist" } as MarketingStep;
  it("counts a sign-off with no return on the ground as held once",
    async () => {
      const x = await rig();
      const id = await approved(x);
      marketingLessonTodo(x.lessons, CLIENT, step, "t", at);
      await storeDoc(x.r, ART, 1, "in-review");
      const run = { client: CLIENT, agent: "managing-director" as never,
        step: { ...step, kind: "sign-off", by: "managing-director" },
        task: { id: "t" } as never };
      const env = { ports: x.r.ports, flagger: x.r.flagger,
        opts: { lessons: x.lessons }, run } as never;
      const i = { client: CLIENT, ref: { artifact: ART, version: 1 },
        kind: "sign-off", decision: "pass", openItems: [] } as never;
      await marketingLessonOnSignoff(env, i);
      await marketingLessonOnSignoff(env, i);
      expect(x.lessons.get(CLIENT, id)!.held).toBe(1);
    });
  it("does not hold a lesson whose ground was returned", async () => {
    const x = await rig();
    const id = await approved(x);
    marketingLessonTodo(x.lessons, CLIENT, step, "t", at);
    await storeDoc(x.r, ART, 1, "in-review", { ledger: [{ id: "p1",
      by: "creative-director", version: 1, wrong: "A rule was broken.",
      rule: "the rule", kind: "blocking", ground: "rule",
      state: "fixed", closedBy: "creative-director", closedIn: 2 }] });
    const run = { client: CLIENT, agent: "managing-director" as never,
      step: { ...step, kind: "sign-off", by: "managing-director" },
      task: { id: "t" } as never };
    await marketingLessonOnSignoff({ ports: x.r.ports, flagger: x.r.flagger,
      opts: { lessons: x.lessons }, run } as never, { client: CLIENT,
      ref: { artifact: ART, version: 1 }, kind: "sign-off",
      decision: "pass", openItems: [] } as never);
    expect(x.lessons.get(CLIENT, id)!.held).toBe(0);
  });
  it("orders by exact artifact, then repeats, then recency",
    async () => {
      const x = await rig();
      const wide = await approved(x, { artifacts: [], evidence: "w",
        rule: "Do cite each source." });
      const exact = await approved(x, { evidence: "x", ground: "fact",
        rule: "Do name the audience." });
      const l = x.lessons.get(CLIENT, wide)!;
      x.lessons.replace({ ...l, repeats: 5 });
      const w = marketingLessonTodo(x.lessons, CLIENT, step, "t", at);
      expect(w.indexOf(exact.slice(0, 8))).toBeLessThan(
        w.indexOf(wide.slice(0, 8)));
    });
  it("shows two conflicting lessons, both marked", async () => {
    const x = await rig();
    const a = await approved(x, { evidence: "a", ground: "fact",
      rule: "Do open the strategy with the budget." });
    const b = await approved(x, { evidence: "b", ground: "taste",
      rule: "Do not open the strategy with the budget." });
    const w = marketingLessonTodo(x.lessons, CLIENT, step, "t", at);
    expect(w).toContain(`[${a.slice(0, 8)}]`);
    expect(w).toContain(`[${b.slice(0, 8)}]`);
    expect(w).toContain(`conflicts with ${a.slice(0, 8)}`);
    expect(w).toContain(`conflicts with ${b.slice(0, 8)}`);
  });
  it("lists proposals with age and proposer, the late ones first",
    async () => {
      const x = await rig();
      const h = await x.as("creative-director", "review");
      const old = ASK(await h.call("lesson_propose", propose({
        ground: "fact", evidence: "old" }) as never));
      const l = x.lessons.get(CLIENT, old.output.id)!;
      const clock = await x.r.ports.clock.now();
      const long = new Date(Date.parse(clock.ok ? clock.instant : "")
        - 20 * 86_400_000).toISOString();
      x.lessons.replace({ ...l, createdAt: long });
      await h.call("lesson_propose", propose({ ground: "harm",
        evidence: "new" }) as never);
      const a = ASK(await h.call("lesson_list", { client: CLIENT }));
      expect(a.output.items[0]).toMatchObject({ id: old.output.id,
        overdue: true, proposedBy: "creative-director" });
      expect(a.output.items[0].ageDays).toBeGreaterThanOrEqual(20);
      expect(a.output.items[1].overdue).toBe(false);
    });
});
