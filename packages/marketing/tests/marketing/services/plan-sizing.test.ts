import { describe, expect, it } from "vitest";
import {
  marketingFlagger, marketingScriptedClassifier, marketingTaskId,
  marketingTodoOf,
} from "../../../src/marketing";
import { marketingToolHost }
  from "./pointed-host";
import type { MarketingStep } from "@payroll/engine/marketing";
import { CLIENT, PERIOD, m2aRig, said, submission } from "./m2a-kit";
import { fileInputs } from "./inputs-kit";

const ask = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };
const OWNER = { "short-video": 4528, image: 482, carousel: 1362,
  story: 327 };
const PRICING = async () => ({ ownerPriceFils: OWNER,
  rate: { aedPerUsd: "3.6725", date: "2026-12-06", source: "fixture" } });

async function rig(pricing: boolean | "no-owner-price" = true,
  budget = "5000.00", days?: number) {
  const r = await m2aRig();
  const g: any = await r.ports.store.get(CLIENT, "period-budget", PERIOD);
  const next = { ...g.record, ...(days ? { days } : {}),
    budgets: { ...g.record.budgets, contentCreating: budget } };
  await r.ports.store.replace(CLIENT, "period-budget", next, g.version);
  const flagger = marketingFlagger({ ...r.ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const tools = marketingToolHost(r.ports, flagger,
    pricing === "no-owner-price"
      ? { pricing: async () => ({ rate: (await PRICING()).rate }) }
      : pricing ? { pricing: PRICING } : {});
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
  await fileInputs(r, artifact);
    return tools.forRun({ client: CLIENT, agent: agent as never, task,
      step });
  };
  return { ...r, run };
}

const calendar = () => submission("content-calendar", 1, "draft");

describe("the calendar follows the sizing", () => {
  it("refuses more pieces than the stated budget holds", async () => {
    const r = await rig(true, "1.00");
    const host = await r.run("social-media-manager", "content-calendar");
    expect(said(ask(await host.call("artifact_submit", calendar()))))
      .toMatch(/^over-size: the calendar holds 7 pieces/);
  });
  it("refuses more days than the client asked for", async () => {
    const r = await rig(true, "50000.00", 7);
    const host = await r.run("social-media-manager", "content-calendar");
    expect(said(ask(await host.call("artifact_submit", calendar()))))
      .toMatch(/^over-size: the calendar runs 10 days and .* asked for 7/);
  });
  it("accepts a calendar inside both", async () => {
    const r = await rig(true, "50000.00", 30);
    const host = await r.run("social-media-manager", "content-calendar");
    const a = ask(await host.call("artifact_submit", calendar()));
    expect(a.ok, a.message).toBe(true);
  });
  it("enforces nothing, and says why, where the owner set no price (4ml)",
    async () => {
      const r = await rig("no-owner-price", "1.00", 7);
      const host = await r.run("social-media-manager", "content-calendar");
      const a = ask(await host.call("artifact_submit", calendar()));
      expect(a.ok, a.message).toBe(true);
      const w = await r.run("social-media-manager", "marketing-strategy");
      const read = ask(await w.call("intake_read", { part: "sizing" }));
      expect(read.output.sizing).toMatchObject({ available: false });
      expect(JSON.stringify(read.output.sizing))
        .toContain("no price: the owner sets it");
    });
  it("enforces nothing where there is no pricing", async () => {
    const r = await rig(false, "30.00", 7);
    const host = await r.run("social-media-manager", "content-calendar");
    const a = ask(await host.call("artifact_submit", calendar()));
    expect(a.ok, a.message).toBe(true);
  });
});

describe("intake_read gives the sizing and the sorted notes", () => {
  it.each(["marketing-strategist", "social-media-manager"])(
    "gives %s the sizing, and only that", async (agent) => {
      const r = await rig(true, "5000.00", 7);
      const host = await r.run(agent, "marketing-strategy");
      const a = ask(await host.call("intake_read", { part: "sizing" }));
      expect(a.ok, a.message).toBe(true);
      expect(a.output.asData).toBe(true);
      expect(a.output.sizing.available).toBe(true);
      expect(a.output.sizing.days).toBe(7);
      expect(a.output.sizing.asked.reasons.length).toBeGreaterThan(0);
      const all = ask(await host.call("intake_read", {}));
      expect(said(all)).toMatch(/^not-your-document/);
      const notes = ask(await host.call("intake_read", { part: "notes" }));
      expect(said(notes)).toMatch(/^not-your-document/);
    });
  it("says there is none rather than guess", async () => {
    const r = await rig(false);
    const host = await r.run("marketing-strategist", "marketing-strategy");
    const a = ask(await host.call("intake_read", { part: "sizing" }));
    expect(a.output.sizing.available).toBe(false);
  });
  it("refuses the sizing to an agent that decides no counts", async () => {
    const r = await rig();
    const host = await r.run("copywriter", "copy-deliverable");
    expect(said(ask(await host.call("intake_read", { part: "sizing" }))))
      .toMatch(/^not-your-document/);
  });
  it("returns the sorted notes to the onboarding agent", async () => {
    const r = await rig();
    const sorted = [{ text: "More bookings.", kind: "wish", held: false }];
    await r.ports.store.create(CLIENT, "intake", { client: CLIENT,
      files: [], socialLinks: [], notesData: "More bookings.", sorted,
      submittedAt: "2026-12-06T09:00:00Z" });
    const host = await r.run("client-onboarding", "client-brief");
    const a = ask(await host.call("intake_read", { part: "sorted" }));
    expect(a.ok, a.message).toBe(true);
    expect(a.output.intake.sorted).toEqual(sorted);
  });
});
