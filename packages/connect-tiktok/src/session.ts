// The sealed credential of one link: the client's access and refresh
// tokens, kept together in one sealed value so no token sits in a
// plain record. TikTok's access token lasts 2 hours and its refresh
// token is replaced at every refresh, so a session that is due is
// renewed before it is used, and the new one is sealed at once.
import type { MarketingConnection } from "@payroll/contract";
import {
  marketingOk, marketingRefuse,
} from "@payroll/marketing/marketing";
import { send, isOpenId, type Ans } from "./api";
import { TOKEN_PURPOSE, type TtCtx } from "./ctx";
import { NEEDS_READ, NEEDS_WRITE } from "./pages";

/** What a link seals. `v` lets a later form be told from this one. */
export type Session = {
  v: 1; access: string; refresh?: string; openId: string;
  /** Scopes the client granted; unknown for a bare access token. */
  scopes?: string[];
  /** When (ms since 1970) each token stops working, if known. */
  accessAt?: number; refreshAt?: number;
  name?: string;
  /** Advertising link only: the advertiser accounts it reaches. */
  advertisers?: string[];
  /** Advertising link only: it reads, and makes no campaign. */
  readOnly?: boolean;
};

/** Scopes the connector uses that the client has not granted. A bare
 * access token says nothing of its scopes: none is named missing. */
export const missingOf = (s: Session): string[] => s.scopes
  ? [...NEEDS_READ, ...NEEDS_WRITE].filter((n) => !s.scopes!.includes(n))
  : [];

// Source: content API scope string, comma-separated; API for Business,
// "Marketing API Authentication" (business-api.tiktok.com/portal/docs/
// marketing-api-authentication/v1.3), read 2026-12-11: `scope` is
// number[] (for example [4]), the IDs of the "Permission scope"
// appendix. Both forms are kept as strings.
/** Scopes from either form; undefined when none is named. */
export function scopesOf(raw: unknown): string[] | undefined {
  const list = typeof raw === "string" ? raw.split(",")
    : Array.isArray(raw) ? raw : undefined;
  if (!list) return undefined;
  return list.filter((x) => typeof x === "string"
    || (typeof x === "number" && Number.isFinite(x)))
    .map((x) => String(x).trim()).filter(Boolean);
}

/** Renew when the access token has less than this to live. */
const MARGIN_MS = 120_000;

export async function nowMs(ctx: TtCtx): Promise<number | undefined> {
  const t = await ctx.o.clock.now();
  const ms = t.ok ? Date.parse(t.instant) : Number.NaN;
  return Number.isNaN(ms) ? undefined : ms;
}

/** Seals a session for a client; returns the secret reference. */
export async function sealSession(ctx: TtCtx, client: string,
  s: Session): Ans<{ ref: string }> {
  [s.access, s.refresh ?? ""].forEach((t) => ctx.known.add(t));
  const r = await ctx.o.secrets.seal(client,
    { purpose: TOKEN_PURPOSE, value: JSON.stringify(s) });
  return r.ok ? marketingOk({ ref: r.ref })
    : marketingRefuse("invalid-input", "the credential was not accepted");
}

type Opened = { session: Session; version: number;
  record: MarketingConnection };

/** Opens the session of a live link as it is, due or not. */
export async function openRaw(ctx: TtCtx, client: string,
  platform = "tiktok"): Ans<Opened> {
  const c = await ctx.o.store.get(client, "connection", platform);
  if (!c.ok) return marketingRefuse("not-linked", "no link to TikTok");
  if (c.record.state === "lapsed") {
    return marketingRefuse("token-lapsed", "the token has lapsed");
  }
  if (c.record.state !== "linked" || !c.record.secretRef) {
    return marketingRefuse("not-linked", "TikTok is not linked");
  }
  const o = await ctx.o.secrets.open(client, c.record.secretRef,
    ctx.o.adapter);
  if (!o.ok) return marketingRefuse("not-linked", "no token");
  try {
    const s = JSON.parse(o.value) as Session;
    if (s.v !== 1 || !s.access || !isOpenId(s.openId)) {
      throw new Error("form");
    }
    ctx.known.add(s.access);
    if (s.refresh) ctx.known.add(s.refresh);
    return marketingOk({ session: s, version: c.version,
      record: c.record });
  } catch {
    return marketingRefuse("not-linked", "the sealed credential is not "
      + "one this connector made; link again");
  }
}

/** Forgets a sealed credential; a failure is said, never ignored. */
export async function forgetSecret(ctx: TtCtx, client: string,
  ref: string | undefined) {
  if (!ref) return marketingOk();
  const f = await ctx.o.secrets.forget(client, ref, ctx.o.adapter);
  return f.ok ? marketingOk() : marketingRefuse("platform-error",
    "the sealed credential could not be forgotten: " + f.message);
}

/** The application's key and secret, opened for this call only. */
export async function appOf(ctx: TtCtx): Ans<{ key: string;
  secret: string }> {
  const a = ctx.o.app;
  if (!a) return marketingRefuse("not-linked", "the application's key "
    + "and secret (secret purpose platform-app) were not given");
  const [k, s] = await Promise.all([
    ctx.o.secrets.open(a.holder, a.keyRef, a.adapter),
    ctx.o.secrets.open(a.holder, a.secretRef, a.adapter)]);
  if (!k.ok || !s.ok) return marketingRefuse("not-linked", "the "
    + "application's key or secret could not be opened");
  ctx.known.add(s.value);
  return marketingOk({ key: k.value, secret: s.value });
}

/** Turns a token answer into a session. The secret goes in the form
 * body, where the page puts it, and is scrubbed from every message. */
export async function tokenCall(ctx: TtCtx, client: string,
  form: Record<string, string>, secret: string): Ans<{ s: Session }> {
  const r = await send(ctx, { client }, "", { method: "POST",
    path: "/v2/oauth/token/", form }, [secret]);
  if (!r.ok) return r;
  const j = r.json;
  const at = await nowMs(ctx);
  if (typeof j.access_token !== "string" || j.access_token.length < 8
    || !isOpenId(j.open_id) || at === undefined) {
    return marketingRefuse("platform-error", "TikTok gave no usable "
      + "token");
  }
  const sc = scopesOf(j.scope);
  const secs = (n: unknown) => Number(n) > 0 ? at + Number(n) * 1000
    : undefined;
  const a = secs(j.expires_in), f = secs(j.refresh_expires_in);
  return marketingOk({ s: { v: 1, access: j.access_token,
    openId: j.open_id, ...(typeof j.refresh_token === "string"
      ? { refresh: j.refresh_token } : {}),
    ...(sc ? { scopes: sc } : {}),
    ...(a ? { accessAt: a } : {}), ...(f ? { refreshAt: f } : {}) } });
}

/** Renews a due session, seals the new one before anything else and
 * points the connection at it. */
async function renew(ctx: TtCtx, client: string, o: Opened):
  Ans<Opened> {
  const { session: s } = o;
  if (!s.refresh) return marketingRefuse("token-lapsed", "the access "
    + "token has lapsed and no refresh token was kept");
  const app = await appOf(ctx);
  if (!app.ok) return app;
  const t = await tokenCall(ctx, client, { client_key: app.key,
    client_secret: app.secret, grant_type: "refresh_token",
    refresh_token: s.refresh }, app.secret);
  if (!t.ok) return t;
  const next: Session = { ...s, ...t.s,
    ...(t.s.scopes ? {} : s.scopes ? { scopes: s.scopes } : {}) };
  const sealed = await sealSession(ctx, client, next);
  if (!sealed.ok) return sealed;
  const rec = { ...o.record, secretRef: sealed.ref } as MarketingConnection;
  const w = await ctx.o.store.replace(client, "connection", rec,
    o.version);
  if (!w.ok) {
    await forgetSecret(ctx, client, sealed.ref);
    return marketingRefuse("platform-error", "the renewed token could "
      + "not be kept: " + w.message);
  }
  const gone = await forgetSecret(ctx, client, o.record.secretRef);
  if (!gone.ok) return gone;
  return marketingOk({ session: next, version: w.version,
    record: rec });
}

/** Opens the session of a live link, renewed first if it is due.
 * Two calls at once share one renewal: a second use of the old
 * refresh token would fail. */
export async function openSession(ctx: TtCtx, client: string):
  Ans<Opened> {
  const o = await openRaw(ctx, client);
  if (!o.ok) return o;
  const at = await nowMs(ctx);
  if (at === undefined) return marketingRefuse("platform-error",
    "the clock gave no time, so no call was made");
  const { accessAt, refreshAt } = o.session;
  if (accessAt === undefined || accessAt - at > MARGIN_MS) return o;
  if (refreshAt !== undefined && refreshAt <= at) {
    return marketingRefuse("token-lapsed", "the refresh token has "
      + "lapsed; the client must sign in again");
  }
  const id = `renew\n${client}`;
  const running = ctx.flying.get(id) as Ans<Opened> | undefined;
  if (running) return running;
  const job = renew(ctx, client, o);
  ctx.flying.set(id, job);
  try { return await job; } finally { ctx.flying.delete(id); }
}
