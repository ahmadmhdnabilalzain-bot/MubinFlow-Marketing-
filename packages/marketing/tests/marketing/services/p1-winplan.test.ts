// The win plan: made after the dossier and the seven assessments, an
// internal paper; no leader's name reaches a document a client reads.
import { describe, expect, it } from "vitest";
import {
  MARKETING_ARTIFACTS, MARKETING_ASSESSMENT_MAKERS, MARKETING_LIFECYCLE,
} from "@payroll/contract";
import {
  marketingFlagger, marketingScriptedClassifier, marketingTaskId,
  marketingTodoOf,
} from "../../../src/marketing";
import { marketingToolHost }
  from "./pointed-host";
import type { MarketingStep } from "@payroll/engine/marketing";
import { CLIENT, PERIOD, m2aRig, said, storeDoc, submission }
  from "./m2a-kit";

const ask = (a: unknown) => a as { ok: boolean; message: string };

async function rig() {
  const r = await m2aRig();
  const g: any = await r.ports.store.get(CLIENT, "period-budget", PERIOD);
  await r.ports.store.replace(CLIENT, "period-budget", { ...g.record,
    budgets: { ...g.record.budgets, contentCreating: "50000.00" } },
  g.version);
  for (const k of Object.keys(MARKETING_ASSESSMENT_MAKERS)) {
    const by = MARKETING_ARTIFACTS.find((a) =>
      a.id === `assessment-${k}`)!.signOff!;
    await storeDoc(r, `assessment-${k}`, 1, "signed-off",
      { signOff: { by, date: "2026-12-06" } });
  }
  await storeDoc(r, "research-dossier", 1, "signed-off",
    { signOff: { by: "account-manager", date: "2026-12-06" } });
  const flagger = marketingFlagger({ ...r.ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const tools = marketingToolHost(r.ports, flagger, {});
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

describe("the win plan", () => {
  it("is needed by the recommendation, and needs the seven "
    + "assessments, not the dossier", () => {
    const need = (id: string) => [...(MARKETING_LIFECYCLE as any)[id].needs,
      ...((MARKETING_LIFECYCLE as any)[id].needsWhen ?? [])]
      .map((n: any) => n.artifact);
    expect(need("agency-recommendation")).toContain("win-plan");
    expect(need("win-plan")).not.toContain("research-dossier");
    expect(need("agency-recommendation")).not.toContain("research-dossier");
    expect(need("win-plan").filter((n: string) =>
      n.startsWith("assessment-"))).toHaveLength(7);
    expect((MARKETING_LIFECYCLE as any)["win-plan"].release).toBe(false);
  });
  it("is made by the strategist, and no one else", async () => {
    const r = await rig();
    const mine = await r.run("marketing-strategist", "win-plan");
    const a = ask(await mine.call("artifact_submit",
      submission("win-plan", 1, "draft")));
    expect(a.ok, a.message).toBe(true);
    const other = await r.run("copywriter", "win-plan");
    expect(said(ask(await other.call("artifact_submit",
      submission("win-plan", 1, "draft"))))).toMatch(/^not-/);
  });
  it("keeps every leader's name out of what a client reads", async () => {
    const r = await rig();
    await storeDoc(r, "win-plan", 1, "signed-off",
      { signOff: { by: "managing-director", date: "2026-12-06" } });
    const host = await r.run("account-manager", "agency-recommendation");
    const a = ask(await host.call("artifact_submit", (() => {
      const s = submission("agency-recommendation", 1, "draft");
      const boost = ["200.00", "400.00", "800.00"];
      (s.document.body as any).tiers.forEach((t: any, i: number) => {
        t.boostingForPeriod = boost[i]!;
      });
      (s.document.body as any).summary = "Unlike Leader 1, we will do "
        + "the roast day.";
      return s;
    })()));
    expect(said(a)).toMatch(/^not-ready: the document names a rival/);
    const upd = await r.run("account-manager", "client-update");
    const u = submission("client-update", 1, "draft");
    (u.document.body as any).headline = "Leader 2 posts more than you.";
    const b = ask(await upd.call("artifact_submit", u));
    expect(said(b)).toMatch(/names a rival/);
  });
});
