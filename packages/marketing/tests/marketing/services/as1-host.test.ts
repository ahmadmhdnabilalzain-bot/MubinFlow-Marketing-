import { describe, expect, it } from "vitest";
import {
  marketingFlagger, marketingScriptedClassifier, marketingTaskId,
  marketingTodoOf, marketingToolHost,
} from "../../../src/marketing";
import type { MarketingStep } from "@payroll/engine/marketing";
import {
  MARKETING_ARTIFACTS, MARKETING_ASSESSMENT_MAKERS,
} from "@payroll/contract";
import {
  CLIENT, PERIOD, m2aRig, said, storeDoc, submission,
} from "./m2a-kit";

const ask = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };
const PRICING = async () => ({ multiplier: 3,
  rate: { aedPerUsd: "3.6725", date: "2026-12-06", source: "fixture" } });

async function rig(budget = "5000.00") {
  const r = await m2aRig();
  const g: any = await r.ports.store.get(CLIENT, "period-budget", PERIOD);
  await r.ports.store.replace(CLIENT, "period-budget", { ...g.record,
    budgets: { ...g.record.budgets, contentCreating: budget } }, g.version);
  const flagger = marketingFlagger({ ...r.ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const tools = marketingToolHost(r.ports, flagger, { pricing: PRICING });
  const run = async (agent: string, artifact: string) => {
    const step = { kind: "start", artifact, version: 1, period: PERIOD,
      by: agent } as MarketingStep;
    const now = await r.ports.clock.now();
    const task = { id: marketingTaskId(CLIENT, step), client: CLIENT,
      agent: agent as never, artifact: artifact as never, step: "start",
      version: 1, todo: marketingTodoOf(step), builtFrom: [],
      period: PERIOD, state: "running" as const,
      createdAt: now.ok ? now.instant : "2026-12-06T09:00:00.000Z" };
    await r.ports.store.create(CLIENT, "task", task);
    return tools.forRun({ client: CLIENT, agent: agent as never, task,
      step });
  };
  return { ...r, run };
}
type Rig = Awaited<ReturnType<typeof rig>>;

const signAll = async (r: Rig, except = "") => {
  for (const k of Object.keys(MARKETING_ASSESSMENT_MAKERS)) {
    if (k === except) continue;
    const by = MARKETING_ARTIFACTS.find((a) =>
      a.id === `assessment-${k}`)!.signOff!;
    await storeDoc(r, `assessment-${k}`, 1, "signed-off",
      { signOff: { by, date: "2026-12-06" } });
  }
};
const recommendation = (edit?: (b: any) => void) => {
  const s = submission("agency-recommendation", 1, "draft");
  edit?.(s.document.body);
  return s;
};

describe("the host and the recommendation", () => {
  it("refuses a discipline with no signed assessment", async () => {
    const r = await rig("50000.00");
    await signAll(r, "social");
    const host = await r.run("account-manager", "agency-recommendation");
    expect(said(ask(await host.call("artifact_submit", recommendation()))))
      .toMatch(/^not-ready: the social assessment v1 is not signed/);
  });
  it("refuses tiers that name more pieces than the sum holds", async () => {
    const r = await rig("50000.00");
    await signAll(r);
    const host = await r.run("account-manager", "agency-recommendation");
    const a = ask(await host.call("artifact_submit", recommendation((b) => {
      b.tiers[0].monthlyContent = "10.00";
    })));
    expect(said(a)).toMatch(/^not-ready: the lean tier names/);
  });
  it("accepts tiers inside the sizing", async () => {
    const r = await rig("50000.00");
    await signAll(r);
    const host = await r.run("account-manager", "agency-recommendation");
    const a = ask(await host.call("artifact_submit", recommendation((b) => {
      for (const t of b.tiers) {
        t.monthlyContent = "100000.00";
        t.buys = [{ kind: "image", perWeek: 1 }];
      }
      b.tiers[1].monthlyContent = "200000.00";
      b.tiers[2].monthlyContent = "300000.00";
    })));
    expect(a.ok, a.message).toBe(true);
  });
});

describe("intake_read sizing with a sum and days", () => {
  it("answers the account manager for the sum and days given", async () => {
    const r = await rig("5000.00");
    const host = await r.run("account-manager", "agency-recommendation");
    const a = ask(await host.call("intake_read",
      { part: "sizing", budget: "20000.00", days: 14 }));
    expect(a.ok, a.message).toBe(true);
    expect(a.output.sizing.days).toBe(14);
    expect(a.output.sizing.asked.budget).toBe("20000.00");
  });
  it("is for the account manager only", async () => {
    const r = await rig("5000.00");
    const host = await r.run("marketing-strategist", "marketing-strategy");
    expect(said(ask(await host.call("intake_read",
      { part: "sizing", budget: "20000.00" }))))
      .toMatch(/^not-your-document/);
  });
  it("needs the sizing part", async () => {
    const r = await rig("5000.00");
    const host = await r.run("account-manager", "agency-recommendation");
    expect(said(ask(await host.call("intake_read",
      { budget: "20000.00" })))).toMatch(/^bad-input/);
  });
});
