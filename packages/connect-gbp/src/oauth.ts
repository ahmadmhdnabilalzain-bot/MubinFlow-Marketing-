// The token address of Google's OAuth (page read 2026-12-07): the code
// of a sign-in is exchanged for a refresh token and an access token,
// and a refresh token is exchanged for a new access token. The OAuth
// client's secret goes in the form body of the call (the page's own
// form), never in an address; it is never logged or kept, and is
// scrubbed from every message.
import {
  marketingOk, marketingRefuse,
} from "@payroll/marketing/marketing";
import { HOSTS, type GbpCtx } from "./ctx";
import { nowMs, platformWho, send, type Ans } from "./call";

/** The OAuth client's id and secret, opened for this call only. */
export async function appOf(ctx: GbpCtx):
  Ans<{ id: string; secret: string }> {
  const a = ctx.o.app;
  if (!a) return marketingRefuse("not-linked", "the OAuth client's id "
    + "and secret (secret purpose platform-app) were not given");
  const [id, sec] = await Promise.all([
    ctx.o.secrets.open(a.holder, a.idRef, a.adapter),
    ctx.o.secrets.open(a.holder, a.secretRef, a.adapter)]);
  if (!id.ok || !sec.ok) return marketingRefuse("not-linked", "the OAuth "
    + "client's id or secret could not be opened");
  ctx.known.add(sec.value);
  return marketingOk({ id: id.value, secret: sec.value });
}

export type Tokens = {
  access: string; expiresIn: number; refresh?: string; scope: string;
  refreshExpiresIn?: number;
};

/** One call to the token address; the tokens in the answer are kept
 * out of every later message. `invalid_grant` is a lapsed grant. */
export async function exchange(ctx: GbpCtx, client: string,
  form: Record<string, string>): Ans<Tokens> {
  const app = await appOf(ctx);
  if (!app.ok) return app;
  const r = await send(ctx, platformWho(client), "", { method: "POST",
    url: HOSTS.token, form: { client_id: app.id,
      client_secret: app.secret, ...form } },
  [app.secret, form.code ?? "", form.refresh_token ?? ""]);
  if (!r.ok) return /invalid_grant/.test(r.message)
    ? marketingRefuse("token-lapsed", r.message) : r;
  const j = r.json;
  if (typeof j.access_token !== "string" || j.access_token.length < 8) {
    return marketingRefuse("platform-error", "Google gave no usable "
      + "access token");
  }
  ctx.known.add(j.access_token);
  if (typeof j.refresh_token === "string") ctx.known.add(j.refresh_token);
  const n = (v: unknown) => Number(v) > 0 ? Number(v) : undefined;
  const refreshIn = n(j.refresh_token_expires_in);
  return marketingOk({ access: j.access_token,
    expiresIn: n(j.expires_in) ?? 300,
    scope: typeof j.scope === "string" ? j.scope : "",
    ...(typeof j.refresh_token === "string"
      ? { refresh: j.refresh_token } : {}),
    ...(refreshIn ? { refreshExpiresIn: refreshIn } : {}) });
}

/** An access token for a client: the one made lately, or a new one
 * from the refresh token. */
export async function accessFor(ctx: GbpCtx, client: string,
  refresh: string): Ans<{ token: string; scope?: string }> {
  const at = await nowMs(ctx);
  const held = ctx.access.get(client);
  if (held && at !== undefined && held.until > at) {
    return marketingOk({ token: held.token });
  }
  const t = await exchange(ctx, client, { refresh_token: refresh,
    grant_type: "refresh_token" });
  if (!t.ok) return t;
  if (at !== undefined) ctx.access.set(client, { token: t.access,
    until: at + Math.max(0, t.expiresIn - 60) * 1000 });
  return marketingOk({ token: t.access, scope: t.scope });
}
