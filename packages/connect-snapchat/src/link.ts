// Linking: the token the client granted is checked by asking Snapchat
// whose profile it is (`GET .../public_profiles/my_profile`, Profiles
// page, read 2026-12-07), then sealed with its refresh token and the
// profile id. The connection record holds only the reference.
import {
  MarketingConnection, MarketingPlatformId, marketingData,
} from "@payroll/contract";
import {
  marketingHolds, marketingIsPlainText, marketingOk, marketingRefuse,
  type MarketingConnector,
} from "@payroll/marketing/marketing";
import { biz, isUuid, send, type Ans } from "./api";
import { TOKEN_SECONDS, type SnapCtx } from "./ctx";
import { capabilityRecords } from "./pages";
import {
  clockMs, forgetSecret, liveSession, noClock, openSession,
  renewNow, renewing, sealSession, type Session,
} from "./session";

type Links = Pick<MarketingConnector, "link" | "refresh" | "unlink"
  | "accountState" | "capabilities">;
const bad = (m: string) => marketingRefuse("invalid-input", m);
const who = (client: string) => ({ client, platform: "snapchat" });
/** The time as a stamp, or nothing when the clock gives none. */
const iso = async (ctx: SnapCtx) => {
  const ms = await clockMs(ctx);
  return ms === undefined ? undefined : new Date(ms).toISOString();
};

async function whoIs(ctx: SnapCtx, client: string, token: string):
  Ans<{ id: string; name?: string; user?: string }> {
  const r = await send(ctx, who(client), token, { method: "GET",
    url: biz(["v1", "public_profiles", "my_profile"]) });
  if (!r.ok) return r;
  const p = r.json.public_profile ?? r.json.public_profiles?.[0]
    ?.public_profile;
  if (!isUuid(p?.id)) return marketingRefuse("platform-error",
    "Snapchat did not say whose profile this is");
  return marketingOk({ id: p.id, ...(typeof p.display_name === "string"
    ? { name: p.display_name.slice(0, 80) } : {}),
  ...(typeof p.snap_user_name === "string"
    ? { user: p.snap_user_name.slice(0, 40) } : {}) });
}

const keep = (ctx: SnapCtx) => async (client: string, rec: unknown,
  version?: number) => {
  const w = version === undefined
    ? await ctx.o.store.create(client, "connection", rec)
    : await ctx.o.store.replace(client, "connection", rec, version);
  return w.ok ? marketingOk({ connection: rec as MarketingConnection })
    : bad(w.message);
};

type In = Parameters<Links["link"]>[2] & { refreshToken?: string;
  expiresIn?: number; expectedHandle?: string };

async function link(ctx: SnapCtx, client: string, i: In) {
  const given = marketingData(200).refine(marketingIsPlainText)
    .safeParse(i?.accountLabelData);
  if (i?.platform !== "snapchat" || !given.success
    || typeof i.credential !== "string" || i.credential.length < 8
    || !MarketingPlatformId.safeParse(i.platform).success) {
    return bad("platform, label or credential");
  }
  const me = await whoIs(ctx, client, i.credential);
  if (!me.ok) return me;
  const h = i.expectedHandle?.replace(/^@/, "").toLowerCase();
  if (h !== undefined && (h === "" || (me.user ?? "").toLowerCase()
    !== h)) {
    return bad(`this token belongs to "${me.user}", not to what was entered`);
  }
  const at = await clockMs(ctx);
  if (at === undefined) return noClock();
  const secs = Number(i.expiresIn) > 0 ? Number(i.expiresIn) : TOKEN_SECONDS;
  const s: Session = { v: 1, access: i.credential, profile: me.id,
    expiresAt: at + secs * 1000,
    ...(i.refreshToken ? { refresh: i.refreshToken } : {}),
    ...(me.name ? { name: me.name } : {}) };
  ctx.known.add(i.credential);
  if (i.refreshToken) ctx.known.add(i.refreshToken);
  return store(ctx, client, i, s, `${given.data}${me.user
    ? ` - @${me.user}` : ""}`.slice(0, 200), at);
}

async function store(ctx: SnapCtx, client: string, i: In, s: Session,
  label: string, atMs: number) {
  const sealed = await sealSession(ctx, client, s);
  if (!sealed.ok) return sealed;
  const old = await ctx.o.store.get(client, "connection", "snapchat");
  const at = new Date(atMs).toISOString();
  const rec = MarketingConnection.safeParse({ client, platform: "snapchat",
    wayIn: i.wayIn, state: "linked", accountLabelData: label,
    secretRef: sealed.ref, consents: i.consents, updatedAt: at,
    ...(i.wayIn === "client-key" ? { ownKey: { savedAt: at, lastTest:
      "passed", lastFour: i.credential.replace(/[^A-Za-z0-9]/g, "")
        .slice(-4) } } : {}) });
  if (!rec.success) {
    const g = await forgetSecret(ctx, client, sealed.ref);
    return g.ok ? bad("the connection fails its schema") : g;
  }
  const out = await keep(ctx)(client, rec.data, old.ok ? old.version
    : undefined);
  const gone = await forgetSecret(ctx, client, out.ok
    ? (old.ok ? old.record.secretRef : undefined) : sealed.ref);
  if (!gone.ok) return gone;
  return out.ok ? { ...out, linkedTo: { profile: s.profile,
    name: s.name } } : out;
}

async function unlink(ctx: SnapCtx, client: string) {
  const c = await ctx.o.store.get(client, "connection", "snapchat");
  if (!c.ok) return marketingRefuse("not-linked", "no connection");
  const { secretRef, lapsesOn: _l, ...rest } = c.record;
  // Forget first: a failure leaves the link as it was, to retry.
  const updatedAt = await iso(ctx);
  if (updatedAt === undefined) return noClock();
  const gone = await forgetSecret(ctx, client, secretRef);
  if (!gone.ok) return gone;
  return keep(ctx)(client, { ...rest, state: "revoked" as const,
    updatedAt }, c.version);
}

async function refresh(ctx: SnapCtx, client: string) {
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  // one renewal at a time: the refresh token is spent by the call
  const r = await renewing(ctx, client, async () => {
    const again = await openSession(ctx, client);
    return again.ok ? renewNow(ctx, client, again) : again;
  });
  if (!r.ok) {
    const updatedAt = await iso(ctx);
    if (r.code === "token-lapsed" && updatedAt !== undefined) {
      await ctx.o.store.replace(client, "connection", { ...o.record,
        state: "lapsed", updatedAt }, o.version);
    }
    return r;
  }
  return marketingOk({ connection: r.record as MarketingConnection });
}

/** The linking operations of the Snapchat connector. */
export function snapLinks(ctx: SnapCtx): Links {
  const gated = (f: (...a: never[]) => unknown) =>
    (cap: unknown, ...a: unknown[]) => marketingHolds(cap, "link")
      ? (f as unknown as (...x: unknown[]) => unknown)(...a)
      : Promise.resolve(marketingRefuse("not-permitted",
        "the linking service alone links"));
  return {
    link: gated((c: string, i: In) => link(ctx, c, i)) as Links["link"],
    refresh: gated((c: string) => refresh(ctx, c)) as Links["refresh"],
    unlink: gated((c: string) => unlink(ctx, c)) as Links["unlink"],
    accountState: async (client, platform) => {
      if (platform !== "snapchat") return bad("platform");
      const live = await liveSession(ctx, client);
      if (!live.ok) return live;
      const checkedAt = await iso(ctx);
      if (checkedAt === undefined) return noClock();
      const me = await whoIs(ctx, client, live.session.access);
      // No page gives a payment method for a Public Profile: false
      // means none was read.
      return me.ok ? marketingOk({ state: { client, platform,
        paymentMethodPresent: false, restricted: false,
        checkedAt } }) : me;
    },
    capabilities: async (_c, platform) => marketingOk({ capabilities:
      platform === "snapchat" ? capabilityRecords() : [] }),
  };
}
