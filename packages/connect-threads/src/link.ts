// Linking: the client's token is checked with Threads (who it belongs
// to: `GET /me`), sealed at once, and the connection kept. The pages
// read show no call that lists a token's permissions, so none is
// checked: Threads refuses a call a permission does not cover.
// `refresh` renews the token (`refresh.ts`).
import { MarketingConnection, marketingData } from "@payroll/contract";
import {
  marketingHolds, marketingIsPlainText, marketingOk, marketingRefuse,
  type MarketingConnector,
} from "@payroll/marketing/marketing";
import { send, isId, nowMs, type Ans } from "./call";
import type { ThreadsCtx } from "./ctx";
import { capabilityRecords } from "./pages";
import { refresh } from "./refresh";
import {
  forgetSecret, openSession, sealSession, type Session,
} from "./session";

type Links = Pick<MarketingConnector, "link" | "refresh" | "unlink"
  | "accountState" | "capabilities">;
const bad = (m: string) => marketingRefuse("invalid-input", m);
const only = () => marketingRefuse("not-permitted",
  "the linking service alone links");

export async function nowIso(ctx: ThreadsCtx): Promise<string> {
  const t = await nowMs(ctx);
  return new Date(t ?? 0).toISOString();
}

/** Who a token belongs to: `GET /me`. */
async function whoIs(ctx: ThreadsCtx, client: string, token: string):
  Ans<{ id: string; name: string }> {
  const r = await send(ctx, { client }, token, { method: "GET",
    path: "me", query: { fields: "id,username" } });
  if (!r.ok) return r;
  return isId(r.json.id) ? marketingOk({ id: r.json.id,
    name: String(r.json.username ?? "") })
    : marketingRefuse("platform-error",
      "Threads named no account for it");
}

async function keep(ctx: ThreadsCtx, client: string, rec: unknown,
  version?: number) {
  const w = version === undefined
    ? await ctx.o.store.create(client, "connection", rec)
    : await ctx.o.store.replace(client, "connection", rec, version);
  return w.ok ? marketingOk({ connection: rec as MarketingConnection })
    : bad(w.message);
}

async function unlink(ctx: ThreadsCtx, client: string) {
  const c = await ctx.o.store.get(client, "connection", "threads");
  if (!c.ok) return marketingRefuse("not-linked", "no connection");
  const { secretRef, lapsesOn: _l, ...rest } = c.record;
  // Forget first: a failure leaves the link as it was, to retry.
  const gone = await forgetSecret(ctx, client, secretRef);
  if (!gone.ok) return gone;
  return keep(ctx, client, { ...rest, state: "revoked" as const,
    updatedAt: await nowIso(ctx) }, c.version);
}

async function link(ctx: ThreadsCtx, client: string, i: any) {
  const given = marketingData(200).refine(marketingIsPlainText)
    .safeParse(i?.accountLabelData);
  if (i?.platform !== "threads" || !given.success
    || typeof i.credential !== "string" || i.credential.length < 8) {
    return bad("platform, label or credential");
  }
  const who = await whoIs(ctx, client, i.credential);
  if (!who.ok) return who;
  const s: Session = { v: 1, user: i.credential, id: who.id,
    name: who.name, since: await nowMs(ctx) ?? 0 };
  ctx.known.add(s.user);
  const sealed = await sealSession(ctx, client, s);
  if (!sealed.ok) return sealed;
  const old = await ctx.o.store.get(client, "connection", "threads");
  const at = await nowIso(ctx);
  const rec = MarketingConnection.safeParse({ client,
    platform: "threads", wayIn: i.wayIn, state: "linked",
    secretRef: sealed.ref, consents: i.consents, updatedAt: at,
    accountLabelData: `${given.data} - @${who.name}`.slice(0, 200),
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
  return out.ok ? { ...out, linkedTo: { id: who.id,
    username: who.name } } : out;
}

/** The linking operations. */
export function threadsLinks(ctx: ThreadsCtx): Links {
  return {
    link: ((cap: unknown, client: string, i: unknown) =>
      marketingHolds(cap, "link") ? link(ctx, client, i)
        : Promise.resolve(only())) as Links["link"],
    refresh: ((cap: unknown, client: string, platform: string) =>
      !marketingHolds(cap, "link") ? Promise.resolve(only())
        : platform !== "threads" ? Promise.resolve(bad("platform"))
          : refresh(ctx, client)) as Links["refresh"],
    unlink: ((cap: unknown, client: string) =>
      marketingHolds(cap, "link") ? unlink(ctx, client)
        : Promise.resolve(only())) as Links["unlink"],
    accountState: async (client, platform) => {
      if (platform !== "threads") return bad("platform");
      const o = await openSession(ctx, client);
      if (!o.ok) return o;
      const w = await whoIs(ctx, client, o.session.user);
      if (!w.ok) return w;
      // The pages give no payment method or restriction flag: false
      // here means none was read.
      return marketingOk({ state: { client, platform: "threads",
        paymentMethodPresent: false, restricted: false,
        checkedAt: await nowIso(ctx) } });
    },
    capabilities: async (_c, platform) => marketingOk({
      capabilities: platform === "threads" ? capabilityRecords() : [] }),
  };
}
