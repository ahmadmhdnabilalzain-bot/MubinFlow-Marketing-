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
  checkHostAccess, checkLaunchAccess, fetchHttp, HOST_PURPOSE, hostFacts,
  HOSTS, LAUNCH_HOSTS, withTimeout, type Http, type LaunchHost,
} from "@payroll/marketing-site-deploy";
import type { HostKit } from "./kit";
import type { Seat } from "./seat";

const API: Http = withTimeout(fetchHttp, 15_000);

export type AccessInput = { token: string;
  /** Absent: Cloudflare. */
  hostType?: string;
  accountId?: string;
  /** The other hosts' non-secret facts, by field name. */
  facts?: Record<string, string>;
  /** The client's tick that the account is theirs to give. */
  owns?: boolean };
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

type Chosen = { type: LaunchHost; accountId?: string;
  facts?: Record<string, string> };

const options = (k: HostKit, api: Http) => ({ secrets: k.ports.secrets,
  adapter: k.capabilities.adapter, http: api,
  review: { user: "", pass: "" } });

/** Tries the sealed token's reach; nothing is changed at the host. */
const check = (k: HostKit, client: string, ref: string, c: Chosen,
  api: Http) => c.type === "cloudflare"
  ? checkLaunchAccess(options(k, api),
    { client, ref, accountId: c.accountId! })
  : checkHostAccess(options(k, api),
    { client, ref, type: c.type, facts: c.facts! });

/** What was typed, checked before anything is sealed; else its code. */
function chosenOf(i: AccessInput): Chosen | { code: string } {
  const type = (i.hostType || "cloudflare") as LaunchHost;
  if (!(LAUNCH_HOSTS as readonly string[]).includes(type)) {
    return { code: "other" };
  }
  if (type === "cloudflare") {
    const accountId = (i.accountId ?? "").trim().toLowerCase();
    return MARKETING_ACCOUNT_ID.test(accountId) ? { type, accountId }
      : { code: "account-id" };
  }
  if (!i.owns) return { code: "ownership-not-confirmed" };
  const facts = Object.fromEntries(HOSTS[type].fields.map((f) =>
    [f, (i.facts?.[f] ?? "").trim()]));
  if (Object.values(facts).some((v) => v.length > 253)) {
    return { code: "bad-address" };
  }
  const ok = hostFacts(type, facts);
  return ok.ok ? { type, facts } : { code: ok.code };
}

export async function giveAccess(k: HostKit, seat: Seat, client: string,
  job: string, i: AccessInput, api: Http = API): Promise<AccessDone> {
  const token = i.token.trim();
  if (!await isJob(k, client, job)) return no("no-job");
  const chosen = chosenOf(i);
  if ("code" in chosen) return no(chosen.code);
  // a token is tens of characters: the guard stops abuse only
  if (!token || token.length > CLIENT_WORDS_MAX || /\s/.test(token)) {
    return no("token-missing");
  }
  const sealed = await k.ports.secrets.seal(client,
    { purpose: HOST_PURPOSE, value: token });
  if (!sealed.ok) return no("other");
  const tried = await check(k, client, sealed.ref, chosen, api);
  if (!tried.ok) {
    await forget(k, client, sealed.ref);
    const missing = "missing" in tried
      ? tried.missing as string[] | undefined : undefined;
    return missing?.length === 4 ? no("nothing-opens")
      : no(tried.code, missing);
  }
  const before = (await recordOf(k, client, job))?.record.secretRef;
  const put = await keep(k, { client, jobNumber: job,
    ...(chosen.type === "cloudflare" ? { accountId: chosen.accountId }
      : { hostType: chosen.type, facts: chosen.facts }),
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
    /** Which host the record is for; never a fact or a pointer. */
    hostType: !a ? null : a.hostType ?? "cloudflare",
    domain: d.ok ? { state: d.record.state, host: d.record.host,
      target: d.record.target, checkedAt: d.record.checkedAt } : null };
}
