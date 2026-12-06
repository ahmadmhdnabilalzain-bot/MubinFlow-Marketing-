// The sealed credential of one link: the client's token, the Page and
// the Instagram account behind it, kept together in one sealed value
// so no identifier or token sits in a plain record.
import {
  marketingOk, marketingRefuse,
} from "@payroll/marketing/marketing";
import { TOKEN_PURPOSE, type MetaCtx } from "./ctx";
import type { Ans } from "./graph";

/** What a link seals. `v` lets a later form be told from this one. */
export type Session = {
  v: 1; user: string; page: string; pageToken: string;
  ig?: string; igName?: string; pageName?: string;
};

/** Seals a session for a client; returns the secret reference. */
export async function sealSession(ctx: MetaCtx, client: string,
  s: Session): Ans<{ ref: string }> {
  const r = await ctx.o.secrets.seal(client,
    { purpose: TOKEN_PURPOSE, value: JSON.stringify(s) });
  return r.ok ? marketingOk({ ref: r.ref })
    : marketingRefuse("invalid-input", "the credential was not accepted");
}

/** Opens the session of a live link; says why it cannot. */
export async function openSession(ctx: MetaCtx, client: string,
  platform: string): Ans<{ session: Session; version: number }> {
  const c = await ctx.o.store.get(client, "connection", platform);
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
    if (s.v !== 1 || !s.user || !s.page) throw new Error("form");
    return marketingOk({ session: s, version: c.version });
  } catch {
    return marketingRefuse("not-linked", "the sealed credential is not "
      + "one this connector made; link again");
  }
}
