// The delivery of a finished site as a zip, on the host (LEDGER 4qt):
// the package's own delivery, with the zip kept in the host's durable
// zip folder (see zip-store). The flow calls this when a client with
// no host has a built site.
import {
  marketingDeliverZip, type MarketingJobEnv, type ZipLicenceLine,
  type ZipReports,
} from "@payroll/marketing/marketing";
import type { HostKit } from "./kit";
import { buildSiteReports } from "./site-reports";
import { keepZip } from "./zip-store";

type Site = { path: string; bytes: Uint8Array }[];

/** `licences`: a licence line for every asset of the site. `reports`
 * is for a test that supplies the two reports; the real delivery makes
 * them from the finished site with the real tools (WU-6). */
export async function deliverSiteZip(k: HostKit, i: { client: string;
  job: string; version: number; name: string; files: Site;
  licences?: readonly ZipLicenceLine[];
  reports?: { scan: string; audit: string } }) {
  const env: MarketingJobEnv = { store: k.ports.store,
    now: () => new Date().toISOString() };
  const made = i.reports ?? await buildSiteReports(i.name, i.files);
  const reports: ZipReports = { licences: i.licences ?? [],
    scan: made.scan, audit: made.audit };
  const { licences: _l, reports: _r, ...rest } = i;
  return marketingDeliverZip(env, { kind: "system", id: "delivery" },
    { ...rest, reports,
      keep: (_name, bytes) => keepZip(i.client, bytes) });
}
