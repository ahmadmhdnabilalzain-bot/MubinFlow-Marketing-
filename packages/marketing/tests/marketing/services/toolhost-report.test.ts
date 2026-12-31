// `social_report` and `spend_watch`: callable by their roles only, the
// report's figures computed by code, a written report with figures
// that differ refused, and the spend alarms raised with their figures.
import { describe, expect, it } from "vitest";
import { MARKETING_TOOLS } from "@payroll/contract";
import { marketingFlagger,
  marketingScriptedClassifier, marketingTaskId, marketingTodoOf,
} from "../../../src/marketing";
import { marketingToolHost }
  from "./pointed-host";
import type { MarketingStep } from "@payroll/engine/marketing";
import { CLIENT, PERIOD, m2aRig } from "./m2a-kit";
import {
  marketingSocialWeekBefore, marketingSocialWeekDays,
} from "../../../src/marketing/services/social-report-types";

const ask = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };
const WEEK = "2026-W49";
const FIGS = ["reach", "views", "profileVisits", "followers", "likes",
  "comments", "shares", "saves", "interactions", "linkTaps"];

async function as(agent: string, opts: object = {}) {
  const r = await m2aRig();
  const flagger = marketingFlagger({ ...r.ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const host = marketingToolHost(r.ports, flagger, opts);
  const step = { kind: "start", artifact: "paid-media-plan",
    version: 1, period: PERIOD, by: agent } as MarketingStep;
  const task = { id: marketingTaskId(CLIENT, step), client: CLIENT,
    agent: agent as never, artifact: "paid-media-plan" as never,
    step: "start", version: 1, todo: marketingTodoOf(step),
    builtFrom: [], period: PERIOD, state: "running" as const,
    createdAt: "2026-12-06T09:00:00.000Z" };
  await r.ports.store.create(CLIENT, "task", task);
  return { r, h: host.forRun({ client: CLIENT, agent: agent as never,
    task, step }) };
}

/** Seven days a week for this week and four before, reach steady. */
async function seed(r: Awaited<ReturnType<typeof m2aRig>>) {
  const weeks = [4, 3, 2, 1, 0].map((n) => marketingSocialWeekBefore(
    WEEK, n));
  for (const w of weeks) {
    const reach = w === WEEK ? 120 : 100;
    for (const d of marketingSocialWeekDays(w)) {
      const w2 = await r.ports.store.create(CLIENT, "daily-reading",
        { client: CLIENT, platform: "instagram", day: d, state: "read",
          readAt: `${d}T20:00:00.000Z`, figures: Object.fromEntries(
            FIGS.map((k) => [k, k === "reach" ? reach : 1])),
          source: { platform: "instagram", via: "test" } });
      expect(w2.ok).toBe(true);
    }
  }
}

describe("the tools are in the contract", () => {
  it("names both, each with a description of who may call", () => {
    for (const n of ["social_report", "spend_watch"] as const) {
      expect(MARKETING_TOOLS[n].description).toMatch(/Only the/);
    }
  });
});

describe("social_report", () => {
  const q = (more: object = {}) => ({ client: CLIENT, week: WEEK,
    platforms: ["instagram"], ...more });
  it("gives the computed figures to its two roles", async () => {
    for (const who of ["social-media-manager", "marketing-analyst"]) {
      const { r, h } = await as(who);
      await seed(r);
      const a = ask(await h.call("social_report", q()));
      expect(a.ok, a.message).toBe(true);
      expect(a.output.weeks[0].figures.reach).toMatchObject({
        total: 840, change: { pct: 20 } });
    }
  });
  it("accepts a written report whose figures match", async () => {
    const { r, h } = await as("social-media-manager");
    await seed(r);
    const a = ask(await h.call("social_report", q({ claims: [
      { platform: "instagram", figure: "reach", measure: "total",
        value: 840 },
      { platform: "instagram", figure: "reach", measure: "changePct",
        value: 20 }] })));
    expect(a.ok, a.message).toBe(true);
    expect(a.output.checked).toBe(2);
  });
  it("refuses a written report whose figure differs, naming it",
    async () => {
      const { r, h } = await as("marketing-analyst");
      await seed(r);
      const a = ask(await h.call("social_report", q({ claims: [
        { platform: "instagram", figure: "reach", measure: "total",
          value: 900 }] })));
      expect(a.ok).toBe(false);
      expect(a.message).toContain("instagram reach total: written 900, "
        + "readings 840");
    });
  it("refuses another role and another client", async () => {
    const { h } = await as("copywriter");
    expect(ask(await h.call("social_report", q())).message)
      .toMatch(/^not-your-task/);
    const own = await as("social-media-manager");
    expect(ask(await own.h.call("social_report", q({ client: "other-co" })))
      .message).toMatch(/^other-client/);
  });
  it("says so when the week is not a week", async () => {
    const { h } = await as("social-media-manager");
    const a = ask(await h.call("social_report", q({ week: "2026-W99" })));
    expect(a.ok).toBe(false);
    expect(a.message).toMatch(/^bad-input/);
  });
});

describe("spend_watch", () => {
  const plan = { campaignId: "c1", currency: "AED", startDate: "2026-12-01",
    endDate: "2026-12-31", dailyCap: 100 };
  const row = (spend: number) => ({ date: "2026-12-05", platform: "tiktok",
    campaignId: "c1", campaignName: "Winter", spend, currency: "AED",
    impressions: 1000, clicks: 40, conversions: 3 });
  const kept: unknown[] = [];
  const spend = { lookup: (_p: string, id: string) =>
    (id === "c1" ? "c1" : undefined),
    store: { openKeys: async () => ["spend-daily-cap/c9"],
      save: async (a: readonly unknown[]) => { kept.push(...a); } } };
  const q = (rows: object[], more: object = {}) => ({ client: CLIENT,
    plans: [plan], rows, ...more });
  it("raises the alarm with its figures for its two roles", async () => {
    for (const who of ["performance-lead", "ppc-specialist"]) {
      const { h } = await as(who, { spend });
      const a = ask(await h.call("spend_watch", q([row(250)])));
      expect(a.ok, a.message).toBe(true);
      expect(a.output.alarms.map((x: any) => x.kind))
        .toContain("spend-daily-cap");
      expect(a.output.alarms[0].figures).toContain("Winter");
    }
  });
  it("raises none when the rows are within the plan, and not again "
    + "an open one", async () => {
    const { h } = await as("performance-lead", { spend });
    expect(ask(await h.call("spend_watch", q([row(50)]))).output.raised)
      .toBe(0);
    const again = ask(await h.call("spend_watch", q([row(250)])));
    expect(again.output.raised).toBe(1);
    expect(kept.length).toBeGreaterThan(0);
  });
  it("does not raise an alarm the store holds open", async () => {
    const { h } = await as("performance-lead", { spend: {
      ...spend, store: { ...spend.store,
        openKeys: async () => ["spend-daily-cap/c1"] } } });
    const a = ask(await h.call("spend_watch", q([row(250)])));
    expect(a.output.alarms.map((x: any) => x.kind))
      .not.toContain("spend-daily-cap");
  });
  it("refuses in plain words when the host gave no store", async () => {
    const { h } = await as("performance-lead");
    const a = ask(await h.call("spend_watch", q([row(250)])));
    expect(a.ok).toBe(false);
    expect(a.message).toMatch(/^not-connected.*neither/);
  });
  it("refuses a platform campaign it cannot place", async () => {
    const { h } = await as("performance-lead", { spend });
    const a = ask(await h.call("spend_watch", q([{ ...row(250),
      campaignId: "zz" }])));
    expect(a.message).toMatch(/^not-usable.*not linked/);
  });
  it("refuses another role, another client and a bad row", async () => {
    const { h } = await as("copywriter", { spend });
    expect(ask(await h.call("spend_watch", q([row(1)]))).message)
      .toMatch(/^not-your-task/);
    const own = await as("performance-lead", { spend });
    expect(ask(await own.h.call("spend_watch", q([row(1)],
      { client: "other-co" }))).message).toMatch(/^other-client/);
    expect(ask(await own.h.call("spend_watch", q([{ ...row(1),
      spend: -1 }]))).message).toMatch(/^bad-input/);
  });
});
