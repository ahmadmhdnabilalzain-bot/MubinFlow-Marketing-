// Linking: the client's token is checked with Pinterest (whose
// account it is, by `GET /v5/user_account`), sealed at once, and the
// connection kept. The pages read show no call listing a token's
// scopes, so none is checked: Pinterest refuses a call a scope does
// not cover, in its own words. Renewal and sign-in are not built here.
import { MarketingConnection, marketingData } from "@payroll/contract";
import {
  marketingHolds, marketingIsPlainText, marketingOk, marketingRefuse,
} from "@payroll/marketing/marketing";
import { send, isId, nowMs, type Ans } from "./call";
import { PLATFORM, type PinConnection, type PinCtx } from "./ctx";
import { capabilityRecords, type PinCapability } from "./pages";
import {
  forgetSecret, openSession, sealSession, type Session,
} from "./session";

const bad = (m: string) => marketingRefuse("invalid-input", m);
const day = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const only = () => marketingRefuse("not-permitted",
  "the linking service alone links");

async function nowIso(ctx: PinCtx): Promise<string> {
  const ms = await nowMs(ctx);
  return new Date(ms ?? 0).toISOString();
}

/** Who a token belongs to: `GET /v5/user_account`. */
async function whoIs(ctx: PinCtx, client: string, token: string):
  Ans<{ id: string; name: string }> {
  const r = await send(ctx, { client }, token, { method: "GET",
    path: "user_account" });
  if (!r.ok) return r;
  const d = r.json;
  return isId(d.id) ? marketingOk({ id: d.id,
    name: String(d.username ?? "") })
    : marketingRefuse("platform-error", "Pinterest named no account "
      + "for it");
}

/** The record as the contract's schema sees it (platform swapped for
 * a listed id, since the contract has no `pinterest` yet). */
const valid = (r: PinConnection) =>
  MarketingConnection.safeParse({ ...r, platform: "x" });

async function link(ctx: PinCtx, client: string, i: any): Ans<object> {
  const given = marketingData(200).refine(marketingIsPlainText)
    .safeParse(i?.accountLabelData);
  if (i?.platform !== PLATFORM || !given.success
    || typeof i.credential !== "string" || i.credential.length < 8) {
    return bad("platform, label or credential");
  }
  const who = await whoIs(ctx, client, i.credential);
  if (!who.ok) return who;
  const exp = i.expiresAt as number | undefined;
  const s: Session = { v: 1, user: i.credential, id: who.id,
    name: who.name, ...(exp ? { expiresAt: exp } : {}) };
  ctx.known.add(s.user);
  const sealed = await sealSession(ctx, client, s);
  if (!sealed.ok) return sealed;
  const old = await ctx.connections.get(client);
  const at = await nowIso(ctx);
  const rec = { client, platform: PLATFORM, wayIn: i.wayIn,
    state: "linked", secretRef: sealed.ref, consents: i.consents,
    accountLabelData: `${given.data} - @${who.name}`.slice(0, 200),
    updatedAt: at, ...(exp ? { lapsesOn: day(exp) } : {}),
    ...(i.wayIn === "client-key" ? { ownKey: { savedAt: at,
      lastFour: i.credential.replace(/[^A-Za-z0-9]/g, "").slice(-4),
      lastTest: "passed" } } : {}) } as PinConnection;
  if (!valid(rec).success) {
    const gone = await forgetSecret(ctx, client, sealed.ref);
    return gone.ok ? bad("the connection fails its schema") : gone;
  }
  await ctx.connections.put(client, rec);
  const gone = await forgetSecret(ctx, client, old?.secretRef);
  if (!gone.ok) return gone;
  return marketingOk({ connection: rec, linkedTo: { id: who.id,
    username: who.name } });
}

async function unlink(ctx: PinCtx, client: string): Ans<object> {
  const c = await ctx.connections.get(client);
  if (!c) return marketingRefuse("not-linked", "no connection");
  // Forget first: a failure leaves the link as it was, to retry.
  const gone = await forgetSecret(ctx, client, c.secretRef);
  if (!gone.ok) return gone;
  const { secretRef: _s, lapsesOn: _l, ...rest } = c;
  const rec = { ...rest, state: "revoked",
    updatedAt: await nowIso(ctx) } as PinConnection;
  await ctx.connections.put(client, rec);
  return marketingOk({ connection: rec });
}

/** The linking operations. */
export function pinLinks(ctx: PinCtx) {
  return {
    link: async (cap: unknown, client: string, i: unknown) =>
      marketingHolds(cap, "link") ? link(ctx, client, i) : only(),
    refresh: async (cap: unknown) => !marketingHolds(cap, "link")
      ? only() : marketingRefuse("operation-not-offered", "renewal of a "
        + "Pinterest token is not built in this release: link again"),
    unlink: async (cap: unknown, client: string) =>
      marketingHolds(cap, "link") ? unlink(ctx, client) : only(),
    accountState: async (client: string, platform: unknown) => {
      if (platform !== PLATFORM) return bad("platform");
      const o = await openSession(ctx, client);
      if (!o.ok) return o;
      const w = await whoIs(ctx, client, o.session.user);
      if (!w.ok) return w;
      // The page shows no payment method or restriction flag: false
      // here means none was read.
      return marketingOk({ state: { client, platform: PLATFORM,
        paymentMethodPresent: false, restricted: false,
        checkedAt: await nowIso(ctx) } });
    },
    capabilities: async (_c: string, platform: unknown): Ans<{
      capabilities: PinCapability[] }> => marketingOk({
      capabilities: platform === PLATFORM ? capabilityRecords() : [] }),
  };
}
