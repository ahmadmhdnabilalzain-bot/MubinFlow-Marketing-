// The sealed credential of one link: the access token, the refresh
// token and the profile behind them, kept together in one sealed
// value so no token sits in a plain record. An access token lives an
// hour (the pages read): one about to lapse is renewed here, once at
// a time for each client, before a call is made.
import {
  marketingOk, marketingRefuse,
} from "@payroll/marketing/marketing";
import { isUuid, type Ans } from "./api";
import { TOKEN_PURPOSE, type SnapCtx } from "./ctx";
import { tokenCall } from "./token";

/** What a link seals. `v` lets a later form be told from this one. */
export type Session = {
  v: 1; access: string; refresh?: string; profile: string;
  name?: string; expiresAt: number;
};
const SOON_MS = 60_000;

export async function nowMs(ctx: SnapCtx): Promise<number> {
  const t = await ctx.o.clock.now();
  const ms = t.ok ? Date.parse(t.instant) : NaN;
  return Number.isNaN(ms) ? 0 : ms;
}

/** Seals a session for a client; returns the secret reference. */
export async function sealSession(ctx: SnapCtx, client: string,
  s: Session): Ans<{ ref: string }> {
  const r = await ctx.o.secrets.seal(client,
    { purpose: TOKEN_PURPOSE, value: JSON.stringify(s) });
  return r.ok ? marketingOk({ ref: r.ref })
    : marketingRefuse("invalid-input", "the credential was not accepted");
}

type Opened = { session: Session; version: number; ref: string;
  record: any };

/** Opens the session of a live link; says why it cannot. */
export async function openSession(ctx: SnapCtx, client: string):
  Ans<Opened> {
  const c = await ctx.o.store.get(client, "connection", "snapchat");
  if (!c.ok) return marketingRefuse("not-linked", "no link to Snapchat");
  if (c.record.state === "lapsed") {
    return marketingRefuse("token-lapsed", "the token has lapsed");
  }
  if (c.record.state !== "linked" || !c.record.secretRef) {
    return marketingRefuse("not-linked", "Snapchat is not linked");
  }
  const o = await ctx.o.secrets.open(client, c.record.secretRef,
    ctx.o.adapter);
  if (!o.ok) return marketingRefuse("not-linked", "no token");
  try {
    const s = JSON.parse(o.value) as Session;
    if (s.v !== 1 || !s.access || !isUuid(s.profile)) throw new Error("");
    ctx.known.add(s.access);
    if (s.refresh) ctx.known.add(s.refresh);
    return marketingOk({ session: s, version: c.version,
      ref: c.record.secretRef, record: c.record });
  } catch {
    return marketingRefuse("not-linked", "the sealed credential is not "
      + "one this connector made; link again");
  }
}

/** Forgets a sealed credential; a failure is said, never ignored. */
export async function forgetSecret(ctx: SnapCtx, client: string,
  ref: string | undefined) {
  if (!ref) return marketingOk();
  const f = await ctx.o.secrets.forget(client, ref, ctx.o.adapter);
  return f.ok ? marketingOk() : marketingRefuse("platform-error",
    "the sealed credential could not be forgotten: " + f.message);
}

export async function renewNow(ctx: SnapCtx, client: string, o: Opened):
  Ans<Opened> {
  if (!o.session.refresh) return marketingRefuse("token-lapsed",
    "the access token has lapsed and no refresh token was given");
  const t = await tokenCall(ctx, client, { grant_type: "refresh_token",
    refresh_token: o.session.refresh });
  if (!t.ok) return t;
  const session: Session = { ...o.session, access: t.access,
    refresh: t.refresh ?? o.session.refresh,
    expiresAt: (await nowMs(ctx)) + t.seconds * 1000 };
  const sealed = await sealSession(ctx, client, session);
  if (!sealed.ok) return sealed;
  const w = await ctx.o.store.replace(client, "connection",
    { ...o.record, secretRef: sealed.ref }, o.version);
  if (!w.ok) {
    await forgetSecret(ctx, client, sealed.ref);
    return marketingRefuse("platform-error", w.message);
  }
  const gone = await forgetSecret(ctx, client, o.ref);
  if (!gone.ok) return gone;
  return marketingOk({ ...o, session, ref: sealed.ref,
    version: o.version + 1, record: { ...o.record,
      secretRef: sealed.ref } });
}

/** The session, renewed first if the access token is about to lapse. */
export async function liveSession(ctx: SnapCtx, client: string):
  Ans<Opened> {
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  if (o.session.expiresAt - (await nowMs(ctx)) > SOON_MS) return o;
  const id = `refresh\n${client}`;
  const run = ctx.flying.get(id) as Promise<Awaited<Ans<Opened>>>
    | undefined;
  if (run) return run;
  const job = renewNow(ctx, client, o);
  ctx.flying.set(id, job);
  try { return await job; } finally { ctx.flying.delete(id); }
}
