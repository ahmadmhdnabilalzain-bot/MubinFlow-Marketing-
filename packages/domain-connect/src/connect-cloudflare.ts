// Cloudflare, end to end (LEDGER 4mb, 4lc): the client made a token
// limited to their zone's DNS from our link and gave it back on the
// job page, in a secret field. Here it is sealed, the grant recorded,
// and the agent (the web developer) writes the two records, only
// through the grant gate and only the two the site needs; every
// answer is logged; the live site is checked; when all is right the
// grant is ended, our copy of the token is destroyed, and the client
// is told exactly where to delete theirs. A problem is told in plain
// words and the grant stays until it is fixed or expires.
import type { MarketingDnsChange, MarketingHostGrant }
  from "@payroll/contract";
import {
  marketingStepAgent, type MarketingAdapterCapability,
  type MarketingJobEnv, type MarketingSecrets, type MarketingStepAgent,
} from "@payroll/marketing/marketing";
import type { Http } from "@payroll/marketing-site-deploy";
import {
  marketingCloseGrant, marketingSiteCheck, type SiteCheck, type SiteExpect,
} from "./check";
import {
  cfPut, cfRemove, marketingCfBefore, marketingCfOne, marketingCfVerify,
  marketingCfZone, type Cf, type CfAction,
} from "./cloudflare";
import { appendLog, loadGrant, loadLog, saveGrant } from "./connect-book";
import type { Lookup } from "./doh";
import {
  marketingGrantState, marketingOpenGrant, marketingRecordChange,
  type ChangeRequest,
} from "./grant";
import type { Lang } from "./guide-types";
import { marketingPlainProblems } from "./plain";
import {
  marketingSiteChanges, marketingSiteRule, type SiteRecords,
} from "./site-rule";

/** What the sealed token is kept under, in the Secrets port. */
export const MARKETING_CF_PURPOSE = "site-host";
const CF_TOKEN_PAGE = "dash.cloudflare.com/profile/api-tokens";

export type CloudflareDeps = {
  env: MarketingJobEnv; secrets: MarketingSecrets;
  adapter: MarketingAdapterCapability;
  /** The seam for Cloudflare's API, and the one for the live check. */
  api: Http; http: Http; lookup: Lookup;
  records: SiteRecords; now: Date; lang: Lang;
};
export type CloudflareInput = {
  client: string; job: string; domain: string;
  /** The token from the secret field, the first time. */
  token?: string | undefined;
  /** The sealed token's reference, to look again later. */
  ref?: string | undefined;
  /** The hours the client chose; absent means open-ended. */
  validForHours?: number | undefined;
};
export type Applied = { change: ChangeRequest; accepted: boolean;
  action?: CfAction; problem?: string };
export type CloudflareOutcome =
  | { ok: false; code: string; message: string }
  | { ok: true; done: boolean; ref: string; grant: MarketingHostGrant;
    applied: Applied[]; check: SiteCheck; problems: string[];
    clientAdvice: string[]; madeBy: MarketingStepAgent };

const refuse = (code: string, message: string) =>
  ({ ok: false as const, code, message });

/** Where the client deletes the token once we are done. */
export function marketingCfDeleteAdvice(): string {
  return `Delete the token: open ${CF_TOKEN_PAGE} (My Profile > API `
    + "Tokens), open the three dot menu next to \"Website hosting "
    + "(expires)\" and delete it. We keep no copy.";
}

export async function sealed(d: CloudflareDeps, i: CloudflareInput,
  had: MarketingHostGrant | null) {
  if (!i.token) {
    const ref = i.ref ?? had?.secretRef;
    return ref ? { ref } : null;
  }
  const s = await d.secrets.seal(i.client,
    { purpose: MARKETING_CF_PURPOSE, value: i.token });
  return s.ok ? { ref: s.ref } : null;
}

export async function opened(d: CloudflareDeps, i: CloudflareInput,
  ref: string) {
  const o = await d.secrets.open(i.client, ref, d.adapter);
  return o.ok ? o.value : null;
}

const forget = (d: CloudflareDeps, i: CloudflareInput, ref: string) =>
  d.secrets.forget(i.client, ref, d.adapter);

export async function grantOf(d: CloudflareDeps, i: CloudflareInput,
  had: MarketingHostGrant | null, ref: string) {
  // a token pasted after the grant ended is a new approval
  const pasted = Boolean(i.token)
    || (i.ref !== undefined && i.ref !== had?.secretRef);
  const open = had && !(pasted
    && marketingGrantState(had, d.now) !== "active") ? had : null;
  const g = open ?? marketingOpenGrant({ id: `${i.job}-cloudflare`,
    client: i.client, jobNumber: i.job, domain: i.domain,
    provider: "Cloudflare", method: "scoped-token",
    scope: ["records", "hosting"], validForHours: i.validForHours }, d.now);
  const held = { ...g, secretRef: ref };
  const saved = open && held.secretRef === open.secretRef ? { ok: true }
    : await saveGrant(d.env, held);
  if (!saved.ok) return null;
  if (had?.secretRef && had.secretRef !== ref) {
    await forget(d, i, had.secretRef);
  }
  return held;
}

async function change(d: CloudflareDeps, cf: Cf, zone: string,
  g: MarketingHostGrant, c: ChangeRequest): Promise<Applied> {
  // the old value is read and filed before anything is written over it
  const had = await marketingCfOne(cf, zone, c.recordType as string, c.name);
  if (!had.ok) return { change: c, accepted: true, problem: had.reason };
  const log = await loadLog(d.env, g.client, g.id);
  const r = marketingRecordChange(log, g, { ...c,
    before: marketingCfBefore(had.value) }, d.now,
  marketingSiteRule(g.domain, d.records));
  const filed = await appendLog(d.env, g.client, log.length, r.log);
  if (!r.decision.ok) return { change: c, accepted: false,
    problem: r.decision.refusal };
  if (!filed.ok) return { change: c, accepted: true,
    problem: "the old record could not be filed, so nothing was written" };
  const w = await cfPut(cf, zone, { type: c.recordType as "A" | "CNAME",
    name: c.name, content: c.value as string }, had.value);
  return w.ok ? { change: c, accepted: true, action: w.value }
    : { change: c, accepted: true, problem: w.reason };
}

type Restored = "restored" | "kept" | "already" | { problem: string };

/** Puts one record back to what a log line says was there, through the
 * gate; a record that no longer says what we wrote is left alone. */
export async function restoreRecord(d: CloudflareDeps, cf: Cf,
  zone: string, g: MarketingHostGrant, l: MarketingDnsChange):
Promise<Restored> {
  const type = l.recordType as "A" | "CNAME";
  const now = await marketingCfOne(cf, zone, type, l.name);
  if (!now.ok) return { problem: now.reason };
  const before = l.before ?? null;
  if (now.value?.content !== l.value) {
    return now.value?.content === before?.content ? "already" : "kept";
  }
  const log = await loadLog(d.env, g.client, g.id);
  const r = marketingRecordChange(log, g, { name: l.name, recordType: type,
    kind: before ? "record-set" : "record-remove",
    ...(before ? { value: before.content } : {}) }, d.now);
  const filed = await appendLog(d.env, g.client, log.length, r.log);
  if (!r.decision.ok) return { problem: r.decision.refusal };
  if (!filed.ok) return { problem: "the change could not be filed" };
  const w = before
    ? await cfPut(cf, zone, { type, name: l.name, content: before.content },
      now.value, before)
    : await cfRemove(cf, zone, now.value!.id);
  return w.ok ? "restored" : { problem: w.reason };
}

async function makeAll(d: CloudflareDeps, cf: Cf, zone: string,
  g: MarketingHostGrant): Promise<Applied[]> {
  const out: Applied[] = [];
  for (const c of marketingSiteChanges(g.domain, d.records)) {
    const a = await change(d, cf, zone, g, c);
    out.push(a);
    if (a.problem) break;
  }
  return out;
}

const expectOf = (d: CloudflareDeps, domain: string): SiteExpect => ({
  domain, pointsAt: { type: "A", content: d.records.ip },
  pages: [{ path: "/" }] });

async function conclude(d: CloudflareDeps, i: CloudflareInput, ref: string,
  g: MarketingHostGrant, applied: Applied[]): Promise<CloudflareOutcome> {
  const e = expectOf(d, g.domain);
  const wrong = applied.filter((a) => a.problem).map((a) => a.problem);
  const madeBy = marketingStepAgent("dns-change");
  if (wrong.length > 0) {
    // a change failed or was refused: nothing is closed, the grant stays;
    // a grant that has ended takes our copy of the token with it
    if (marketingGrantState(g, d.now) !== "active") await forget(d, i, ref);
    const check = await marketingSiteCheck(e, d.http, d.lookup, d.now);
    return { ok: true, done: false, ref, grant: g, applied, check, madeBy,
      problems: wrong.map((p) => `We could not make a change: ${p}.`),
      clientAdvice: ["The grant stays until this is fixed or it expires."] };
  }
  const closing = await marketingCloseGrant(g, e, d.http, d.lookup, d.now);
  const done = closing.grant.revokedAt !== undefined;
  const { secretRef: _gone, ...ended } = closing.grant;
  if (done) {
    await saveGrant(d.env, ended);
    await forget(d, i, ref);
  }
  return { ok: true, done, ref, grant: done ? ended : closing.grant,
    applied, madeBy,
    check: closing.check, problems: marketingPlainProblems(closing.check,
      e, d.lang), clientAdvice: done ? [marketingCfDeleteAdvice()]
      : closing.clientAdvice };
}

/** Connects the client's domain at Cloudflare with the token given. */
export async function marketingConnectCloudflare(d: CloudflareDeps,
  i: CloudflareInput): Promise<CloudflareOutcome> {
  const had = await loadGrant(d.env, i.client, `${i.job}-cloudflare`);
  const s = await sealed(d, i, had);
  if (!s) return refuse("no-token", "Paste the token into the secret "
    + "field on the job page, not into the chat.");
  const token = await opened(d, i, s.ref);
  if (!token) return refuse("no-token", "That token is no longer held.");
  const cf: Cf = { http: d.api, token };
  const ok = await marketingCfVerify(cf);
  const zone = ok.ok ? await marketingCfZone(cf, i.domain.toLowerCase())
    : ok;
  if (!zone.ok) {
    await forget(d, i, s.ref);
    return refuse(ok.ok ? "zone-not-in-grant" : "token-refused",
      `Cloudflare did not give us what we need: ${zone.reason}. Make the `
      + "token again from our link and pick the zone for your domain.");
  }
  const g = await grantOf(d, i, had, s.ref);
  if (!g) return refuse("not-saved", "The grant could not be recorded.");
  const applied = await makeAll(d, cf, zone.value.id, g);
  return conclude(d, i, s.ref, g, applied);
}
