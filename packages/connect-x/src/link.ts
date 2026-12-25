// Linking: the client's token is checked with X (who it belongs to),
// sealed at once, and the connection kept. X's pages show no call
// that lists the scopes a token holds, so none is checked here: a
// call a scope does not cover is refused by X in its own words.
import {
  MarketingConnection, marketingData,
} from "@payroll/contract";
import {
  marketingHolds, marketingIsPlainText, marketingOk, marketingRefuse,
  type MarketingConnector,
} from "@payroll/marketing/marketing";
import { appOf, exchange } from "./app";
import { send, isId, type Ans } from "./call";
import type { XCtx } from "./ctx";
import { capabilityRecords } from "./pages";
import {
  forgetSecret, openSession, sealSession, type Session,
} from "./session";

type Links = Pick<MarketingConnector, "link" | "refresh" | "unlink"
  | "accountState" | "capabilities">;
const bad = (m: string) => marketingRefuse("invalid-input", m);
const day = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export async function nowIso(ctx: XCtx): Promise<string> {
  const t = await ctx.o.clock.now();
  return t.ok ? t.instant : "1970-01-01T00:00:00.000Z";
}

/** Who a token belongs to: `GET /2/users/me`. */
async function whoIs(ctx: XCtx, client: string, token: string):
  Ans<{ id: string; name: string }> {
  const r = await send(ctx, { client }, token, { method: "GET",
    path: "2/users/me", query: { "user.fields": "username" } });
  if (!r.ok) return r;
  const d = r.json.data ?? {};
  return isId(d.id) ? marketingOk({ id: d.id,
    name: String(d.username ?? "") })
    : marketingRefuse("platform-error", "X named no account for it");
}

async function keep(ctx: XCtx, client: string, rec: unknown,
  version?: number) {
  const w = version === undefined
    ? await ctx.o.store.create(client, "connection", rec)
    : await ctx.o.store.replace(client, "connection", rec, version);
  return w.ok ? marketingOk({ connection: rec as MarketingConnection })
    : bad(w.message);
}

/** Exchanges the refresh token (single-use) for a new pair, keeps the
 * new session, forgets the old. Calls for one client share one run. */
export function renewSession(ctx: XCtx, client: string) {
  const id = `renew\n${client}`;
  const running = ctx.flying.get(id);
  if (running) return running as Ans<{ connection: MarketingConnection }>;
  const job = renew(ctx, client);
  ctx.flying.set(id, job);
  return job.finally(() => ctx.flying.delete(id));
}

async function renew(ctx: XCtx, client: string):
  Ans<{ connection: MarketingConnection }> {
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  if (!o.session.refresh) return marketingRefuse("not-linked", "the link "
    + "holds no refresh token (the scope offline.access was not given)");
  const app = await appOf(ctx);
  if (!app.ok) return app;
  const at = Date.parse(await nowIso(ctx));
  const g = await exchange(ctx, client, { grant_type: "refresh_token",
    refresh_token: o.session.refresh }, app, at);
  // Only X refusing the grant lapses it; a fault on the way does not.
  if (!g.ok) return g.code === "platform-error"
    && /^X said: HTTP 400\b/.test(g.message)
    && !/invalid_client|unauthorized_client/.test(g.message)
    ? marketingRefuse("token-lapsed", g.message) : g;
  const c = await ctx.o.store.get(client, "connection", "x");
  if (!c.ok) return marketingRefuse("not-linked", "no link to X");
  const s: Session = { ...o.session, user: g.token,
    ...(g.refresh ? { refresh: g.refresh } : {}),
    ...(g.expiresAt ? { expiresAt: g.expiresAt } : {}) };
  const sealed = await sealSession(ctx, client, s);
  if (!sealed.ok) return sealed;
  // a grant that renews itself has no end X tells: the two hours are
  // the token's alone, and are kept with it
  const { lapsesOn: _end, ...was } = c.record;
  const rec = { ...was, secretRef: sealed.ref, state: "linked" as const,
    updatedAt: await nowIso(ctx) };
  const out = await keep(ctx, client, rec, c.version);
  const gone = await forgetSecret(ctx, client, out.ok
    ? c.record.secretRef : sealed.ref);
  return gone.ok ? out : gone;
}

async function unlink(ctx: XCtx, client: string) {
  const c = await ctx.o.store.get(client, "connection", "x");
  if (!c.ok) return marketingRefuse("not-linked", "no connection");
  const { secretRef, lapsesOn: _l, ...rest } = c.record;
  const o = await openSession(ctx, client);
  const app = ctx.o.app ? await appOf(ctx) : undefined;
  if (o.ok && app?.ok) {
    // Best effort: X's page says an app revokes a token; a refusal
    // does not stop the credential being forgotten here.
    await send(ctx, { client }, "", { method: "POST",
      path: "2/oauth2/revoke", form: { token: o.session.user },
      basic: app }, [app.secret]);
  }
  // Forget first: a failure leaves the link as it was, to retry.
  const gone = await forgetSecret(ctx, client, secretRef);
  if (!gone.ok) return gone;
  return keep(ctx, client, { ...rest, state: "revoked" as const,
    updatedAt: await nowIso(ctx) }, c.version);
}

/** The linking operations. */
export function xLinks(ctx: XCtx): Links {
  const link = async (_cap: unknown, client: string, i: any) => {
    const given = marketingData(200).refine(marketingIsPlainText)
      .safeParse(i?.accountLabelData);
    if (i?.platform !== "x" || !given.success
      || typeof i.credential !== "string" || i.credential.length < 8) {
      return bad("platform, label or credential");
    }
    const who = await whoIs(ctx, client, i.credential);
    if (!who.ok) return who;
    const exp = i.expiresAt as number | undefined;
    const s: Session = { v: 1, user: i.credential, id: who.id,
      name: who.name, ...(typeof i.refreshToken === "string"
        ? { refresh: i.refreshToken } : {}),
      ...(exp ? { expiresAt: exp } : {}) };
    ctx.known.add(s.user);
    if (s.refresh) ctx.known.add(s.refresh);
    const sealed = await sealSession(ctx, client, s);
    if (!sealed.ok) return sealed;
    const old = await ctx.o.store.get(client, "connection", "x");
    const at = await nowIso(ctx);
    const rec = MarketingConnection.safeParse({ client, platform: "x",
      wayIn: i.wayIn, state: "linked", secretRef: sealed.ref,
      accountLabelData: `${given.data} - @${who.name}`.slice(0, 200),
      consents: i.consents, updatedAt: at,
      ...(exp ? { lapsesOn: day(exp) } : {}),
      ...(i.wayIn === "client-key" ? { ownKey: { savedAt: at,
        lastFour: i.credential.replace(/[^A-Za-z0-9]/g, "").slice(-4),
        lastTest: "passed" } } : {}) });
    if (!rec.success) {
      const gone = await forgetSecret(ctx, client, sealed.ref);
      return gone.ok ? bad("the connection fails its schema") : gone;
    }
    const out = await keep(ctx, client, rec.data, old.ok ? old.version
      : undefined);
    const gone = await forgetSecret(ctx, client, out.ok
      ? (old.ok ? old.record.secretRef : undefined) : sealed.ref);
    if (!gone.ok) return gone;
    return out.ok ? { ...out, linkedTo: { id: who.id, username:
      who.name } } : out;
  };
  const gated = (f: (c: string, ...a: any[]) => unknown) =>
    (cap: unknown, client: string, ...a: unknown[]) =>
      marketingHolds(cap, "link") ? f(client, ...a)
        : Promise.resolve(marketingRefuse("not-permitted",
          "the linking service alone links"));
  return {
    link: ((cap: unknown, client: string, i: unknown) =>
      marketingHolds(cap, "link") ? link(cap, client, i)
        : Promise.resolve(marketingRefuse("not-permitted",
          "the linking service alone links"))) as Links["link"],
    refresh: gated((c) => renewSession(ctx, c)) as Links["refresh"],
    unlink: gated((c) => unlink(ctx, c)) as Links["unlink"],
    accountState: async (client, platform) => {
      if (platform !== "x") return bad("platform");
      const o = await openSession(ctx, client);
      if (!o.ok) return o;
      const w = await whoIs(ctx, client, o.session.user);
      if (!w.ok) return w;
      // X's pages give no payment method or restriction flag for an
      // account: false here means none was read.
      return marketingOk({ state: { client, platform: "x",
        paymentMethodPresent: false, restricted: false,
        checkedAt: await nowIso(ctx) } });
    },
    capabilities: async (_c, platform) => marketingOk({
      capabilities: platform === "x" ? capabilityRecords() : [] }),
  };
}
