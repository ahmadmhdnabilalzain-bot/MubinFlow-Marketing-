// `ad_math`: the engine's arithmetic and name checks, for four roles.
import { describe, expect, it } from "vitest";
import {
  marketingFlagger, marketingScriptedClassifier, marketingTaskId,
  marketingTodoOf,
} from "../../../src/marketing";
import { marketingToolHost }
  from "./pointed-host";
import type { MarketingStep } from "@payroll/engine/marketing";
import { CLIENT, PERIOD, m2aRig, said } from "./m2a-kit";

const ask = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };

async function as(agent: string) {
  const r = await m2aRig();
  const flagger = marketingFlagger({ ...r.ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const host = marketingToolHost(r.ports, flagger, {});
  const step = { kind: "start", artifact: "paid-media-plan",
    version: 1, period: PERIOD, by: agent } as MarketingStep;
  const task = { id: marketingTaskId(CLIENT, step), client: CLIENT,
    agent: agent as never, artifact: "paid-media-plan" as never,
    step: "start", version: 1, todo: marketingTodoOf(step),
    builtFrom: [], period: PERIOD, state: "running" as const,
    createdAt: "2026-12-06T09:00:00.000Z" };
  await r.ports.store.create(CLIENT, "task", task);
  return host.forRun({ client: CLIENT, agent: agent as never, task, step });
}
const q = (calc: string, figures: object, client = CLIENT) =>
  ({ client, calc, figures });

describe("ad_math", () => {
  it("does the sum for each of the three roles", async () => {
    // contribution 200 x 0.4 = 80; at a close rate of 0.25 a lead may
    // cost 80 x 0.25 = 20
    for (const who of ["ppc-specialist", "performance-lead",
      "marketing-analyst"]) {
      const a = ask(await (await as(who)).call("ad_math", q("break_even",
        { price: 200, margin: 0.4, closeRate: 0.25 })));
      expect(a.ok, a.message).toBe(true);
      expect(a.output.result.breakEvenCostPerResult).toBeCloseTo(20, 10);
      expect(a.output.notice).toMatch(/never compliant/);
    }
  });
  it("checks a name and an event", async () => {
    const h = await as("ppc-specialist");
    const n = ask(await h.call("ad_math", q("name_check", { kind:
      "campaign", name: "rim_uae_sal_meta_eid-gifting_202703" })));
    expect(n.output.result.passes).toBe(true);
    const bad = ask(await h.call("ad_math", q("name_check", { kind:
      "campaign", name: "Eid Sale" })));
    expect(bad.output.result.passes).toBe(false);
    const e = ask(await h.call("ad_math", q("event_check", { name:
      "purchase", params: { currency: "AED" } })));
    expect(e.output.result.faults.map((f: { code: string }) => f.code))
      .toEqual(["missing-param", "missing-param", "missing-param"]);
  });
  it("builds a tagged link", async () => {
    const a = ask(await (await as("ppc-specialist")).call("ad_math",
      q("utm_build", { url: "https://a.example/p",
        campaign: "rim_uae_sal_meta_eid-gifting_202703",
        placement: "feed", variant: "v1" })));
    expect(a.output.result.params.utm_medium).toBe("paid-social");
  });
  it("is for four roles only", async () => {
    const a = ask(await (await as("copywriter")).call("ad_math",
      q("break_even", { price: 1, margin: 0.5 })));
    expect(said(a)).toMatch(/^not-your-task/);
  });
  it("is for the task's own client only", async () => {
    const a = ask(await (await as("ppc-specialist")).call("ad_math",
      q("break_even", { price: 1, margin: 0.5 }, "someone-else")));
    expect(said(a)).toMatch(/^other-client|^bad-input/);
  });
  it("refuses figures that do not fit, with the engine's words", async () => {
    const a = ask(await (await as("ppc-specialist")).call("ad_math",
      q("break_even", { price: 0, margin: 0.5 })));
    expect(said(a)).toMatch(/^bad-input: break_even: price/);
  });
  it("refuses a calculation it does not have", async () => {
    const a = ask(await (await as("ppc-specialist")).call("ad_math",
      q("guess", {})));
    expect(said(a)).toMatch(/^bad-input/);
  });
});
