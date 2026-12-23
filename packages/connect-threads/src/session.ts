// The sealed credential of one link: the client's access token and the
// account behind it, kept in one sealed value so no token sits in a
// plain record.
import {
  marketingOk, marketingRefuse,
} from "@payroll/marketing/marketing";
import { TOKEN_PURPOSE, type ThreadsCtx } from "./ctx";
import { isId, type Ans } from "./call";

/** What a link seals. `v` lets a later form be told from this one. */
export type Session = { v: 1; user: string; id: string; name: string;
  /** When this token was taken (ms); Threads renews one only after a
   * day. */
  since?: number };

export async function sealSession(ctx: ThreadsCtx, client: string,
  s: Session): Ans<{ ref: string }> {
  const r = await ctx.o.secrets.seal(client,
    { purpose: TOKEN_PURPOSE, value: JSON.stringify(s) });
  return r.ok ? marketingOk({ ref: r.ref })
    : marketingRefuse("invalid-input", "the credential was not accepted");
}

/** Opens the session of a live link; says why it cannot. */
export async function openSession(ctx: ThreadsCtx, client: string):
  Ans<{ session: Session; version: number }> {
  const c = await ctx.o.store.get(client, "connection", "threads");
  if (!c.ok) return marketingRefuse("not-linked", "no link to Threads");
  if (c.record.state === "lapsed") {
    return marketingRefuse("token-lapsed", "the token has lapsed");
  }
  if (c.record.state !== "linked" || !c.record.secretRef) {
    return marketingRefuse("not-linked", "Threads is not linked");
  }
  const o = await ctx.o.secrets.open(client, c.record.secretRef,
    ctx.o.adapter);
  if (!o.ok) return marketingRefuse("not-linked", "no token: the secret "
    + "of the link could not be opened (purpose platform-token)");
  try {
    const s = JSON.parse(o.value) as Session;
    if (s.v !== 1 || !s.user || !isId(s.id)) throw new Error("form");
    ctx.known.add(s.user);
    return marketingOk({ session: s, version: c.version });
  } catch {
    return marketingRefuse("not-linked", "the sealed credential is not "
      + "one this connector made; link again");
  }
}

/** Forgets a sealed credential; a failure is said, never ignored. */
export async function forgetSecret(ctx: ThreadsCtx, client: string,
  ref: string | undefined) {
  if (!ref) return marketingOk();
  const f = await ctx.o.secrets.forget(client, ref, ctx.o.adapter);
  return f.ok ? marketingOk() : marketingRefuse("platform-error",
    "the sealed credential could not be forgotten: " + f.message);
}
