// The assisted path, end to end (LEDGER 4np): the hosting tool opens
// the client's login for one run, the runner adds the records through
// the browser, the live check reads the site, and the login is
// destroyed the moment that check passes. The answer is facts for the
// client's short report, never prose with the login in it, and it
// never carries the login.
import type { Http } from "@payroll/marketing-site-deploy";
import { marketingSiteCheck, type SiteCheck } from "./check";
import type { Lookup } from "./doh";
import type { GuideRecord } from "./guide-types";
import {
  marketingEndLogin, marketingOpenLogin, marketingSweepLogins,
  type LoginDeps,
} from "./assisted-login";
import {
  marketingAssistedProvider, type AssistedProvider,
} from "./assisted-pages";
import type { AssistedPage } from "./assisted-page";
import {
  marketingRunAssisted, type RunDeps, type RunLog,
} from "./assisted-run";

export type ConnectDeps = LoginDeps & {
  browser: () => Promise<AssistedPage>;
  startUrl: (p: AssistedProvider) => string; mockHost?: string;
  askCode: RunDeps["askCode"]; keepShot: RunDeps["keepShot"];
  openTicket: RunDeps["openTicket"];
  http: Http; lookup: Lookup; records: readonly GuideRecord[];
  /** The A record the live check expects the domain to point at. */
  pointsAt: { type: "A" | "CNAME"; content: string };
};
/** What the client's short report is made from. */
export type AssistedReport = {
  steps: number; recordsAdded: number; stopped?: string;
  needsCode?: boolean; passed: boolean; loginDeleted: boolean;
  /** Always set: the client is told to change the password. */
  advice: "change-password"; log: RunLog[];
};
export type AssistedAnswer =
  | { ok: false; code: string; message: string }
  | { ok: true; report: AssistedReport; check?: SiteCheck };

/** Runs the assisted path for a job. */
export async function marketingConnectAssisted(d: ConnectDeps,
  client: string, job: string, domain: string, provider: string):
Promise<AssistedAnswer> {
  await marketingSweepLogins(d, client);
  const p = marketingAssistedProvider(provider);
  if (!p) return { ok: false, code: "no-assisted-path",
    message: "the assisted path is not made for that provider yet" };
  const opened = await marketingOpenLogin(d, client, job);
  if (!opened.ok) return opened;
  const run = await marketingRunAssisted({ page: await d.browser(),
    provider: p, startUrl: d.startUrl(p),
    ...(d.mockHost ? { mockHost: d.mockHost } : {}),
    login: opened.login, askCode: d.askCode, now: () => d.now,
    keepShot: d.keepShot, openTicket: d.openTicket }, domain, d.records);
  return finish(d, client, job, domain, run);
}

async function finish(d: ConnectDeps, client: string, job: string,
  domain: string, run: Awaited<ReturnType<typeof marketingRunAssisted>>):
Promise<AssistedAnswer> {
  const base = { steps: run.log.length, recordsAdded: run.added.length,
    advice: "change-password" as const, log: run.log,
    ...(run.stopped ? { stopped: run.stopped } : {}),
    ...(run.needsCode ? { needsCode: true } : {}) };
  if (!run.done) return { ok: true, report: { ...base, passed: false,
    loginDeleted: false } };
  const check = await marketingSiteCheck({ domain, pointsAt: d.pointsAt,
    pages: [{ path: "/" }] }, d.http, d.lookup, d.now);
  if (check.passed) await marketingEndLogin(d, client, job,
    "checked-live");
  return { ok: true, check, report: { ...base, passed: check.passed,
    loginDeleted: check.passed } };
}
