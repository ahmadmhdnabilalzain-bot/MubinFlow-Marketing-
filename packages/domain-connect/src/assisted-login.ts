// The client's provider login for the assisted path (LEDGER 4np): the
// one-time secure form hands it here, never the chat. It is sealed in
// the Secrets port (AES-256-GCM, the key from the environment in
// production), kept under a grant that ends in 24 hours, opened only
// by the hosting tool for one run, and destroyed when the live check
// passes, when the job ends, or at 24 hours, whichever is first.
import type { MarketingHostGrant } from "@payroll/contract";
import type {
  MarketingAdapterCapability, MarketingJobEnv, MarketingSecrets,
} from "@payroll/marketing/marketing";
import { loadGrant, saveGrant } from "./connect-book";
import {
  marketingGrantState, marketingOpenGrant, marketingRevoke,
} from "./grant";
import {
  marketingAssistedProvider, type AssistedProvider,
} from "./assisted-pages";

/** Hours the login is kept at most. */
export const MARKETING_LOGIN_HOURS = 24;
const PURPOSE = "site-host";

export type LoginDeps = { env: MarketingJobEnv; secrets: MarketingSecrets;
  adapter: MarketingAdapterCapability; now: Date };
export type LoginInput = { client: string; job: string; domain: string;
  provider: string; user: string; pass: string };
export type Login = { user: string; pass: string };
type Done<T extends object = object> = ({ ok: true } & T)
  | { ok: false; code: string; message: string };

const no = (code: string, message: string) =>
  ({ ok: false as const, code, message });
export const loginGrantId = (job: string) => `${job}-assisted`;

/** Seals the login and opens the grant that ends it. The answer holds
 * the grant, never the login. */
export async function marketingKeepLogin(d: LoginDeps, i: LoginInput):
Promise<Done<{ grant: MarketingHostGrant; provider: AssistedProvider }>> {
  const provider = marketingAssistedProvider(i.provider);
  if (!provider) return no("no-assisted-path", "the assisted path is not "
    + "made for that provider yet");
  if (!i.user.trim() || !i.pass || i.user.length > 200
    || i.pass.length > 500) return no("bad-login",
    "give the username and the password");
  const s = await d.secrets.seal(i.client, { purpose: PURPOSE,
    value: JSON.stringify({ user: i.user.trim(), pass: i.pass }) });
  if (!s.ok) return no("seal-failed", "the login could not be kept");
  const g = { ...marketingOpenGrant({ id: loginGrantId(i.job),
    client: i.client, jobNumber: i.job, domain: i.domain,
    provider: i.provider, method: "assisted-login", scope: ["records"],
    validForHours: MARKETING_LOGIN_HOURS }, d.now), secretRef: s.ref };
  const had = await loadGrant(d.env, i.client, g.id);
  const saved = await saveGrant(d.env, g);
  if (!saved.ok) {
    await d.secrets.forget(i.client, s.ref, d.adapter);
    return no(saved.code, saved.message);
  }
  // a login given again replaces the first, which is destroyed
  if (had?.secretRef) {
    await d.secrets.forget(i.client, had.secretRef, d.adapter);
  }
  return { ok: true, grant: g, provider };
}

/** Why a login is destroyed, for the job's record. */
export type EndWhy = "checked-live" | "expired" | "job-ended"
  | "client-withdrew";

/** Destroys the login and ends its grant. Safe to call twice. */
export async function marketingEndLogin(d: LoginDeps, client: string,
  job: string, _why: EndWhy): Promise<Done> {
  const g = await loadGrant(d.env, client, loginGrantId(job));
  if (!g) return { ok: true };
  // ended first, so a login that cannot be deleted is not used again
  const ended = marketingRevoke(g, d.now);
  if (g.secretRef) {
    const gone = await d.secrets.forget(client, g.secretRef, d.adapter);
    // the handle is kept until the login is destroyed, to try again
    if (!gone.ok) {
      await saveGrant(d.env, ended);
      return no("forget-failed", "the login was not deleted");
    }
  }
  const { secretRef: _gone, ...rest } = ended;
  const saved = await saveGrant(d.env, rest as MarketingHostGrant);
  return saved.ok ? { ok: true } : no(saved.code, saved.message);
}

/** Opens the login for the hosting tool; only while the grant is
 * active. A grant that has run out is destroyed here, and refused. */
export async function marketingOpenLogin(d: LoginDeps, client: string,
  job: string): Promise<Done<{ login: Login; grant: MarketingHostGrant }>> {
  const g = await loadGrant(d.env, client, loginGrantId(job));
  if (!g?.secretRef) return no("no-login", "no login is held for this job");
  if (marketingGrantState(g, d.now) !== "active") {
    await marketingEndLogin(d, client, job, "expired");
    return no("login-ended", "the login has been deleted");
  }
  const o = await d.secrets.open(client, g.secretRef, d.adapter);
  if (!o.ok) return no("open-failed", "the login could not be read");
  const v = JSON.parse(o.value) as Login;
  return { ok: true, login: { user: v.user, pass: v.pass }, grant: g };
}

/** Destroys every login of the client's that has run out. Returns the
 * jobs it ended. */
export async function marketingSweepLogins(d: LoginDeps, client: string):
Promise<string[]> {
  const all = await d.env.store.list(client, "job-grant",
    (x) => x.method === "assisted-login" && x.secretRef !== undefined);
  if (!all.ok) return [];
  const ended: string[] = [];
  for (const { record: g } of all.records) {
    if (marketingGrantState(g, d.now) === "active") continue;
    const end = await marketingEndLogin(d, client, g.jobNumber, "expired");
    if (end.ok) ended.push(g.jobNumber);
  }
  return ended;
}
