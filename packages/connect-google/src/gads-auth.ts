// Sign-in for the Google Ads read connector: the same path as the
// other Google readers (OAuth client and refresh token sealed in
// Secrets, an access token kept in memory only), plus the developer
// token Google Ads asks for on every call. Only two calls can leave
// this file: GET customers:listAccessibleCustomers and POST
// customers/{id}/googleAds:search (a query, which cannot change an
// account). A call is made once, never repeated.
import type {
  MarketingAdapterCapability, MarketingSecrets,
} from "@payroll/marketing/marketing";
import { marketingOk } from "@payroll/marketing/marketing";
import { refuse, scrub, words } from "./answer";
import { bound } from "./call";
import { MAX_BYTES, makeFetchHttp, withTimeout, type Http } from
  "./http";
import { makeGate } from "./gsc-gate";
import { TOKEN_ADDRESS } from "./gsc-limits";
import { ADS_HOST, ADS_SCOPE, ADS_VERSIONS_OK } from "./gads-limits";

export type AdsOptions = {
  secrets: MarketingSecrets;
  cap: MarketingAdapterCapability;
  holder: string;
  app: { idRef: string; secretRef: string };
  refreshRef: string;
  /** The sealed Google Ads developer token. Optional: Google ended
   * developer tokens on 2026-09-09 and ignores one; it is sent only
   * when set, and a ref that is set but cannot be opened is refused. */
  developerTokenRef?: string;
  /** The manager account the sign-in goes through; digits only. */
  loginCustomerId?: string;
  /** The API version asked for; v26 if unset. */
  version?: string;
  now: () => number;
  http?: Http; timeoutMs?: number; maxBytes?: number;
  maxCalls?: number;
};

export type Reply = ReturnType<typeof refuse>
  | { ok: true; json: any };
export type AdsOp = {
  accessible(): Promise<Reply>;
  search(customer: string, query: string, page?: string):
  Promise<Reply>;
  calls(): number;
};

/** Why an address is not one of the two reads, or null. */
export function adsNotRead(method: string, url: string): string | null {
  let u: URL;
  try { u = new URL(url); } catch { return "the address is not valid"; }
  const p = u.pathname;
  const v = p.split("/")[1] ?? "";
  if (u.origin !== ADS_HOST || !ADS_VERSIONS_OK.test(v)) {
    return "only the Google Ads API address is called";
  }
  const read = (method === "GET" && p === `/${v}/customers:`
    + "listAccessibleCustomers")
    || (method === "POST" && new RegExp(`^/${v}/customers/\\d{1,15}`
      + "/googleAds:search$").test(p));
  return read ? null : "only a search or the list of accessible "
    + "accounts is sent to Google Ads";
}

export function createAdsReader(o: AdsOptions) {
  const bytes = bound(o.maxBytes, MAX_BYTES);
  const http = withTimeout(o.http ?? makeFetchHttp(bytes),
    bound(o.timeoutMs, 30000));
  const max = bound(o.maxCalls, 20);
  const gate = makeGate(o.now);
  const known = new Set<string>();
  let held: { token: string; until: number } | null = null;
  const clean = (s: string) => [...known].reduce(
    (t, v) => scrub(t, v), s);
  const token = async () => {
    if (held && held.until > o.now()) return marketingOk({
      token: held.token });
    const t = await exchange(o, http, known);
    if (!t.ok) return t;
    held = { token: t.token, until: o.now()
      + Math.max(0, t.expiresIn - 60) * 1000 };
    return marketingOk({ token: t.token });
  };
  const send = async (key: string, method: "GET" | "POST", url: string,
    body?: object): Promise<Reply> => {
    const no = adsNotRead(method, url);
    if (no) return refuse("invalid-input", no);
    const slow = gate.admit(key, {});
    if (slow) return refuse("rate-limited", `google ads: ${slow}`);
    const k = await token();
    if (!k.ok) return k;
    const dev = o.developerTokenRef
      ? await open(o, o.developerTokenRef) : undefined;
    if (dev === null) return refuse("not-connected", "google ads is "
      + "not connected: the developer token could not be opened");
    if (dev) known.add(dev);
    const res = await attempt(http, method, url, hdrs(o, k.token, dev),
      body);
    return answer(res, { gate, key, clean, now: o.now,
      drop: () => { held = null; } });
  };
  return { begin(): AdsOp {
    let n = 0;
    const one = (key: string, m: "GET" | "POST", u: string,
      b?: object): Promise<Reply> => {
      if (n >= max) return Promise.resolve(refuse("rate-limited",
        `google ads: one operation may make ${max} calls; no more `
        + "were made"));
      n += 1;
      return send(key, m, u, b);
    };
    const base = `${ADS_HOST}/${o.version ?? "v26"}`;
    return {
      accessible: () => one("ads", "GET",
        `${base}/customers:listAccessibleCustomers`),
      search: (c, q, page) => one(`ads:${c}`, "POST",
        `${base}/customers/${c}/googleAds:search`,
        { query: q, ...(page ? { pageToken: page } : {}) }),
      calls: () => n,
    };
  } };
}

async function open(o: AdsOptions, ref: string): Promise<string | null> {
  try {
    const r = await o.secrets.open(o.holder, ref, o.cap);
    return r.ok && r.value.length > 0 ? r.value : null;
  } catch { return null; }
}

export const hdrs = (o: AdsOptions, token: string, dev?: string) => ({
  authorization: `Bearer ${token}`,
  ...(dev ? { "developer-token": dev } : {}),
  "content-type": "application/json",
  ...(o.loginCustomerId ? { "login-customer-id": o.loginCustomerId }
    : {}) });

async function attempt(http: Http, method: "GET" | "POST", url: string,
  headers: Record<string, string>, body?: object) {
  try {
    return await http({ method, url, headers,
      ...(body ? { body: JSON.stringify(body) } : {}) });
  } catch { return null; }
}

type Ctx = { gate: ReturnType<typeof makeGate>; key: string;
  clean: (s: string) => string; now: () => number; drop: () => void };

function answer(res: Awaited<ReturnType<Http>> | null, c: Ctx): Reply {
  if (res === null) return refuse("provider-error", "google ads: the "
    + "call went out and no answer came");
  if (res.status >= 300 && res.status < 400) return refuse(
    "provider-error", `google ads: HTTP ${res.status}, a redirect is `
    + "refused");
  if (res.status >= 200 && res.status < 300) {
    try {
      return marketingOk({ json: JSON.parse(
        new TextDecoder().decode(res.body)) as any });
    } catch { return refuse("provider-error", "google ads: the answer "
      + "was not JSON"); }
  }
  const said = `google ads: ${c.clean(words(res, ""))}`;
  if (res.status === 429) {
    const given = Number(res.headers["retry-after"]);
    const secs = given > 0 && given <= 86400 ? given : 60;
    c.gate.block(c.key, c.now() + secs * 1000);
    return refuse("rate-limited", `${said}; come back after ${
      new Date(c.now() + secs * 1000).toISOString()}`);
  }
  if (res.status === 401) c.drop();
  if (res.status === 401 || res.status === 403) return refuse(
    "not-connected", `${said}; the sign-in, the developer token or the `
    + "access to the account was not accepted");
  return refuse(res.status === 404 ? "not-found"
    : res.status === 400 ? "invalid-input" : "provider-error", said);
}

async function exchange(o: AdsOptions, http: Http, known: Set<string>):
Promise<{ ok: true; token: string; expiresIn: number }
| ReturnType<typeof refuse>> {
  const [id, sec, rt] = await Promise.all([open(o, o.app.idRef),
    open(o, o.app.secretRef), open(o, o.refreshRef)]);
  if (id === null || sec === null || rt === null) return refuse(
    "not-connected", "google sign-in is not connected: the OAuth "
    + "client or the refresh token could not be opened");
  known.add(sec); known.add(rt);
  const form = new URLSearchParams({ client_id: id, client_secret: sec,
    refresh_token: rt, grant_type: "refresh_token",
    scope: ADS_SCOPE }).toString();
  let res;
  try {
    res = await http({ method: "POST", url: TOKEN_ADDRESS, headers: {
      "content-type": "application/x-www-form-urlencoded" },
    body: form });
  } catch { res = null; }
  let j: any = {};
  try { j = JSON.parse(new TextDecoder().decode(res?.body)); } catch {}
  // the token address being down is not a grant that was revoked
  if (res && (res.status === 429 || res.status >= 500)) return refuse(
    "provider-error", `google sign-in: the token address answered `
    + `HTTP ${res.status}; try again later`);
  if (!res || res.status !== 200 || typeof j.access_token !== "string"
    || j.access_token.length < 8) return refuse("not-connected",
    `google sign-in ${/invalid_grant/.test(String(j.error))
      ? "lapsed: the grant was revoked or expired"
      : "was refused or gave no answer"}`);
  known.add(j.access_token);
  return { ok: true, token: j.access_token,
    expiresIn: Number(j.expires_in) > 0 ? Number(j.expires_in) : 300 };
}
