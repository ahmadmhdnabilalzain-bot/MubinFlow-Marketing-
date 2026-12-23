// Zoho's access token lasts an hour (refresh page of the v8 API, read
// 2026-12-23): `POST {accounts}/oauth/v2/token` with the refresh token
// and `grant_type=refresh_token`. A client's sealed Zoho value may be
// that grant, as JSON; the access token is then renewed before it ends
// and kept in memory only. A plain value is used as the token it is.
// The page shows no error answer: an answer with no token is read as a
// refusal to renew, "Access Denied" or a 429 as "too often".
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import type { Ans, Json } from "./call";
import type { CrmCtx } from "./ctx";

const ACCOUNTS = new RegExp("^https://accounts\\.(zoho\\.(com|eu|in|jp|"
  + "com\\.au|com\\.cn)|zohocloud\\.ca)$");
/** Renew this long before the end. */
const EARLY_MS = 5 * 60_000;
const AGAIN = "Zoho would not renew the connection to your CRM. Please "
  + "connect Zoho CRM again.";

type Grant = { refreshToken: string; clientId: string;
  clientSecret: string; accountsUrl?: string };

function grantOf(value: string): Grant | undefined {
  try {
    const g = JSON.parse(value) as Partial<Grant>;
    return g.refreshToken && g.clientId && g.clientSecret
      ? g as Grant : undefined;
  } catch { return undefined; }
}

async function ask(ctx: CrmCtx, g: Grant):
  Ans<{ access: string; seconds: number }> {
  const root = g.accountsUrl ?? "https://accounts.zoho.com";
  if (!ACCOUNTS.test(root)) return marketingRefuse("not-connected",
    "the Zoho accounts address is not one of Zoho's");
  const q = new URLSearchParams({ refresh_token: g.refreshToken,
    client_id: g.clientId, client_secret: g.clientSecret,
    grant_type: "refresh_token" });
  let status = 0, body: Json = {};
  try {
    const res = await ctx.http({ method: "POST", headers: {},
      url: `${root}/oauth/v2/token?${q}` });
    status = res.status;
    body = JSON.parse(new TextDecoder().decode(res.body)) as Json;
  } catch {
    if (status < 400) return marketingRefuse("platform-error",
      "Zoho CRM gave no usable answer when renewing");
  }
  if (status === 429 || body.error === "Access Denied") {
    return marketingRefuse("rate-limited",
      "Zoho asked us to wait before renewing");
  }
  if (status >= 500) return marketingRefuse("platform-error",
    `Zoho CRM could not renew: HTTP ${status}`);
  const access = body.access_token, seconds = Number(body.expires_in);
  return typeof access === "string" && access.length >= 8
    ? marketingOk({ access, seconds: seconds > 0 ? seconds : 3600 })
    : marketingRefuse("token-lapsed", AGAIN);
}

/** The token to call Zoho with, from the client's sealed value. */
export async function zohoKey(ctx: CrmCtx, client: string,
  value: string): Ans<{ key: string }> {
  const g = grantOf(value);
  if (!g) return marketingOk({ key: value });
  [g.refreshToken, g.clientSecret].forEach((s) => ctx.known.add(s));
  const t = await ctx.o.clock.now();
  const now = t.ok ? Date.parse(t.instant) : Number.NaN;
  if (Number.isNaN(now)) return marketingRefuse("platform-error",
    "the clock gave no time, so no call was made");
  const have = ctx.zoho.get(client);
  if (have && have.grant === value && now < have.until - EARLY_MS) {
    return marketingOk({ key: have.access });
  }
  const a = await ask(ctx, g);
  if (!a.ok) return a;
  ctx.known.add(a.access);
  ctx.zoho.set(client, { access: a.access, grant: value,
    until: now + a.seconds * 1000 });
  return marketingOk({ key: a.access });
}
