// The one approved Google Ads writer: it creates a search campaign,
// paused, from a plan the dry run (gads-build.ts) has already shaped.
// Facts, read 2026-12-20 on developers.google.com/google-ads/api:
//  - GoogleAdsService.Mutate: POST /v26/customers/{id}/googleAds:mutate
//    with "mutateOperations"; "partial_failure" false (the default)
//    means all operations run in one transaction or none does;
//    "validate_only" checks without changing anything.
//  - A resource made and used in one request carries a temporary name
//    with a negative id, unique across every resource type.
//  - Campaign.contains_eu_political_advertising is a self-declaration
//    the advertiser makes; this writer always declares "does not".
// What it never does: start a campaign (the campaign and every ad are
// PAUSED), raise a limit (a budget over the caller's limit is refused
// and no budget is ever updated), update or remove anything (create
// operations only), or send a second request for one key unless the
// caller has looked in the account and reopened it (gads-find.ts). The
// only address it writes to is the mutate address (adsNotWrite below).
import {
  marketingOk, type MarketingStoreOps,
} from "@payroll/marketing/marketing";
import { refuse, scrub, words } from "./answer";
import { bound } from "./call";
import { hdrs, type AdsOptions, type Reply } from "./gads-auth";
import { buildPlan, type Change, type DryRun } from "./gads-build";
import { ADS_HOST, ADS_SCOPE, ADS_VERSIONS_OK } from "./gads-limits";
import type { Plan } from "./gads-plan";
import { writtenKeys, type WrittenKeys } from "./gads-once";
import { makeGate } from "./gsc-gate";
import { TOKEN_ADDRESS } from "./gsc-limits";
import { MAX_BYTES, makeFetchHttp, withTimeout, type Http } from
  "./http";

export type Op = Record<string, any>;
/** The caller's ceiling; the writer never goes past it. */
export type WriteLimit = { dailyBudget: number; currency: string };
export type WriteOptions = AdsOptions & {
  /** Where what each key has done is kept, and for which client. */
  store: MarketingStoreOps; client: string;
  /** A test seam: the plan's builder; the final check still runs. */
  build?: (p: Plan) => DryRun;
};
export type Written = { applied: boolean; validatedOnly: boolean;
  campaign?: string; resources: string[] };

const MAX_OPS = 200;
const KINDS = ["campaignBudgetOperation", "campaignOperation",
  "campaignCriterionOperation", "adGroupOperation",
  "adGroupCriterionOperation", "adGroupAdOperation", "assetOperation",
  "campaignAssetOperation"];
const EU = "DOES_NOT_CONTAIN_EU_POLITICAL_ADVERTISING";

/** Why an address is not the one mutate call, or null. */
export function adsNotWrite(method: string, url: string):
string | null {
  let u: URL;
  try { u = new URL(url); } catch { return "the address is not valid"; }
  const v = u.pathname.split("/")[1] ?? "";
  const ok = method === "POST" && u.origin === ADS_HOST
    && ADS_VERSIONS_OK.test(v) && new RegExp(`^/${v}/customers/\\d{1,15}`
      + "/googleAds:mutate$").test(u.pathname) && u.search === "";
  return ok ? null : "only the Google Ads mutate address is written to";
}

const micros = (n: number) => Math.round(n * 1e6);

/** Why these operations may not be sent: the final check, made on
 * what would go out, whatever built it. */
export function mutateWhy(ops: Op[], limit: WriteLimit): string[] {
  const out: string[] = [];
  if (ops.length === 0 || ops.length > MAX_OPS) out.push(
    `a request holds 1 to ${MAX_OPS} operations`);
  if (!(Number.isFinite(limit.dailyBudget) && limit.dailyBudget > 0)) {
    out.push("the caller's limit is a sum above zero");
  }
  for (const op of ops) {
    const keys = Object.keys(op);
    const kind = keys[0] ?? "";
    const body = op[kind];
    if (keys.length !== 1 || !KINDS.includes(kind)
      || Object.keys(body ?? {}).join() !== "create") {
      out.push(`${kind || "an operation"}: only create is allowed`);
      continue;
    }
    out.push(...createWhy(kind, body.create, limit));
  }
  return out;
}

function createWhy(kind: string, c: Op, limit: WriteLimit): string[] {
  if (kind === "campaignOperation" && c.status !== "PAUSED") return [
    "a campaign must be created PAUSED; none is started"];
  if (kind === "campaignOperation" && c.geoTargetTypeSetting
    ?.positiveGeoTargetType !== "PRESENCE") return [
    "a campaign targets presence only, never interest in a place"];
  if (kind === "adGroupAdOperation" && c.status !== "PAUSED") return [
    "an ad must be created PAUSED; none is started"];
  if (kind === "campaignBudgetOperation") {
    const m = Number(c.amountMicros);
    if (!(m > 0) || m > micros(limit.dailyBudget)) return [`the daily `
      + `budget is over the limit of ${limit.dailyBudget} `
      + `${limit.currency}; a limit is never raised`];
  }
  return [];
}

/** The dry run's changes as mutate operations. An asset is made, then
 * linked to the campaign; a campaign carries the EU declaration. */
export function toOps(customer: string, changes: Change[]): Op[] {
  const out: Op[] = [];
  let n = 100;
  for (const { operation } of changes) {
    const { linkTo, ...op } = operation as Op;
    if (op.campaignOperation) op.campaignOperation = { create: {
      ...op.campaignOperation.create, containsEuPoliticalAdvertising:
        EU } };
    if (!linkTo) { out.push(op); continue; }
    n += 1;
    const name = `customers/${customer}/assets/-${n}`;
    const a = op.assetOperation.create;
    out.push({ assetOperation: { create: { ...a, resourceName: name } } },
      { campaignAssetOperation: { create: { campaign: linkTo,
        asset: name, fieldType: a.sitelinkAsset ? "SITELINK"
          : "CALLOUT" } } });
  }
  return out;
}

async function secret(o: AdsOptions, ref: string, known: Set<string>) {
  try {
    const r = await o.secrets.open(o.holder, ref, o.cap);
    if (r.ok && r.value.length > 0) { known.add(r.value); return r.value; }
  } catch { /* a sealed value that cannot be opened */ }
  return null;
}

async function signIn(o: AdsOptions, http: Http, known: Set<string>):
Promise<{ ok: true; token: string } | ReturnType<typeof refuse>> {
  const [id, sec, rt] = await Promise.all([secret(o, o.app.idRef, known),
    secret(o, o.app.secretRef, known), secret(o, o.refreshRef, known)]);
  if (id === null || sec === null || rt === null) return refuse(
    "not-connected", "google sign-in is not connected: the OAuth "
    + "client or the refresh token could not be opened");
  const form = new URLSearchParams({ client_id: id, client_secret: sec,
    refresh_token: rt, grant_type: "refresh_token", scope: ADS_SCOPE });
  let j: any = {};
  try {
    const r = await http({ method: "POST", url: TOKEN_ADDRESS, headers: {
      "content-type": "application/x-www-form-urlencoded" },
    body: form.toString() });
    j = r.status === 200 ? JSON.parse(new TextDecoder().decode(r.body))
      : {};
  } catch { /* no answer */ }
  if (typeof j.access_token !== "string" || j.access_token.length < 8) {
    return refuse("not-connected", "google sign-in was refused or "
      + "gave no answer");
  }
  known.add(j.access_token);
  return { ok: true, token: j.access_token };
}

type Post = (customer: string, body: object) => Promise<Reply>;

/** One signed request to the mutate address; never repeated. */
export function poster(o: AdsOptions): Post {
  const http = withTimeout(o.http ?? makeFetchHttp(bound(o.maxBytes,
    MAX_BYTES)), bound(o.timeoutMs, 30000));
  const gate = makeGate(o.now);
  const known = new Set<string>();
  const clean = (s: string) => [...known].reduce(
    (t, v) => scrub(t, v), s);
  return async (customer, body) => {
    const url = `${ADS_HOST}/${o.version ?? "v26"}/customers/${customer}`
      + "/googleAds:mutate";
    const no = adsNotWrite("POST", url);
    if (no) return refuse("invalid-input", no);
    const slow = gate.admit(`write:${customer}`, { perMinute: 6 });
    if (slow) return refuse("rate-limited", `google ads: ${slow}`);
    const t = await signIn(o, http, known);
    if (!t.ok) return t;
    const dev = o.developerTokenRef
      ? await secret(o, o.developerTokenRef, known) : undefined;
    if (dev === null) return refuse("not-connected", "google ads is "
      + "not connected: the developer token could not be opened");
    return send(http, url, hdrs(o, t.token, dev), body, clean);
  };
}

/** The writer; one request is made once and never repeated. */
export function createAdsWriter(o: WriteOptions) {
  const post = poster(o);
  const kept = writtenKeys(o.store, o.client, o.now);
  return { create: (plan: Plan, limit: WriteLimit, key: string,
    validateOnly = false) => create(o, post, kept, plan, limit, key,
    validateOnly), reopen: (key: string) => kept.reopen(key) };
}

async function send(http: Http, url: string,
  headers: Record<string, string>, body: object,
  clean: (s: string) => string): Promise<Reply> {
  let res;
  try {
    res = await http({ method: "POST", url, headers,
      body: JSON.stringify(body) });
  } catch { res = null; }
  if (res === null) return refuse("provider-error", "google ads: the "
    + "call went out and no answer came; it is not repeated");
  if (res.status >= 200 && res.status < 300) {
    try {
      return marketingOk({ json: JSON.parse(
        new TextDecoder().decode(res.body)) as any });
    } catch { return refuse("provider-error", "google ads: the answer "
      + "was not JSON"); }
  }
  const said = `google ads: ${clean(words(res, ""))}`;
  if (res.status === 401 || res.status === 403) return refuse(
    "not-connected", `${said}; the sign-in, the developer token or the `
    + "access to the account was not accepted");
  if ([500, 502, 503, 504].includes(res.status)) return refuse(
    "provider-error", `google ads answered, try again: ${said
      .replace(/^google ads: /, "")}`);
  return refuse(res.status === 429 ? "rate-limited"
    : res.status === 400 ? "invalid-input" : "provider-error", said);
}

async function create(o: WriteOptions, post: Post, kept: WrittenKeys,
  plan: Plan, limit: WriteLimit, key: string, validateOnly: boolean) {
  const dry = (o.build ?? buildPlan)(plan);
  const ops = toOps(plan.customer, dry.changes);
  const why = [...dry.problems, ...(plan.currency === limit.currency ? []
    : ["the plan's currency is not the limit's"]),
  ...(plan.currency === "AED" ? []
    : ["the plan's money is in dirhams (AED)"]),
  ...(dry.ready ? mutateWhy(ops, limit) : [])];
  if (why.length > 0) return refuse("invalid-input",
    `nothing was sent: ${why.join("; ")}`);
  const body = { mutateOperations: ops,
    ...(validateOnly ? { validateOnly: true } : {}) };
  if (validateOnly) {
    const r = await post(plan.customer, body);
    return r.ok ? marketingOk({ written: written(r.json, true),
      repeat: false }) : r;
  }
  // the first day moves with the calendar: the key already names it
  const taken = await kept.take(key, { plan: { ...plan, campaign: {
    ...plan.campaign, startDate: undefined } }, limit });
  if (!taken.ok) return taken;
  if (taken.written) return marketingOk({ written: taken.written,
    repeat: true });
  await taken.sending();
  const r = await post(plan.customer, body);
  if (!r.ok) {
    // Anything but an unclear answer left the account untouched.
    if (r.code !== "provider-error") await taken.release();
    else await taken.unclear();
    return r;
  }
  const w = written(r.json, false);
  await taken.done(w);
  return marketingOk({ written: w, repeat: false });
}

function written(j: any, validateOnly: boolean): Written {
  const res: string[] = [];
  for (const m of j?.mutateOperationResponses ?? []) {
    for (const v of Object.values(m ?? {})) {
      const n = (v as any)?.resourceName;
      if (typeof n === "string") res.push(n);
    }
  }
  const campaign = res.find((n) => /\/campaigns\/\d+$/.test(n));
  return { applied: !validateOnly, validatedOnly: validateOnly,
    ...(campaign ? { campaign } : {}), resources: res };
}
