// The token address: the exchange of a sign-in code and the use of a
// refresh token, from the Public Profile "Get Started" and Marketing
// API "Authentication" pages (read 2026-12-07). The app's id and
// secret go in the form body of the call, as the pages show, never in
// an address, and are kept out of every message.
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { send, type Ans } from "./api";
import { ACCOUNTS, TOKEN_SECONDS, type SnapCtx } from "./ctx";

/** What the token address gave. */
export type Tokens = { access: string; refresh?: string; seconds: number };

/** The app's id and secret, opened for this call only. */
export async function appOf(ctx: SnapCtx):
  Ans<{ id: string; secret: string }> {
  const a = ctx.o.app;
  if (!a) return marketingRefuse("not-linked", "the OAuth app's id and "
    + "secret (secret purpose platform-app) were not given");
  const [id, sec] = await Promise.all([
    ctx.o.secrets.open(a.holder, a.idRef, a.adapter),
    ctx.o.secrets.open(a.holder, a.secretRef, a.adapter)]);
  if (!id.ok || !sec.ok) return marketingRefuse("not-linked", "the OAuth "
    + "app's id or secret could not be opened");
  ctx.known.add(sec.value);
  return marketingOk({ id: id.value, secret: sec.value });
}

const ok = (v: unknown, min: number): v is string =>
  typeof v === "string" && v.length >= min && v.length <= 4096;

/** One call to the token address; `fields` adds to the form. */
export async function tokenCall(ctx: SnapCtx, client: string,
  fields: Record<string, string>): Ans<Tokens> {
  const app = await appOf(ctx);
  if (!app.ok) return app;
  const secrets = [fields.code, fields.refresh_token].filter(Boolean)
    .map(String);
  const r = await send(ctx, { client, platform: "snapchat" }, "", {
    method: "POST", url: `${ACCOUNTS}/login/oauth2/access_token`,
    form: { ...fields, client_id: app.id, client_secret: app.secret } },
  [app.secret, ...secrets]);
  if (!r.ok) {
    // only a refusal of the grant ends a link; our application being
    // wrong (401, invalid_client) or a fault is tried again
    const ours = r.code === "token-lapsed"
      || /invalid_client|unauthorized_client/.test(r.message);
    if (ours) return marketingRefuse("platform-error", r.message);
    return fields.grant_type === "refresh_token"
      && /^Snapchat said: HTTP 400\b/.test(r.message)
      ? marketingRefuse("token-lapsed", r.message) : r;
  }
  const { access_token: a, refresh_token: f, expires_in: s } = r.json;
  if (!ok(a, 8)) return marketingRefuse("platform-error",
    "Snapchat gave no usable token");
  ctx.known.add(a);
  if (ok(f, 8)) ctx.known.add(f);
  return marketingOk({ access: a, ...(ok(f, 8) ? { refresh: f } : {}),
    seconds: Number(s) > 0 ? Number(s) : TOKEN_SECONDS });
}
