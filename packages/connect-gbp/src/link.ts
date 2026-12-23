// Linking: the client's refresh token is exchanged with Google, the
// account and location behind it are found, the scope it holds is
// checked, and the connection is kept. The token is sealed at once.
import {
  MarketingConnection, marketingData,
} from "@payroll/contract";
import {
  marketingHolds, marketingIsPlainText, marketingOk, marketingRefuse,
  type MarketingConnector,
} from "@payroll/marketing/marketing";
import type { Ans } from "./call";
import { PLATFORM, SCOPE, type GbpCtx } from "./ctx";
import { choose, locationsOf, type Want } from "./discover";
import { exchange } from "./oauth";
import { forgetSecret, openSession, sealSession, type Session }
  from "./session";

type Links = Pick<MarketingConnector, "link" | "refresh" | "unlink">;
const bad = (m: string) => marketingRefuse("invalid-input", m);

export async function stamp(ctx: GbpCtx): Promise<string> {
  const t = await ctx.o.clock.now();
  return t.ok ? t.instant : "1970-01-01T00:00:00.000Z";
}

/** Writes a connection record: new if no version, else replaced. */
export const keepOf = (ctx: GbpCtx) => async (client: string,
  rec: unknown, version?: number) => {
  const w = version === undefined
    ? await ctx.o.store.create(client, "connection", rec)
    : await ctx.o.store.replace(client, "connection", rec, version);
  return w.ok ? marketingOk({ connection: rec as MarketingConnection })
    : bad(w.message);
};

const label = (given: string, title: string) =>
  [given, title].filter(Boolean).join(" - ").slice(0, 200);

type Held = { token: string; until: number } | undefined;

/** Checks a refresh token with Google and finds the location. The
 * access token made is handed back, and held only once the link is. */
async function inspect(ctx: GbpCtx, client: string, refresh: string,
  want: Want): Ans<{ s: Session; title: string; held: Held }> {
  const t = await exchange(ctx, client, { refresh_token: refresh,
    grant_type: "refresh_token" });
  if (!t.ok) return t;
  if (!t.scope.split(" ").includes(SCOPE)) return bad("the grant does not "
    + `hold the scope ${SCOPE}; sign in again and allow it`);
  const at = await ctx.o.clock.now();
  const held = at.ok ? { token: t.access, until: Date.parse(at.instant)
    + Math.max(0, t.expiresIn - 60) * 1000 } : undefined;
  const all = await locationsOf(ctx, client, t.access);
  if (!all.ok) return all;
  const p = await choose(all.found, want);
  if (!p.ok) return p;
  return marketingOk({ held, title: p.pick.title, s: { v: 1, refresh,
    account: p.pick.account, location: p.pick.location,
    title: p.pick.title } });
}

/** Checks the link again and keeps the new state. */
export async function refreshLink(ctx: GbpCtx, client: string,
  platform: string) {
  const o = await openSession(ctx, client, platform);
  if (!o.ok) return o;
  const c = await ctx.o.store.get(client, "connection", platform);
  if (!c.ok) return marketingRefuse("not-linked", "no connection");
  const f = await inspect(ctx, client, o.session.refresh, { accountId:
    o.session.account, locationId: o.session.location });
  if (!f.ok) {
    if (f.code === "token-lapsed") await ctx.o.store.replace(client,
      "connection", { ...c.record, state: "lapsed", updatedAt:
      await stamp(ctx) }, c.version);
    return f;
  }
  if (f.held) ctx.access.set(client, f.held);
  return keepOf(ctx)(client, { ...c.record, updatedAt: await stamp(ctx) },
    c.version);
}

/** The linking operations of the connector. */
export function gbpLinks(ctx: GbpCtx): Links {
  const keep = keepOf(ctx);
  const link: Links["link"] = async (_cap, client, i) => {
    const given = marketingData(200).refine(marketingIsPlainText)
      .safeParse(i?.accountLabelData);
    if (i?.platform !== PLATFORM || !given.success
      || typeof i.credential !== "string" || i.credential.length < 8
      || i.wayIn !== "operator-app") {
      return bad("platform, way in (operator-app), label or credential");
    }
    const x = i as Want;
    const f = await inspect(ctx, client, i.credential, x);
    if (!f.ok) return f;
    const sealed = await sealSession(ctx, client, f.s);
    if (!sealed.ok) return sealed;
    const old = await ctx.o.store.get(client, "connection", PLATFORM);
    const rec = MarketingConnection.safeParse({ client, platform: PLATFORM,
      wayIn: i.wayIn, state: "linked", secretRef: sealed.ref,
      accountLabelData: label(given.data, f.title),
      consents: i.consents, updatedAt: await stamp(ctx) });
    if (!rec.success) {
      const gone = await forgetSecret(ctx, client, sealed.ref);
      return gone.ok ? bad("the connection fails its schema") : gone;
    }
    const out = await keep(client, rec.data, old.ok ? old.version
      : undefined);
    if (out.ok && f.held) ctx.access.set(client, f.held);
    const gone = await forgetSecret(ctx, client, out.ok
      ? (old.ok ? old.record.secretRef : undefined) : sealed.ref);
    if (!gone.ok) return gone;
    return out.ok ? { ...out, linkedTo: { account: f.s.account,
      location: f.s.location, title: f.title } } : out;
  };
  const refresh: Links["refresh"] = (_c, client, platform) =>
    refreshLink(ctx, client, platform);
  const unlink: Links["unlink"] = async (_c, client, platform) => {
    const c = await ctx.o.store.get(client, "connection", platform);
    if (!c.ok) return marketingRefuse("not-linked", "no connection");
    const { secretRef, lapsesOn: _l, ...rest } = c.record;
    // Forget first: a failure leaves the link as it was, to retry.
    const gone = await forgetSecret(ctx, client, secretRef);
    if (!gone.ok) return gone;
    ctx.access.delete(client);
    return keep(client, { ...rest, state: "revoked" as const,
      updatedAt: await stamp(ctx) } as MarketingConnection, c.version);
  };
  const ops = { link, refresh, unlink } as Record<string,
    (...x: unknown[]) => unknown>;
  const gated = (n: string) => (cap: unknown, ...a: unknown[]) =>
    marketingHolds(cap, "link") ? ops[n]!(cap, ...a)
      : Promise.resolve(marketingRefuse("not-permitted",
        "the linking service alone links"));
  return { link: gated("link") as Links["link"],
    refresh: gated("refresh") as Links["refresh"],
    unlink: gated("unlink") as Links["unlink"] };
}
