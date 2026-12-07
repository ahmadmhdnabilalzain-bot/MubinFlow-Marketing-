import { describe, expect, it } from "vitest";
import {
  MARKETING_ARTIFACTS, MARKETING_ASSESSMENT_MAKERS,
  MarketingGrowthTargets,
} from "@payroll/contract";
import {
  CLIENT, PERIOD, m2aRig, runFor, said, storeDoc, submission,
} from "./m2a-kit";

type Rig = Awaited<ReturnType<typeof m2aRig>>;
const ask = (a: unknown) => a as { ok: boolean; message: string };

const recordOf = (r: Rig) => {
  const tiers = submission("agency-recommendation", 1, "draft").document
    .body as any;
  return MarketingGrowthTargets.parse({ client: CLIENT, period: PERIOD,
    version: 1, startsOn: "2026-12-07", chosen: "standard",
    computedAt: "2026-12-06T09:00:00.000Z",
    tiers: tiers.tiers.map((t: any) => ({ tier: t.tier, rows: t.targets,
      noBasisYet: t.noBasisYet })) });
};

async function budget(r: Rig) {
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
}

const rec = (edit?: (b: any) => void) => {
  const s = submission("agency-recommendation", 1, "draft");
  // the standard tier carries the sums the rig's client entered
  const sums = [["40000.00", "400.00"], ["50000.00", "800.00"],
    ["60000.00", "1500.00"]];
  (s.document.body as any).tiers.forEach((t: any, i: number) => {
    [t.monthlyContent, t.monthlyBoosting] = sums[i]!;
    t.buys = [{ kind: "image", perWeek: 1 }];
  });
  edit?.(s.document.body);
  return s;
};

describe("targets in the recommendation's tiers", () => {
  it("lets tiers through where no record exists", async () => {
    const r = await m2aRig();
    await budget(r);
    const { host } = await runFor(r, "account-manager", "start",
      "agency-recommendation");
    const a = ask(await host.call("artifact_submit", rec()));
    expect(a.ok, a.message).toBe(true);
  });
  it("lets tiers that show the record's rows through", async () => {
    const r = await m2aRig();
    await budget(r);
    await r.ports.store.create(CLIENT, "targets", recordOf(r));
    const { host } = await runFor(r, "account-manager", "start",
      "agency-recommendation");
    const a = ask(await host.call("artifact_submit", rec()));
    expect(a.ok, a.message).toBe(true);
  });
  it("refuses a tier whose rows differ from the record's", async () => {
    const r = await m2aRig();
    await budget(r);
    await r.ports.store.create(CLIENT, "targets", recordOf(r));
    const { host } = await runFor(r, "account-manager", "start",
      "agency-recommendation");
    const a = await host.call("artifact_submit", rec((b) => {
      b.tiers[1].targets[0].high.d90 += 1;
    }));
    expect(said(ask(a))).toMatch(/^not-ready: the standard tier's targets/);
  });
});

describe("targets in the measurement plan", () => {
  const plan = (edit?: (b: any) => void) => {
    const s = submission("measurement-plan", 1, "draft");
    edit?.(s.document.body);
    return s;
  };
  it("refuses rows that differ from the chosen tier's", async () => {
    const r = await m2aRig();
    await r.ports.store.create(CLIENT, "targets", recordOf(r));
    const { host } = await runFor(r, "marketing-analyst", "start",
      "measurement-plan");
    const a = await host.call("artifact_submit", plan((b) => {
      b.growthTargets.rows[0].low.d30 += 1;
    }));
    expect(said(ask(a))).toMatch(/^not-ready: the plan's growth targets/);
  });
  it("refuses a plan showing another tier than the client chose",
    async () => {
      const r = await m2aRig();
      await r.ports.store.create(CLIENT, "targets", recordOf(r));
      const { host } = await runFor(r, "marketing-analyst", "start",
        "measurement-plan");
      const a = await host.call("artifact_submit", plan((b) => {
        b.growthTargets.tier = "lean";
      }));
      expect(said(ask(a))).toMatch(/the client chose the standard tier/);
    });
  it("accepts the record's own rows", async () => {
    const r = await m2aRig();
    await r.ports.store.create(CLIENT, "targets", recordOf(r));
    const { host } = await runFor(r, "marketing-analyst", "start",
      "measurement-plan");
    const a = ask(await host.call("artifact_submit", plan()));
    expect(a.ok, a.message).toBe(true);
  });
});
