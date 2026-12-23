// OAuth for the three read-only services. The operator seals the OAuth
// client's id and secret and each client's refresh token in Secrets;
// here the refresh token is exchanged for an access token (kept in
// memory only, never stored), which goes in the Authorization header
// and nowhere else. Every call is a read: a GET, or a POST to one of
// the fixed read-only addresses below. A call is made once, never
// repeated; a refusal's words are scrubbed of every secret seen.
import type {
  MarketingAdapterCapability, MarketingSecrets,
} from "@payroll/marketing/marketing";
import { marketingOk } from "@payroll/marketing/marketing";
import { refuse, scrub, words } from "./answer";
import { MAX_BYTES, makeFetchHttp, withTimeout, type Http } from
  "./http";
import { bound } from "./call";
import { makeGate, type Window } from "./gsc-gate";
import { GSC_LIMITS, READ_SCOPES, TOKEN_ADDRESS, type ReadService }
  from "./gsc-limits";

export type OauthOptions = {
  secrets: MarketingSecrets;
  /** Covers the purposes the OAuth client and token are sealed under. */
  cap: MarketingAdapterCapability;
  holder: string;
  /** The Google Cloud project's OAuth client, sealed by the operator. */
  app: { idRef: string; secretRef: string };
  /** This client's refresh token, sealed by the operator. */
  refreshRef: string;
  /** Milliseconds now; a test passes a fixed clock. */
  now: () => number;
  http?: Http; timeoutMs?: number; maxBytes?: number;
  /** Calls one operation may make; 20 if unset. */
  maxCalls?: number;
};

/** The only POST addresses: each one reads, none writes. */
const READ_POSTS = [
  "https://www.googleapis.com/webmasters/v3/sites/[^/]+/searchAnalytics"
    + "/query",
  "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect",
  "https://analyticsdata.googleapis.com/v1beta/properties/[0-9]+:"
    + "(runReport|runRealtimeReport|batchRunReports)",
].map((p) => new RegExp(`^${p}$`));
const READ_HOSTS = ["www.googleapis.com", "searchconsole.googleapis.com",
  "analyticsdata.googleapis.com", "tagmanager.googleapis.com"];

export type Target = { service: ReadService; key: string;
  window?: Window };
export type Reply = ReturnType<typeof refuse>
  | { ok: true; json: any };
export type Operation = {
  get(t: Target, url: string): Promise<Reply>;
  post(t: Target, url: string, body: object): Promise<Reply>;
  calls(): number;
};
export type Reader = { begin(): Operation;
  /** For a caller that holds a balance: refuse `key` for a while. */
  hold(key: string, remaining: number, untilMs: number): void };

export function createReader(o: OauthOptions): Reader {
  const bytes = bound(o.maxBytes, MAX_BYTES);
  const http = withTimeout(o.http ?? makeFetchHttp(bytes),
    bound(o.timeoutMs, 30000));
  const max = bound(o.maxCalls, 20);
  const gate = makeGate(o.now);
  const known = new Set<string>();
  let held: { token: string; until: number; scope: string } | null =
    null;
  const clean = (s: string) => [...known].reduce(
    (t, v) => scrub(t, v), s);
  const token = async (service: ReadService) => {
    const scope = READ_SCOPES[service];
    if (held && held.until > o.now() && held.scope === scope) {
      return marketingOk({ token: held.token });
    }
    const t = await exchange(o, http, known, scope);
    if (!t.ok) return t;
    held = { token: t.token, scope, until: o.now()
      + Math.max(0, t.expiresIn - 60) * 1000 };
    return marketingOk({ token: t.token });
  };
  const send = async (method: "GET" | "POST", t: Target, url: string,
    body?: object): Promise<Reply> => {
    const bad = notRead(method, url);
    if (bad) return refuse("invalid-input", bad);
    const slow = gate.admit(t.key, t.window ?? {});
    if (slow) return refuse("rate-limited", `google ${t.service}: ${
      slow}`);
    const k = await token(t.service);
    if (!k.ok) return k;
    return reply(t, await attempt(http, method, url, k.token, body),
      { gate, clean, drop: () => { held = null; }, now: o.now });
  };
  return {
    hold: (key, remaining, untilMs) => gate.low(key, remaining, untilMs),
    begin() {
      let n = 0;
      const one = (m: "GET" | "POST", t: Target, u: string,
        b?: object) => {
        if (n >= max) return Promise.resolve(refuse("rate-limited",
          `google ${t.service}: one operation may make ${max} calls; `
          + "no more were made"));
        n += 1;
        return send(m, t, u, b);
      };
      return { get: (t, u) => one("GET", t, u),
        post: (t, u, b) => one("POST", t, u, b), calls: () => n };
    },
  };
}

/** Why an address is not a read, or null when it is. */
export function notRead(method: string, url: string): string | null {
  let u: URL;
  try { u = new URL(url); } catch { return "the address is not valid"; }
  if (u.protocol !== "https:" || !READ_HOSTS.includes(u.host)) {
    return "only the read-only Google addresses are called";
  }
  if (method === "GET") return null;
  return READ_POSTS.some((r) => r.test(u.origin + u.pathname))
    ? null : "a POST that is not one of the fixed read addresses is "
      + "refused";
}

async function attempt(http: Http, method: "GET" | "POST", url: string,
  token: string, body?: object) {
  try {
    return await http({ method, url, headers: { authorization:
      `Bearer ${token}`, ...(body ? { "content-type":
      "application/json" } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}) });
  } catch { return null; }
}

type Ctx = { gate: ReturnType<typeof makeGate>;
  clean: (s: string) => string; drop: () => void; now: () => number };

function reply(t: Target, res: Awaited<ReturnType<Http>> | null,
  c: Ctx): Reply {
  const name = `google ${t.service}`;
  if (res === null) return refuse("provider-error",
    `${name}: the call went out and no answer came`);
  if (res.status >= 300 && res.status < 400) return refuse(
    "provider-error", `${name}: HTTP ${res.status}, a redirect is `
    + "refused");
  if (res.status >= 200 && res.status < 300) {
    try {
      return marketingOk({ json: JSON.parse(
        new TextDecoder().decode(res.body)) as any });
    } catch {
      return refuse("provider-error", `${name}: the answer was not JSON`);
    }
  }
  return fail(t, res, c, name);
}

function fail(t: Target, res: Awaited<ReturnType<Http>>, c: Ctx,
  name: string): Reply {
  const said = `${name}: ${c.clean(words(res, ""))}`;
  let status = "", reason = "";
  try {
    const e = JSON.parse(new TextDecoder().decode(res.body)).error;
    status = String(e?.status ?? "");
    reason = String(e?.errors?.[0]?.reason ?? "");
  } catch { /* not JSON */ }
  if (res.status === 429 || status === "RESOURCE_EXHAUSTED"
    || /quota|ratelimit/i.test(reason)) {
    const given = Number(res.headers["retry-after"]);
    const secs = Number.isFinite(given) && given > 0 && given <= 86400
      ? given : t.service === "gsc" ? GSC_LIMITS.waitAfterLoadSeconds
        : 60;
    const until = c.now() + secs * 1000;
    c.gate.block(t.key, until);
    return refuse("rate-limited", `${said}; come back after ${
      new Date(until).toISOString()}`);
  }
  if (res.status === 401) {
    c.drop();
    return refuse("not-connected", `${said}; the sign-in was not `
      + "accepted");
  }
  if (res.status === 403) return refuse("not-connected", `${said}; `
    + "this sign-in has no read access to the target");
  return refuse(res.status === 404 ? "not-found"
    : res.status === 400 ? "invalid-input" : "provider-error", said);
}

async function exchange(o: OauthOptions, http: Http, known: Set<string>,
  scope: string): Promise<{ ok: true; token: string; expiresIn: number }
  | ReturnType<typeof refuse>> {
  const open = async (ref: string) => {
    try { return await o.secrets.open(o.holder, ref, o.cap); }
    catch { return { ok: false as const }; }
  };
  const [id, sec, rt] = await Promise.all([open(o.app.idRef),
    open(o.app.secretRef), open(o.refreshRef)]);
  if (!id.ok || !sec.ok || !rt.ok) return refuse("not-connected",
    "google sign-in is not connected: the OAuth client or the refresh "
    + "token could not be opened");
  for (const v of [sec.value, rt.value]) known.add(v);
  const form = new URLSearchParams({ client_id: id.value,
    client_secret: sec.value, refresh_token: rt.value,
    grant_type: "refresh_token", scope }).toString();
  let res;
  try {
    res = await http({ method: "POST", url: TOKEN_ADDRESS, headers: {
      "content-type": "application/x-www-form-urlencoded" },
    body: form });
  } catch { res = null; }
  if (!res) return refuse("provider-error", "google sign-in: no answer "
    + "came from the token address");
  let j: any = {};
  try { j = JSON.parse(new TextDecoder().decode(res.body)); } catch {}
  // the token address being down is not a grant that was revoked
  if (res.status === 429 || res.status >= 500) return refuse(
    "provider-error", `google sign-in: the token address answered `
    + `HTTP ${res.status}; try again later`);
  if (res.status !== 200 || typeof j.access_token !== "string"
    || j.access_token.length < 8) {
    const lapsed = /invalid_grant/.test(String(j.error));
    return refuse("not-connected", `google sign-in ${lapsed
      ? "lapsed: the grant was revoked or expired"
      : `was refused (HTTP ${res.status})`}`);
  }
  known.add(j.access_token);
  return { ok: true, token: j.access_token,
    expiresIn: Number(j.expires_in) > 0 ? Number(j.expires_in) : 300 };
}
