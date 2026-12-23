// Linking: the client's token is checked with TikTok, the account
// behind it is named, the scopes it holds are compared with what the
// connector uses, and the connection is kept with what is missing
// named. The token is sealed at once.
import {
  MarketingConnection, MarketingPlatformId, marketingData,
} from "@payroll/contract";
import {
  marketingHolds, marketingIsPlainText, marketingOk, marketingRefuse,
  type MarketingConnector,
} from "@payroll/marketing/marketing";
import { isOpenId, send, type Ans } from "./api";
import type { TtCtx } from "./ctx";
import { ADS_PLATFORM, openAds } from "./ads-link";
import { tiktokRest } from "./link-rest";
import {
  forgetSecret, missingOf, nowMs, openSession, sealSession, type Session,
} from "./session";

type Links = Pick<MarketingConnector, "link" | "refresh" | "unlink"
  | "accountState" | "capabilities">;
type Way = "operator-app" | "scheduling-platform" | "client-key";
const bad = (m: string) => marketingRefuse("invalid-input", m);
const iso = async (ctx: TtCtx) => {
  const at = await nowMs(ctx);
  return new Date(at ?? 0).toISOString();
};

const label = (given: string, name: string | undefined,
  missing: string[]) => {
  const gap = missing.length ? ` | missing: ${missing.join(", ")}` : "";
  return [given, name].filter(Boolean).join(" - ")
    .slice(0, Math.max(0, 200 - gap.length)) + gap;
};

/** Reads the account behind a session: its name, and its handle where
 * the profile scope was granted. */
export async function whoIs(ctx: TtCtx, client: string, s: Session):
  Ans<{ name?: string; handle?: string; openId: string }> {
  const prof = s.scopes?.includes("user.info.profile");
  const r = await send(ctx, { client }, s.access, { method: "GET",
    path: "/v2/user/info/", query: { fields: ["open_id", "display_name",
      ...(prof ? ["username"] : [])].join(",") } });
  if (!r.ok) return r;
  const u = r.json.data?.user ?? {};
  // A bare token does not know its open id: TikTok's answer names it.
  if (u.open_id !== undefined && s.openId !== "unknown"
    && u.open_id !== s.openId) {
    return bad("the token belongs to another TikTok account");
  }
  const openId = isOpenId(u.open_id) ? u.open_id : s.openId;
  const t = (v: unknown) => typeof v === "string" && v.length <= 100
    && marketingIsPlainText(v) ? v : undefined;
  const name = t(u.display_name), handle = t(u.username);
  return marketingOk({ openId, ...(name ? { name } : {}),
    ...(handle ? { handle } : {}) });
}

/** Writes a connection record: new if no version, else replaced. */
export const keepOf = (ctx: TtCtx) => async (client: string,
  rec: unknown, version?: number) => {
  const w = version === undefined
    ? await ctx.o.store.create(client, "connection", rec)
    : await ctx.o.store.replace(client, "connection", rec, version);
  return w.ok ? marketingOk({ connection: rec as MarketingConnection })
    : bad(w.message);
};

/** Links a session: checks it, seals it, keeps the connection. */
export async function linkSession(ctx: TtCtx, client: string,
  s: Session, i: { wayIn: Way; given: string;
    consents: MarketingConnection["consents"]; expected?: string }) {
  const who = await whoIs(ctx, client, s);
  if (!who.ok) return who;
  const want = i.expected?.replace(/^@/, "").toLowerCase();
  if (want !== undefined && (who.handle ?? "").toLowerCase() !== want) {
    return bad(`this token belongs to "@${who.handle ?? "unknown"}", `
      + `not to "@${want}"`);
  }
  const miss = missingOf(s);
  const sealed = await sealSession(ctx, client, { ...s,
    openId: who.openId, ...(who.name ? { name: who.name } : {}) });
  if (!sealed.ok) return sealed;
  const old = await ctx.o.store.get(client, "connection", "tiktok");
  const at = await iso(ctx);
  const rec = MarketingConnection.safeParse({ client, platform: "tiktok",
    wayIn: i.wayIn, state: "linked", secretRef: sealed.ref,
    accountLabelData: label(i.given, [who.name, who.handle
      && `@${who.handle}`].filter(Boolean).join(" "), miss),
    consents: i.consents, updatedAt: at,
    ...(s.refreshAt ? { lapsesOn: new Date(s.refreshAt).toISOString()
      .slice(0, 10) } : {}),
    ...(i.wayIn === "client-key" ? { ownKey: { savedAt: at,
      lastFour: s.access.replace(/[^A-Za-z0-9]/g, "").slice(-4),
      lastTest: "passed" } } : {}) });
  if (!rec.success) {
    const gone = await forgetSecret(ctx, client, sealed.ref);
    return gone.ok ? bad("the connection fails its schema") : gone;
  }
  const out = await keepOf(ctx)(client, rec.data, old.ok ? old.version
    : undefined);
  const gone = await forgetSecret(ctx, client, out.ok
    ? (old.ok ? old.record.secretRef : undefined) : sealed.ref);
  if (!gone.ok) return gone;
  return out.ok ? { ...out, missing: miss, linkedTo: {
    openId: who.openId, name: who.name ?? null, handle: who.handle ?? null,
    scopes: s.scopes ?? null } } : out;
}

/** The advertising link has no renewal of its own here: it is read,
 * and marked lapsed once its token is. */
async function refreshAds(ctx: TtCtx, client: string) {
  const o = await openAds(ctx, client);
  if (o.ok) return marketingOk({ connection: o.record, missing: [] });
  if (o.code === "token-lapsed") {
    const c = await ctx.o.store.get(client, "connection", ADS_PLATFORM);
    if (c.ok) await ctx.o.store.replace(client, "connection",
      { ...c.record, state: "lapsed", updatedAt: await iso(ctx) },
      c.version);
  }
  return o;
}

/** The linking operations of the TikTok connector. */
export function tiktokLinks(ctx: TtCtx): Links {
  const link: Links["link"] = async (_cap, client, i) => {
    const given = marketingData(200).refine(marketingIsPlainText)
      .safeParse(i?.accountLabelData);
    if (i?.platform !== "tiktok" || !given.success
      || typeof i.credential !== "string" || i.credential.length < 8
      || !MarketingPlatformId.safeParse(i.platform).success) {
      return bad("platform, label or credential");
    }
    const x = i as { openId?: string; expectedHandle?: string };
    return linkSession(ctx, client, { v: 1, access: i.credential,
      openId: x.openId ?? "unknown" }, { wayIn: i.wayIn, given: given.data,
      consents: i.consents, ...(x.expectedHandle
        ? { expected: x.expectedHandle } : {}) });
  };
  const refresh: Links["refresh"] = async (_cap, client, platform) => {
    if (platform === ADS_PLATFORM) return refreshAds(ctx, client);
    if (platform !== "tiktok") return bad("platform");
    const f = await openSession(ctx, client);
    if (!f.ok) return f;
    const who = await whoIs(ctx, client, f.session);
    if (!who.ok) {
      if (who.code === "token-lapsed") {
        await ctx.o.store.replace(client, "connection", { ...f.record,
          state: "lapsed", updatedAt: await iso(ctx) }, f.version);
      }
      return who;
    }
    return marketingOk({ connection: f.record, missing:
      missingOf(f.session) });
  };
  const rest = tiktokRest(ctx, keepOf(ctx));
  const only = <F>(f: F): F => (async (cap: unknown, ...a: unknown[]) =>
    marketingHolds(cap, "link")
      ? (f as (...x: unknown[]) => unknown)(cap, ...a)
      : marketingRefuse("not-permitted",
        "the linking service alone links")) as unknown as F;
  return { ...rest, link: only(link), refresh: only(refresh),
    unlink: only(rest.unlink) };
}
