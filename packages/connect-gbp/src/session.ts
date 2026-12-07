// The sealed credential of one link: the client's refresh token and
// the account and location behind it, kept together in one sealed value
// so no identifier or token sits in a plain record.
import {
  marketingOk, marketingRefuse,
} from "@payroll/marketing/marketing";
import { PLATFORM, TOKEN_PURPOSE, type GbpCtx } from "./ctx";
import { isId, type Ans } from "./call";

/** What a link seals. `v` lets a later form be told from this one. */
export type Session = {
  v: 1; refresh: string; account: string; location: string;
  title?: string;
};

/** The resource name of the linked location, in the v4 form. */
export const locName = (s: Session) =>
  `accounts/${s.account}/locations/${s.location}`;

/** Seals a session for a client; returns the secret reference. */
export async function sealSession(ctx: GbpCtx, client: string,
  s: Session): Ans<{ ref: string }> {
  const r = await ctx.o.secrets.seal(client,
    { purpose: TOKEN_PURPOSE, value: JSON.stringify(s) });
  return r.ok ? marketingOk({ ref: r.ref })
    : marketingRefuse("invalid-input", "the credential was not accepted");
}

/** Opens the session of a live link; says why it cannot. */
export async function openSession(ctx: GbpCtx, client: string,
  platform: string = PLATFORM): Ans<{ session: Session; version: number }> {
  const c = await ctx.o.store.get(client, "connection", platform);
  if (!c.ok) return marketingRefuse("not-linked", "no link to the platform");
  if (c.record.state === "lapsed") {
    return marketingRefuse("token-lapsed", "the grant has lapsed");
  }
  if (c.record.state !== "linked" || !c.record.secretRef) {
    return marketingRefuse("not-linked", "the platform is not linked");
  }
  const o = await ctx.o.secrets.open(client, c.record.secretRef,
    ctx.o.adapter);
  if (!o.ok) return marketingRefuse("not-linked", "no credential");
  try {
    const s = JSON.parse(o.value) as Session;
    if (s.v !== 1 || !s.refresh || !isId(s.account)
      || !isId(s.location)) throw new Error("form");
    ctx.known.add(s.refresh);
    return marketingOk({ session: s, version: c.version });
  } catch {
    return marketingRefuse("not-linked", "the sealed credential is not "
      + "one this connector made; link again");
  }
}

/** Forgets a sealed credential; a failure is said, never ignored. */
export async function forgetSecret(ctx: GbpCtx, client: string,
  ref: string | undefined) {
  if (!ref) return marketingOk();
  const f = await ctx.o.secrets.forget(client, ref, ctx.o.adapter);
  return f.ok ? marketingOk() : marketingRefuse("platform-error",
    "the sealed credential could not be forgotten: " + f.message);
}
