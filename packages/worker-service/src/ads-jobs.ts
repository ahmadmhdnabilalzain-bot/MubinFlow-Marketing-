// The ads management order's rows of the jobs table (LEDGER 4un): the
// machine, the daily run and the month's report, each the order jobs'
// own signature. Without `adsOrders` on the ports, none runs.
import { adsCloseJobs } from "./ads-close";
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

/** The job rows by id, as `runJobs` reads them. */
export const ADS_JOBS: Record<string, Job> = {
  "ads-order": over((e, p, c, at) => adsOrderJobs(e, p, c, at)),
  "ads-run": over((e, p, c, at) => adsRunJobs(e, p, c, at)),
  "ads-close": over((e, p, c, at) => adsCloseJobs(e, p, c, at)),
  "ads-report": over((e, p, c, at) => adsReportJobs(e, p, c, at)),
};
