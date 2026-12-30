import { describe, expect, it } from "vitest";
import { MarketingGrowthTargets } from "@payroll/contract";
import {
  CLIENT, PERIOD, m2aRig, runFor, said, submission,
} from "./m2a-kit";

const ask = (a: unknown) => a as { ok: boolean; message: string };

const recordOf = () => {
  const aims = (submission("measurement-plan", 1, "draft").document
    .body as any).growthTargets;
  return MarketingGrowthTargets.parse({ client: CLIENT, period: PERIOD,
    version: 1, startsOn: "2026-12-07",
    computedAt: "2026-12-06T09:00:00.000Z", rows: aims.rows,
    noBasisYet: aims.noBasisYet });
};

describe("targets in the measurement plan", () => {
  const plan = (edit?: (b: any) => void) => {
    const s = submission("measurement-plan", 1, "draft");
    edit?.(s.document.body);
    return s;
  };
  it("refuses rows that differ from the record's", async () => {
    const r = await m2aRig();
    await r.ports.store.create(CLIENT, "targets", recordOf());
    const { host } = await runFor(r, "marketing-analyst", "start",
      "measurement-plan");
    const a = await host.call("artifact_submit", plan((b) => {
      b.growthTargets.rows[0].low.d30 += 1;
    }));
    expect(said(ask(a))).toMatch(/^not-ready: the plan's growth targets/);
  });
  it("accepts the record's own rows", async () => {
    const r = await m2aRig();
    await r.ports.store.create(CLIENT, "targets", recordOf());
    const { host } = await runFor(r, "marketing-analyst", "start",
      "measurement-plan");
    const a = ask(await host.call("artifact_submit", plan()));
    expect(a.ok, a.message).toBe(true);
  });
});
