// The sealed credential of one link: the access token, the refresh
// token, the channel behind them, kept together in one sealed value so
// no identifier or token sits in a plain record. The access token is
// renewed from the refresh token when it nears its end (the auth page).
import {
  marketingOk, marketingRefuse,
} from "@payroll/marketing/marketing";
import { send, isId, type Ans } from "./call";
import {
  HOST, PLATFORM, TOKEN_PURPOSE, type YtCtx,
} from "./ctx";

/** What a link seals. `v` lets a later form be told from this one. */
export type Session = {
  v: 1; access: string; refresh?: string;
  /** The instant (ms) the access token ends, if the platform said. */
  until?: number; channel: string; title: string; uploads: string;
  /** The scopes the platform said were granted, if it said. */
  scope?: string;
};

const SKEW_MS = 60_000;

export async function nowIso(ctx: YtCtx): Promise<string> {
  const t = await ctx.o.clock.now();
  return t.ok ? t.instant : "1970-01-01T00:00:00.000Z";
}

/** Seals a session for a client; returns the secret reference. */
export async function sealSession(ctx: YtCtx, client: string,
  s: Session): Ans<{ ref: string }> {
  const r = await ctx.o.secrets.seal(client,
    { purpose: TOKEN_PURPOSE, value: JSON.stringify(s) });
  return r.ok ? marketingOk({ ref: r.ref })
    : marketingRefuse("invalid-input", "the credential was not accepted");
}

/** Opens the session of a live link; says why it cannot. */
export async function openSession(ctx: YtCtx, client: string):
  Ans<{ session: Session; version: number }> {
  const c = await ctx.o.store.get(client, "connection", PLATFORM);
  if (!c.ok) return marketingRefuse("not-linked", "no link to the platform");
  if (c.record.state === "lapsed") {
    return marketingRefuse("token-lapsed", "the grant has lapsed");
  }
  if (c.record.state !== "linked" || !c.record.secretRef) {
    return marketingRefuse("not-linked", "the platform is not linked");
  }
  const o = await ctx.o.secrets.open(client, c.record.secretRef,
    ctx.o.adapter);
  if (!o.ok) return marketingRefuse("not-linked", "no token");
  try {
    const s = JSON.parse(o.value) as Session;
    if (s.v !== 1 || !s.access || !isId(s.channel) || !isId(s.uploads)) {
      throw new Error("form");
    }
    ctx.known.add(s.access);
    if (s.refresh) ctx.known.add(s.refresh);
    return marketingOk({ session: s, version: c.version });
  } catch {
    return marketingRefuse("not-linked", "the sealed credential is not "
      + "one this connector made; link again");
  }
}

/** Forgets a sealed credential; a failure is said, never ignored. */
export async function forgetSecret(ctx: YtCtx, client: string,
  ref: string | undefined) {
  if (!ref) return marketingOk();
  const f = await ctx.o.secrets.forget(client, ref, ctx.o.adapter);
  return f.ok ? marketingOk() : marketingRefuse("platform-error",
    "the sealed credential could not be forgotten: " + f.message);
}

/** The application's id and secret, opened for this call only. */
export async function appOf(ctx: YtCtx):
  Ans<{ id: string; secret: string }> {
  const a = ctx.o.app;
  if (!a) return marketingRefuse("not-linked", "the application's id and "
    + "secret (secret purpose platform-app) were not given");
  const [id, sec] = await Promise.all([
    ctx.o.secrets.open(a.holder, a.idRef, a.adapter),
    ctx.o.secrets.open(a.holder, a.secretRef, a.adapter)]);
  if (!id.ok || !sec.ok) return marketingRefuse("not-linked", "the "
    + "application's id or secret could not be opened");
  ctx.known.add(sec.value);
  return marketingOk({ id: id.value, secret: sec.value });
}

/** Marks the link lapsed, only while it still holds the refused grant. */
async function lapsed(ctx: YtCtx, client: string, s: Session) {
  const o = await openSession(ctx, client);
  if (!o.ok || o.session.access !== s.access) return;
  const c = await ctx.o.store.get(client, "connection", PLATFORM);
  if (c.ok && c.record.state === "linked") {
    await ctx.o.store.replace(client, "connection", { ...c.record,
      state: "lapsed", updatedAt: await nowIso(ctx) }, o.version);
  }
}

/** Gets a new access token from the refresh token, seals the new
 * session, points the link at it and forgets the old one. */
export async function renewAccess(ctx: YtCtx, client: string,
  s: Session): Ans<{ session: Session }> {
  if (!s.refresh) return marketingRefuse("token-lapsed", "the access "
    + "token ended and the grant holds no refresh token; link again");
  const app = await appOf(ctx);
  if (!app.ok) return app;
  const r = await send(ctx, { client, platform: PLATFORM }, "", {
    method: "POST", url: HOST.token, form: { grant_type: "refresh_token",
      client_id: app.id, client_secret: app.secret,
      refresh_token: s.refresh } }, [app.secret]);
  if (!r.ok) {
    if (r.code === "token-lapsed") await lapsed(ctx, client, s);
    return r;
  }
  const a = r.json.access_token, secs = Number(r.json.expires_in);
  if (typeof a !== "string" || a.length < 8 || a.length > 4096) {
    return marketingRefuse("platform-error", "YouTube gave no usable "
      + "token");
  }
  ctx.known.add(a);
  const at = Date.parse(await nowIso(ctx));
  const next: Session = { ...s, access: a,
    ...(secs > 0 ? { until: at + secs * 1000 } : {}),
    ...(typeof r.json.scope === "string" ? { scope: r.json.scope } : {}) };
  // The link may have changed while Google answered (another renewal, a
  // new grant, an unlink). What is there now stands.
  const now = await openSession(ctx, client);
  if (!now.ok) return now;
  if (now.session.access !== s.access) {
    return marketingOk({ session: now.session });
  }
  const sealed = await sealSession(ctx, client, next);
  if (!sealed.ok) return sealed;
  const c = await ctx.o.store.get(client, "connection", PLATFORM);
  if (!c.ok) return marketingRefuse("not-linked", "no connection");
  const w = await ctx.o.store.replace(client, "connection", { ...c.record,
    secretRef: sealed.ref, updatedAt: await nowIso(ctx) }, now.version);
  if (!w.ok) {
    await forgetSecret(ctx, client, sealed.ref);
    const won = await openSession(ctx, client);
    return won.ok && won.session.access !== s.access
      ? marketingOk({ session: won.session })
      : marketingRefuse("platform-error", w.message);
  }
  const gone = await forgetSecret(ctx, client, c.record.secretRef);
  return gone.ok ? marketingOk({ session: next }) : gone;
}

/** Runs `f` with a live access token. A token near its end is renewed
 * first; one refused as unauthorised is renewed once and the call run
 * again (an unauthorised call touched nothing). */
export async function authed<T extends object>(ctx: YtCtx, client: string,
  f: (token: string, s: Session) => Ans<T>): Ans<T> {
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  let s = o.session;
  const at = Date.parse(await nowIso(ctx));
  if (s.until !== undefined && s.refresh && at >= s.until - SKEW_MS) {
    const n = await renewAccess(ctx, client, s);
    if (!n.ok) return n;
    s = n.session;
  }
  const first = await f(s.access, s);
  if (first.ok || first.code !== "token-lapsed" || !s.refresh) {
    return first;
  }
  const n = await renewAccess(ctx, client, s);
  if (!n.ok) return n;
  return f(n.session.access, n.session);
}
