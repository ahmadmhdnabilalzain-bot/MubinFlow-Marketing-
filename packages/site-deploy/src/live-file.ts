// The live check filed on the job (LEDGER 4lo, 4lc): the check runs
// against the real address, and its result is the record the website
// launch needs. Nothing is filed for a check that could not run.
import {
  marketingFileLiveCheck, type MarketingJobEnv,
} from "@payroll/marketing/marketing";
import type { Http } from "./http";
import { liveCheck, type LiveInput } from "./live-check";
import type { Resolver } from "./resolve-check";

type By = Parameters<typeof marketingFileLiveCheck>[1];
type Rec = Parameters<typeof marketingFileLiveCheck>[2];

/** The version of the build to compare, the address and what the build
 * made: the live input without the time (the env's clock gives it). */
export type FileLiveInput = Omit<LiveInput, "at"> & { jobNumber: string };

/** Checks the deployed site live and files the result on the job. The
 * result is filed whether it passed or not: a failure stands in the
 * history and keeps the launch closed. */
export async function marketingCheckLiveAndFile(
  env: MarketingJobEnv, client: string, by: By,
  deps: { http: Http; resolver: Resolver }, i: FileLiveInput,
) {
  const at = env.now();
  const r = await liveCheck(deps.http, deps.resolver, { ...i, at });
  const record: Rec = { client, jobNumber: i.jobNumber,
    domain: r.domain, version: r.version, at, https: r.https,
    dnsPointsAtHost: r.dnsPointsAtHost, pages: r.pages, passed: r.passed };
  const filed = await marketingFileLiveCheck(env, by, record);
  return { filed, result: r };
}
