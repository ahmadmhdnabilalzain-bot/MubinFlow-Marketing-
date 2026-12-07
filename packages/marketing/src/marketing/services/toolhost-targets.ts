// A document that shows targets shows the machine's own rows: the
// measurement plan the rows of the tier the client chose, each tier of
// the recommendation its own. Where the record holds no targets yet
// nothing is enforced, as for the sizing of a tier.
import {
  marketingTargetRowsEqual, type MarketingArtifactSubmitInput,
  type MarketingGrowthTargets,
} from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import { marketingToolNo, type MarketingToolEnv } from "./toolhost-types";

type Rows = { rows?: unknown[]; noBasisYet?: unknown[]; tier?: string };
type Tier = { tier: string; targets?: unknown[]; noBasisYet?: unknown[] };

const said = (r: Rows | Tier) => ({
  rows: "rows" in r ? r.rows : (r as Tier).targets,
  noBasisYet: r.noBasisYet });

function tierMismatch(rec: MarketingGrowthTargets, tiers: Tier[]):
  string | null {
  for (const t of tiers) {
    const held = rec.tiers.find((x) => x.tier === t.tier);
    if (!held || !marketingTargetRowsEqual(said(t),
      { rows: held.rows, noBasisYet: held.noBasisYet })) {
      return `the ${t.tier} tier's targets differ from the record's: `
        + "show the rows the engine projected, unchanged";
    }
  }
  return null;
}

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
  if (artifact !== "agency-recommendation"
    && artifact !== "measurement-plan") return null;
  const r = await tx.get(env.run.client, "targets", env.run.task.period);
  const rec = r.ok ? r.record : null;
  const body = i.document.body as { tiers?: Tier[]; growthTargets?: Rows };
  const why = rec === null ? null : artifact === "measurement-plan"
    ? planMismatch(rec, body.growthTargets ?? {})
    : tierMismatch(rec, body.tiers ?? []);
  return why === null ? null : marketingToolNo("not-ready", why);
}
