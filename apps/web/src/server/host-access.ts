// The client's host access for the launch, on the host. The token is
// sealed at once in the Secrets port (purpose `site-host`), tried
// through the site-deploy package, and kept only as a pointer on one
// record of the job. It is never written to a page, a log or a model,
// and nothing here returns it. Loaded by file address (load.ts).
import { MARKETING_ACCOUNT_ID, type MarketingHostAccess }
  from "@payroll/contract";
import { CLIENT_WORDS_MAX }
  from "@payroll/marketing-client-api/limits";
import {
  checkLaunchAccess, fetchHttp, HOST_PURPOSE, withTimeout, type Http,
} from "@payroll/marketing-site-deploy";
import type { HostKit } from "./kit";
import type { Seat } from "./seat";

const API: Http = withTimeout(fetchHttp, 15_000);

export type AccessInput = { accountId: string; token: string };
/** A refusal's `code` picks the page's own words; no text of ours or
 * of the host's travels with it. */
export type AccessDone = { ok: true }
  | { ok: false; code: string; rights?: string[] };

const no = (code: string, rights?: string[]): AccessDone =>
  ({ ok: false, code, ...(rights ? { rights } : {}) });

const recordOf = async (k: HostKit, client: string, job: string) => {
  const r = await k.ports.store.get(client, "job-host-access", job);
  return r.ok ? r : null;
};

const isJob = async (k: HostKit, client: string, job: string) =>
  (await k.ports.store.get(client, "job", job)).ok;

async function keep(k: HostKit, record: MarketingHostAccess) {
  const had = await recordOf(k, record.client, record.jobNumber);
  return had ? k.ports.store.replace(record.client, "job-host-access",
    record, had.version)
    : k.ports.store.create(record.client, "job-host-access", record);
}

const forget = (k: HostKit, client: string, ref: string) =>
  k.ports.secrets.forget(client, ref, k.capabilities.adapter);

/** Tries the sealed token's reach; nothing is changed at the host. */
const check = (k: HostKit, client: string, ref: string,
  accountId: string, api: Http) => checkLaunchAccess({
  secrets: k.ports.secrets, adapter: k.capabilities.adapter, http: api,
  review: { user: "", pass: "" } }, { client, ref, accountId });

export async function giveAccess(k: HostKit, seat: Seat, client: string,
  job: string, i: AccessInput, api: Http = API): Promise<AccessDone> {
  const accountId = i.accountId.trim().toLowerCase();
  const token = i.token.trim();
  if (!await isJob(k, client, job)) return no("no-job");
  if (!MARKETING_ACCOUNT_ID.test(accountId)) return no("account-id");
  // a token is tens of characters: the guard stops abuse only
  if (!token || token.length > CLIENT_WORDS_MAX || /\s/.test(token)) {
    return no("token-missing");
  }
  const sealed = await k.ports.secrets.seal(client,
    { purpose: HOST_PURPOSE, value: token });
  if (!sealed.ok) return no("other");
  const tried = await check(k, client, sealed.ref, accountId, api);
  if (!tried.ok) {
    await forget(k, client, sealed.ref);
    const missing = tried.missing;
    return missing?.length === 4 ? no("nothing-opens")
      : no(tried.code, missing);
  }
  const before = (await recordOf(k, client, job))?.record.secretRef;
  const put = await keep(k, { client, jobNumber: job, accountId,
    secretRef: sealed.ref, givenAt: new Date().toISOString(),
    by: { kind: "client", id: seat.signer.userId } });
  if (!put.ok) {
    await forget(k, client, sealed.ref);
    return no("other");
  }
  if (before) await forget(k, client, before);
  return { ok: true };
}

/** Our copy of the token is destroyed; the record says when. */
export async function removeAccess(k: HostKit, seat: Seat,
  client: string, job: string): Promise<AccessDone> {
  const had = (await recordOf(k, client, job))?.record;
  if (!had?.secretRef) return no("not-held");
  const gone = await forget(k, client, had.secretRef);
  if (!gone.ok && gone.code !== "not-found") return no("other");
  const { secretRef: _destroyed, ...rest } = had;
  const put = await keep(k, { ...rest,
    removedAt: new Date().toISOString(),
    by: { kind: "client", id: seat.signer.userId } });
  return put.ok ? { ok: true } : no("other");
}

/** What the page may know: that access is held or was removed, and
 * when; where the domain stands. No account, pointer or token. */
export async function launchView(k: HostKit, client: string,
  job: string) {
  const a = (await recordOf(k, client, job))?.record;
  const d = await k.ports.store.get(client, "job-launch-domain", job);
  return {
    access: !a ? null : a.removedAt
      ? { held: false as const, at: a.removedAt }
      : { held: true as const, at: a.givenAt },
    domain: d.ok ? { state: d.record.state, host: d.record.host,
      target: d.record.target, checkedAt: d.record.checkedAt } : null };
}
