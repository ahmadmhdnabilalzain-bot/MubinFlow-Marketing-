// The delivery of a finished site as a zip, on the host (LEDGER 4qt):
// the package's own delivery, with the zip kept in the host's durable
// zip folder (see zip-store). The flow calls this when a client with
// no host has a built site.
import {
  marketingDeliverZip, type AssetRightsContext, type MarketingJobEnv,
} from "@payroll/marketing/marketing";
import type { HostKit } from "./kit";
import { hostRights } from "./asset-rights";
import { buildSiteReports } from "./site-reports";
import { keepZip } from "./zip-store";

type Site = { path: string; bytes: Uint8Array }[];

/** The licence lines are read from the asset records with `rights`
 * (the host's config and font files unless a test gives its own). The
 * two reports are made from the finished site with the real tools
 * unless a test supplies them (WU-6). */
export async function deliverSiteZip(k: HostKit, i: { client: string;
  job: string; version: number; name: string; files: Site;
  rights?: AssetRightsContext;
  reports?: { scan: string; audit: string } }) {
  const env: MarketingJobEnv = { store: k.ports.store,
    now: () => new Date().toISOString() };
  const reports = i.reports ?? await buildSiteReports(i.name, i.files);
  const { rights: given, reports: _r, ...rest } = i;
  return marketingDeliverZip(env, { kind: "system", id: "delivery" },
    { ...rest, reports, rights: given ?? hostRights(),
      keep: (_name, bytes) => keepZip(i.client, bytes) });
}
