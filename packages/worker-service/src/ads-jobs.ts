// The ads management order's rows of the jobs table (LEDGER 4un): the
// machine, the daily run and the month's report, each the order jobs'
// own signature. Without `adsOrders` on the ports, none runs.
import { adsCloseJobs } from "./ads-close";
import { adsCommerceJobs } from "./ads-commerce";
import { adsCrisisJobs } from "./ads-crisis";
import { adsFiguresJobs } from "./ads-figures";
import { adsListenJobs } from "./ads-listen";
import { adsOrderJobs } from "./ads-order";
import { adsReportJobs } from "./ads-report";
import { adsRunJobs } from "./ads-run";
import type { JobEnv, JobRan } from "./jobs";

type Job = (e: JobEnv, row: unknown, client: string, at: string) =>
  Promise<JobRan[]>;

const over = (run: (e: JobEnv, p: NonNullable<JobEnv["ports"][
  "adsOrders"]>, client: string, at: string) => Promise<JobRan[]>): Job =>
  async (e, _row, client, at) => e.ports.adsOrders
    ? run(e, e.ports.adsOrders, client, at) : [];

/** A job that needs a door of the host's own besides the order's:
 * with either missing, none runs. */
const needing = <D>(door: (e: JobEnv) => D | undefined, run: (e: JobEnv,
  p: NonNullable<JobEnv["ports"]["adsOrders"]>, d: D, client: string,
  at: string) => Promise<JobRan[]>): Job => async (e, _row, client, at) => {
  const d = door(e);
  return e.ports.adsOrders && d !== undefined
    ? run(e, e.ports.adsOrders, d, client, at) : [];
};

/** The job rows by id, as `runJobs` reads them. */
export const ADS_JOBS: Record<string, Job> = {
  "ads-order": over((e, p, c, at) => adsOrderJobs(e, p, c, at)),
  "ads-run": over((e, p, c, at) => adsRunJobs(e, p, c, at)),
  "ads-close": over((e, p, c, at) => adsCloseJobs(e, p, c, at)),
  "ads-report": over((e, p, c, at) => adsReportJobs(e, p, c, at)),
  // the client's figures at 72 hours and each week (WLA-03)
  "ads-figures": over((e, p, c, at) => adsFiguresJobs(e, p, c, at)),
  // the weekly listening digest, the catalogue ads and the comment
  // crisis watch, each with the host's own door
  "ads-listen": needing((e) => e.ports.adsListen, (e, p, d, c, at) =>
    adsListenJobs(e, p, d, c, at)),
  "ads-commerce": needing((e) => e.ports.adsCommerce, (e, p, d, c, at) =>
    adsCommerceJobs(e, { ...d, ports: p }, c, at)),
  "ads-crisis": needing((e) => e.ports.adsCrisis, (e, p, d, c, at) =>
    adsCrisisJobs(e, p, d, c, at)),
};
