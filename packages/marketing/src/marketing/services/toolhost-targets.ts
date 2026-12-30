// A measurement plan shows the machine's own rows. Where the record
// holds no targets yet nothing is enforced, as for the sizing.
import {
  marketingTargetRowsEqual, type MarketingArtifactSubmitInput,
  type MarketingGrowthTargets,
} from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import { marketingToolNo, type MarketingToolEnv } from "./toolhost-types";

type Rows = { rows?: unknown[]; noBasisYet?: unknown[] };

const said = (r: Rows) => ({ rows: r.rows, noBasisYet: r.noBasisYet });

function planMismatch(rec: MarketingGrowthTargets, g: Rows):
  string | null {
  return marketingTargetRowsEqual(said(g),
    { rows: rec.rows, noBasisYet: rec.noBasisYet }) ? null
    : "the plan's growth targets differ from the record's rows: show "
      + "them unchanged";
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
