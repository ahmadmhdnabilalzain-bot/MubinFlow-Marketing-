// A measurement plan shows the machine's own rows: those of the tier
// the client chose. Where the record holds no targets yet nothing is
// enforced, as for the sizing.
import {
  marketingTargetRowsEqual, type MarketingArtifactSubmitInput,
  type MarketingGrowthTargets,
} from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import { marketingToolNo, type MarketingToolEnv } from "./toolhost-types";

type Rows = { rows?: unknown[]; noBasisYet?: unknown[]; tier?: string };

const said = (r: Rows) => ({ rows: r.rows, noBasisYet: r.noBasisYet });

function planMismatch(rec: MarketingGrowthTargets, g: Rows):
  string | null {
  const held = rec.tiers.find((x) => x.tier === g.tier);
  if (rec.chosen !== undefined && g.tier !== rec.chosen) {
    return `the client chose the ${rec.chosen} tier: the plan shows its rows`;
  }
  if (!held || !marketingTargetRowsEqual(said(g),
    { rows: held.rows, noBasisYet: held.noBasisYet })) {
    return "the plan's growth targets differ from the record's rows for "
      + "their tier: show them unchanged";
  }
  return null;
}

/** The refusal for a document whose targets differ from the record's,
 * or null. */
export async function marketingTargetsCheck(env: MarketingToolEnv,
  tx: MarketingStoreOps, i: MarketingArtifactSubmitInput) {
  const artifact = i.document.envelope.artifact;
  if (artifact !== "measurement-plan") return null;
  const r = await tx.get(env.run.client, "targets", env.run.task.period);
  const rec = r.ok ? r.record : null;
  const body = i.document.body as { growthTargets?: Rows };
  const why = rec === null ? null
    : planMismatch(rec, body.growthTargets ?? {});
  return why === null ? null : marketingToolNo("not-ready", why);
}
