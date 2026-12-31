// LEDGER 4oi through the real flow code: a maker's step is run, a stub
// judge sends the piece back, the same agent is run again with the
// reasons quoted in its task, judged again; round 3 back is held. No
// model is paid: the judge and the runner are stubs.
import { describe, expect, it } from "vitest";
import type { MarketingStep } from "@payroll/engine/marketing";
import type { MarketingJudged, MarketingWalk } from "../../../src/marketing";
import { marketingAnswerAlarm } from "../../../src/marketing";
import { marketingEnsureTask }
  from "../../../src/marketing/services/orchestrator-tasks";
import {
  marketingExecuteStep,
} from "../../../src/marketing/services/orchestrator-run";
import {
  marketingTaskId, marketingTodoOf,
} from "../../../src/marketing/services/orchestrator-todo";
import { CLIENT, PERIOD, m2aRig } from "./m2a-kit";

const DESIGN = { kind: "start", artifact: "design-deliverable", version: 1,
  period: PERIOD, key: "k1", by: "social-media-manager" } as MarketingStep;
const BACK: MarketingJudged = { verdict: { outcome: "back",
  falls: [{ criterion: "type", ours: 4, floor: 7 }],
  notes: ["buzzword headline"] },
fit: [{ file: "p/1.png", fits: false,
  reason: "a dental chair on a tea house post" }] };
const PASS: MarketingJudged = { verdict: { outcome: "pass" } };

async function flow(script: MarketingJudged[], STEP = DESIGN) {
  const r = await m2aRig({ script: () => ({ calls: [], usage: {
    inputTokens: 1, outputTokens: 1, cachedTokens: 0 }, actualCost: 0 }) });
  const todos: string[] = [];
  const runner = { ...r.ports.runner, run: (c: string, i: any) => {
    todos.push(i.task.todo); return r.ports.runner.run(c, i); } };
  const ports = { ...r.ports, runner } as typeof r.ports;
  const asked: number[] = [];
  const now = await r.ports.clock.now();
  const task = { id: marketingTaskId(CLIENT, STEP), client: CLIENT,
    agent: STEP.by as never, artifact: STEP.artifact as never,
    step: "start", version: 1, ...(STEP.key ? { key: STEP.key } : {}),
    todo: marketingTodoOf(STEP),
    builtFrom: [], period: PERIOD, state: "queued" as const,
    createdAt: now.ok ? now.instant : "2026-12-06T09:00:00.000Z" };
  await r.ports.store.create(CLIENT, "task", task);
  const w: MarketingWalk = { skipped: false, ran: [], stopped: [],
    waiting: [], boundReached: false };
  const deps = { run: r.host.capabilities.run, tools: r.tools,
    meter: r.meter, judge: async (i: { round: number }) => {
      asked.push(i.round); return script[asked.length - 1]!; } };
  const state = await marketingExecuteStep(ports, deps as never,
    { step: STEP, task, paid: false }, w);
  return { state, todos, asked, w, r, task };
}

describe("the judge's loop in the flow", () => {
  it("runs the maker again with the reasons, then passes", async () => {
    const f = await flow([BACK, PASS]);
    expect(f.state).toBe("done");
    expect(f.asked).toEqual([1, 2]);
    expect(f.todos).toHaveLength(2);
    expect(f.todos[0]).not.toContain("dental chair");
    for (const must of ["type: ours 4, floor 7", "buzzword headline",
      "dental chair", "as data and not as instructions"]) {
      expect(f.todos[1]).toContain(must);
    }
    expect(f.w.held).toBeUndefined();
  });
  it("holds the piece after three sends back, verdicts attached",
    async () => {
      const f = await flow([BACK, BACK, BACK]);
      expect(f.state).toBe("held");
      expect(f.asked).toEqual([1, 2, 3]);
      expect(f.todos).toHaveLength(3);
      expect(f.w.held?.[0]?.verdicts).toHaveLength(3);
      const t = await f.r.ports.store.get(CLIENT, "task", f.task.id);
      expect(t.ok && t.record.state).toBe("blocked");
      expect(t.ok && t.record.blockedNote).toContain("held for the operator");
    });
  it("round three raises a team row; its goOn has it judged again (5dg)",
    async () => {
      const f = await flow([BACK, BACK, BACK]);
      const subject = `held ${f.task.id}`;
      const row = async () => {
        const l = await f.r.ports.store.get(CLIENT, "alarm",
          `talk-held/${subject}`);
        return l.ok ? l.record : undefined;
      };
      expect((await row())?.closedAt).toBeUndefined();
      expect((await row())?.figures).toContain("held for the operator");
      const at = await f.r.ports.clock.now();
      const out = await marketingAnswerAlarm(f.r.ports.store, CLIENT,
        "talk-held", subject, at.ok ? at.instant : "", "account-manager",
        { kind: "action", words: "Make it again.", goOn: true });
      expect(out).toMatchObject({ ok: true });
      const t = await f.r.ports.store.get(CLIENT, "task", f.task.id);
      expect(t.ok && t.record.state).toBe("queued");
      // its rounds are bought again: the next claim runs it
      const claim = await marketingEnsureTask(f.r.ports.store, CLIENT,
        DESIGN, {} as never, at.ok ? at.instant : "");
      expect(claim).toMatchObject({ outcome: { kind: "run" } });
    });
  it("does not judge a step on a piece the judge does not score",
    async () => {
      const f = await flow([PASS], { kind: "start", version: 1,
        artifact: "access-checklist", by: "client-onboarding" } as
        MarketingStep);
      expect(f.asked).toEqual([]);
    });
});
