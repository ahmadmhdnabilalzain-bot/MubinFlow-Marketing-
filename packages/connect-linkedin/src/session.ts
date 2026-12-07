// The sealed credential of one link: the member's token, the Page
// behind it and what the token was granted, kept together in one
// sealed value so no identifier or token sits in a plain record.
import {
  marketingOk, marketingRefuse,
} from "@payroll/marketing/marketing";
import { isOrg, type Ans } from "./api";
import { TOKEN_PURPOSE, type LiCtx } from "./ctx";

/** What a link seals. `v` lets a later form be told from this one. */
export type Session = {
  v: 1; token: string; org: string; orgName?: string;
  refresh?: string; scopes?: string[];
};

/** Seals a session for a client; returns the secret reference. */
export async function sealSession(ctx: LiCtx, client: string,
  s: Session): Ans<{ ref: string }> {
  const r = await ctx.o.secrets.seal(client,
    { purpose: TOKEN_PURPOSE, value: JSON.stringify(s) });
  return r.ok ? marketingOk({ ref: r.ref })
    : marketingRefuse("invalid-input", "the credential was not accepted");
}

/** Opens the session of a live link; says why it cannot. */
export async function openSession(ctx: LiCtx, client: string):
  Ans<{ session: Session; version: number }> {
  const c = await ctx.o.store.get(client, "connection", "linkedin");
  if (!c.ok) return marketingRefuse("not-linked", "no link to the platform");
  if (c.record.state === "lapsed") {
    return marketingRefuse("token-lapsed", "the token has lapsed");
  }
  if (c.record.state !== "linked" || !c.record.secretRef) {
    return marketingRefuse("not-linked", "the platform is not linked");
  }
  const o = await ctx.o.secrets.open(client, c.record.secretRef,
    ctx.o.adapter);
  if (!o.ok) return marketingRefuse("not-linked", "no token");
  try {
    const s = JSON.parse(o.value) as Session;
    if (s.v !== 1 || !s.token || !isOrg(s.org)) throw new Error("form");
    ctx.known.add(s.token);
    if (s.refresh) ctx.known.add(s.refresh);
    return marketingOk({ session: s, version: c.version });
  } catch {
    return marketingRefuse("not-linked", "the sealed credential is not "
      + "one this connector made; link again");
  }
}

/** Forgets a sealed credential; a failure is said, never ignored. */
export async function forgetSecret(ctx: LiCtx, client: string,
  ref: string | undefined) {
  if (!ref) return marketingOk();
  const f = await ctx.o.secrets.forget(client, ref, ctx.o.adapter);
  return f.ok ? marketingOk() : marketingRefuse("platform-error",
    "the sealed credential could not be forgotten: " + f.message);
}

/** The application's id and secret, opened for this call only. */
export async function appOf(ctx: LiCtx): Ans<{ id: string;
  secret: string }> {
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
