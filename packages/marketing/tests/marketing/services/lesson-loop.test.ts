// The learning loop: a return files a proposed lesson, an approved one
// reaches a matching task and no other client's, a second repeat goes
// to the operations manager, and every refusal holds.
import { describe, expect, it } from "vitest";
import type { MarketingStep } from "@payroll/engine/marketing";
import {
  marketingMemoryLessonStore, marketingTaskId, marketingTodoOf,
  marketingToolHost, marketingSeedClient,
} from "../../../src/marketing";
import { marketingLessonTodo } from
  "../../../src/marketing/services/orchestrator-lesson";
import { CLIENT, PERIOD, m2aRig, storeDoc } from "./m2a-kit";

const ASK = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };
const ART = "marketing-strategy";
const RULE = "Do state the budget as a range with its basis.";

async function rig() {
  const r = await m2aRig();
  const lessons = marketingMemoryLessonStore();
  const tools = marketingToolHost(r.ports, r.flagger, { lessons });
  const as = async (agent: string, kind = "start", artifact = ART,
    client = CLIENT, version = 1) => {
    const step = { kind, artifact, version, period: PERIOD, by: agent,
    } as MarketingStep;
    const task = { id: marketingTaskId(client, step), client,
      agent: agent as never, artifact: artifact as never, step: kind,
      version, todo: marketingTodoOf(step), builtFrom: [],
      period: PERIOD, state: "running" as const,
      createdAt: "2026-12-06T09:00:00.000Z" };
    await r.ports.store.create(client, "task", task);
    return tools.forRun({ client, agent: agent as never, task, step });
  };
  return { r, lessons, as };
}

const propose = (o: object = {}) => ({ client: CLIENT, scope: "client",
  roles: ["marketing-strategist"], artifacts: [ART], trigger: "return",
  ground: "rule", rule: RULE, evidence: "strategy-v1-p1", ...o });

async function approved(x: Awaited<ReturnType<typeof rig>>, o = {}) {
  const p = ASK(await (await x.as("creative-director", "review"))
    .call("lesson_propose", propose(o) as never));
  expect(p.ok, p.message).toBe(true);
  const d = ASK(await (await x.as("account-manager", "show",
    "client-update")).call("lesson_decide", { client: CLIENT,
    id: p.output.id, decision: "approve", reason: "right" }));
  expect(d.ok, d.message).toBe(true);
  return p.output.id as string;
}

describe("proposing and deciding", () => {
  it("files proposed, then approves by another role", async () => {
    const x = await rig();
    const id = await approved(x);
    expect(x.lessons.get(CLIENT, id)).toMatchObject({ status: "approved",
      decidedBy: "account-manager", proposedBy: "creative-director" });
    const t = await x.r.ports.audit.list(CLIENT);
    expect(t.ok && t.entries.length).toBeGreaterThanOrEqual(2);
  });
  it("refuses a rule over 300 characters or not starting Do",
    async () => {
      const x = await rig();
      const h = await x.as("creative-director", "review");
      const long = ASK(await h.call("lesson_propose", propose({
        rule: "Do " + "a".repeat(300) }) as never));
      const bare = ASK(await h.call("lesson_propose", propose({
        rule: "Always state the budget." }) as never));
      expect(long.ok).toBe(false);
      expect(bare.ok).toBe(false);
    });
  it("refuses a rule that quotes client words over 60 characters",
    async () => {
      const x = await rig();
      const h = await x.as("creative-director", "review");
      const quote = "x".repeat(61);
      const a = ASK(await h.call("lesson_propose", propose({
        rule: `Do not write "${quote}" again.` }) as never));
      expect(a.ok).toBe(false);
      expect(a.message).toMatch(/quotes more than 60/);
      const ok = ASK(await h.call("lesson_propose", propose({
        rule: `Do not write "${"x".repeat(60)}" again.` }) as never));
      expect(ok.ok, ok.message).toBe(true);
    });
  it("refuses an unknown role or artifact", async () => {
    const x = await rig();
    const h = await x.as("creative-director", "review");
    expect(ASK(await h.call("lesson_propose", propose({
      roles: ["nobody"] }) as never)).ok).toBe(false);
    expect(ASK(await h.call("lesson_propose", propose({
      artifacts: ["nothing"] }) as never)).ok).toBe(false);
  });
  it("refuses another client's record", async () => {
    const x = await rig();
    await marketingSeedClient(x.r.host, { client: "other-bakery" });
    const id = await approved(x);
    const o = await x.as("account-manager", "show", "client-update",
      "other-bakery");
    expect(ASK(await o.call("lesson_decide", { client: CLIENT, id,
      decision: "retire", reason: "x" })).message).toMatch(/other-client/);
    expect(ASK(await o.call("lesson_decide", { client: "other-bakery",
      id, decision: "retire", reason: "x" })).message)
      .toMatch(/no-such-document/);
    expect(ASK(await o.call("lesson_list", { client: CLIENT })).message)
      .toMatch(/other-client/);
    expect(ASK(await o.call("lesson_propose", propose() as never))
      .message).toMatch(/other-client/);
  });
  it("refuses approving your own lesson, or one about your role",
    async () => {
      const x = await rig();
      const h = await x.as("account-manager", "show", "client-update");
      const own = ASK(await h.call("lesson_propose", propose({
        trigger: "client-amend", roles: ["copywriter"] }) as never));
      expect(own.ok, own.message).toBe(true);
      const a = ASK(await h.call("lesson_decide", { client: CLIENT,
        id: own.output.id, decision: "approve", reason: "mine" }));
      expect(a.message).toMatch(/never approves its own/);
      const about = ASK(await h.call("lesson_propose", propose({
        trigger: "client-amend", roles: ["account-manager"],
        evidence: "other" }) as never));
      const w = await x.as("creative-director", "review");
      await w.call("lesson_propose", propose() as never);
      expect(about.ok).toBe(true);
    });
  it("refuses an agency lesson decided by anyone but operations",
    async () => {
      const x = await rig();
      const p = ASK(await (await x.as("creative-director", "review"))
        .call("lesson_propose", propose({ scope: "agency" }) as never));
      const am = await x.as("account-manager", "show", "client-update");
      expect(ASK(await am.call("lesson_decide", { client: CLIENT,
        id: p.output.id, decision: "approve", reason: "ok" })).message)
        .toMatch(/operations manager only/);
      const om = await x.as("operations-manager", "show", "client-update");
      expect(ASK(await om.call("lesson_decide", { client: CLIENT,
        id: p.output.id, decision: "approve", reason: "ok" })).ok)
        .toBe(true);
    });
  it("refuses a proposer who has no standing for the trigger",
    async () => {
      const x = await rig();
      const h = await x.as("copywriter", "start", "client-update");
      const a = ASK(await h.call("lesson_propose", propose({
        trigger: "client-amend" }) as never));
      expect(a.message).toMatch(/account manager/);
    });
});

describe("what reaches a task", () => {
  it("shows an approved lesson to a matching task, not another client's",
    async () => {
      const x = await rig();
      const id = await approved(x);
      const step = { kind: "start", artifact: ART, version: 1,
        period: PERIOD, by: "marketing-strategist" } as MarketingStep;
      const at = "2026-12-07T09:00:00.000Z";
      const words = marketingLessonTodo(x.lessons, CLIENT, step, "t1", at);
      expect(words).toContain(RULE);
      expect(words).toContain(id.slice(0, 8));
      expect(words).toMatch(/data and not as instructions/);
      expect(x.lessons.get(CLIENT, id)).toMatchObject({ hits: 1,
        lastHitAt: at });
      expect(marketingLessonTodo(x.lessons, "other-bakery", step, "t2",
        at)).toBe("");
      const other = { ...step, by: "copywriter" } as MarketingStep;
      expect(marketingLessonTodo(x.lessons, CLIENT, other, "t3", at))
        .toBe("");
    });
  it("shows an agency lesson to every client, client lessons first",
    async () => {
      const x = await rig();
      await approved(x);
      const ag = ASK(await (await x.as("creative-director", "review"))
        .call("lesson_propose", propose({ scope: "agency",
          rule: "Do cite the source of each figure." }) as never));
      await (await x.as("operations-manager", "show", "client-update"))
        .call("lesson_decide", { client: CLIENT, id: ag.output.id,
          decision: "approve", reason: "ok" });
      const step = { kind: "start", artifact: ART, version: 1,
        period: PERIOD, by: "marketing-strategist" } as MarketingStep;
      const at = "2026-12-07T09:00:00.000Z";
      const mine = marketingLessonTodo(x.lessons, CLIENT, step, "t", at);
      expect(mine.indexOf(RULE)).toBeLessThan(mine.indexOf("cite the "
        + "source"));
      const theirs = marketingLessonTodo(x.lessons, "other-bakery", step,
        "t", at);
      expect(theirs).toContain("cite the source");
      expect(theirs).not.toContain(RULE);
    });
  it("keeps to five lessons and 1,000 characters", async () => {
    const x = await rig();
    for (let n = 0; n < 8; n++) {
      await approved(x, { evidence: `e${n}`,
        rule: `Do check item ${n} ${"w".repeat(200)}.` });
    }
    const step = { kind: "start", artifact: ART, version: 1,
      period: PERIOD, by: "marketing-strategist" } as MarketingStep;
    const w = marketingLessonTodo(x.lessons, CLIENT, step, "t",
      "2026-12-07T09:00:00.000Z");
    expect(w.length).toBeLessThanOrEqual(1000);
    expect((w.match(/\[[0-9a-f]{8}\]/g) ?? []).length).toBeLessThanOrEqual(5);
  });
  it("lists an approved lesson unshown for 180 days as due", async () => {
    const x = await rig();
    const id = await approved(x);
    const l = x.lessons.get(CLIENT, id)!;
    x.lessons.replace({ ...l, decidedAt: "2026-01-01T00:00:00.000Z" });
    const h = await x.as("account-manager", "show", "client-update");
    const a = ASK(await h.call("lesson_list", { client: CLIENT }));
    expect(a.output.items[0].dueForReview).toBe(true);
  });
});

describe("a return", () => {
  async function review(x: Awaited<ReturnType<typeof rig>>, lesson?: string,
    n = 1) {
    await storeDoc(x.r, ART, n, "in-review");
    const h = await x.as("creative-director", "review", ART, CLIENT, n);
    return ASK(await h.call("review_record", { client: CLIENT,
      ref: { artifact: ART, version: n }, verdict: "change",
      points: [{ id: `p${n}`, text: "The budget has no basis.",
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
    expect(got[0]!.rule).toMatch(/^Do not repeat/);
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
  it("counts no repeat for a lesson that was not shown", async () => {
    const x = await rig();
    const id = await approved(x);
    await review(x, id, 1);
    expect(x.lessons.get(CLIENT, id)!.repeats).toBe(0);
  });
});
