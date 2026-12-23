// Zoho's access token lasts an hour (refresh page of the v8 API, read
// 2026-12-23): `POST {accounts}/oauth/v2/token` with the refresh token
// and `grant_type=refresh_token`. A client's sealed Zoho value may be
// that grant, as JSON; the access token is then renewed before it ends
// and kept in memory only. A plain value is used as the token it is.
// The page shows no error answer, so none is guessed at: any answer
// with no token asks for a person; only HTTP 429 is read as a wait.
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { scrub, tidy, type Ans, type Json } from "./call";
import type { CrmCtx } from "./ctx";

const ACCOUNTS = new RegExp("^https://accounts\\.(zoho\\.(com|eu|in|jp|"
  + "com\\.au|com\\.cn)|zohocloud\\.ca)$");
/** Renew this long before the end. */
const EARLY_MS = 5 * 60_000;
/** How long a refused grant is left alone. */
const AGAIN_MS = 86_400_000;
const AGAIN = "Zoho would not renew the connection to your CRM. A person "
  + "needs to check it and, if need be, connect Zoho CRM again.";
const PARTS = ["refreshToken", "clientId", "clientSecret"] as const;
/** Said when a plain token is refused: there is nothing to renew from. */
export const NO_GRANT = "The Zoho token is no longer taken and no refresh "
  + "grant is sealed for this client (refreshToken, clientId and "
  + "clientSecret), so it cannot be renewed. Connect Zoho CRM again.";

type Grant = { refreshToken: string; clientId: string;
  clientSecret: string; accountsUrl?: string };

/** The grant a sealed value holds; nothing for a plain token. */
function grantOf(value: string): Partial<Grant> | undefined {
  if (!value.trimStart().startsWith("{")) return undefined;
  try {
    return JSON.parse(value) as Partial<Grant>;
  } catch { return {}; }
}

/** Zoho's own word for a refusal, if it gave one. */
const theirs = (ctx: CrmCtx, error: unknown) =>
  error ? `, ${scrub(tidy(error, 60), [...ctx.known])}` : "";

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
  if (status === 429) {
    return marketingRefuse("rate-limited",
      "Zoho asked us to wait before renewing");
  }
  if (status >= 500) return marketingRefuse("platform-error",
    `Zoho CRM could not renew: HTTP ${status}`);
  const access = body.access_token, seconds = Number(body.expires_in);
  return typeof access === "string" && access.length >= 8
    ? marketingOk({ access, seconds: seconds > 0 ? seconds : 3600 })
    : marketingRefuse("token-lapsed", `${AGAIN} (Zoho answered HTTP ${
      status}${theirs(ctx, body.error)})`);
}

/** The token to call Zoho with, from the client's sealed value. */
export async function zohoKey(ctx: CrmCtx, client: string,
  value: string): Ans<{ key: string }> {
  const found = grantOf(value);
  if (!found) return marketingOk({ key: value });
  const lacks = PARTS.filter((p) => !found[p]);
  if (lacks.length > 0) return marketingRefuse("not-connected", "the "
    + `sealed Zoho grant lacks ${lacks.join(" and ")}`);
  const g = found as Grant;
  [g.refreshToken, g.clientSecret].forEach((s) => ctx.known.add(s));
  const t = await ctx.o.clock.now();
  const now = t.ok ? Date.parse(t.instant) : Number.NaN;
  if (Number.isNaN(now)) return marketingRefuse("platform-error",
    "the clock gave no time, so no call was made");
  const have = ctx.zoho.get(client);
  if (have && have.grant === value && now < have.until - EARLY_MS) {
    return marketingOk({ key: have.access });
  }
  const no = ctx.zohoRefused.get(client);
  if (no && no.grant === value && now < no.until) {
    return marketingRefuse("token-lapsed", no.why);
  }
  const a = await ask(ctx, g);
  if (!a.ok) {
    if (a.code === "token-lapsed") ctx.zohoRefused.set(client,
      { grant: value, until: now + AGAIN_MS, why: a.message });
    return a;
  }
  ctx.known.add(a.access);
  ctx.zoho.set(client, { access: a.access, grant: value,
    until: now + a.seconds * 1000 });
  return marketingOk({ key: a.access });
}
