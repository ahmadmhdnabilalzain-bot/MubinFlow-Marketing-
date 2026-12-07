// Linking: the client's grant is checked with the platform, the
// channel behind it is found, the scopes granted are compared with
// what the connector uses, and the connection is kept with what is
// missing named. The tokens are sealed at once.
import {
  MarketingConnection, marketingData,
} from "@payroll/contract";
import {
  marketingHolds, marketingIsPlainText, marketingOk, marketingRefuse,
  type MarketingConnector,
} from "@payroll/marketing/marketing";
import { PLATFORM, type YtCtx } from "./ctx";
import { channelOf, missingFor } from "./discover";
import { youtubeRest } from "./link-rest";
import {
  authed, forgetSecret, nowIso, renewAccess, sealSession, openSession,
  type Session,
} from "./session";

type Links = Pick<MarketingConnector, "link" | "refresh" | "unlink"
  | "accountState" | "capabilities">;
const bad = (m: string) => marketingRefuse("invalid-input", m);

function label(given: string, title: string, missing: string[]): string {
  const gap = missing.length ? ` | missing: ${missing.map((m) =>
    m.replace("https://www.googleapis.com/auth/", "")).join(", ")}` : "";
  const head = [given, title].filter(Boolean).join(" - ");
  return head.slice(0, Math.max(0, 200 - gap.length)) + gap;
}

/** What the sign-in hands `link` besides the access token. */
export type LinkExtra = { refreshToken?: string; accessSeconds?: number;
  scope?: string; channelId?: string; expectedChannel?: string };

/** Writes a connection record: new if no version, else replaced. */
export const keepOf = (ctx: YtCtx) => async (client: string,
  rec: unknown, version?: number) => {
  const w = version === undefined
    ? await ctx.o.store.create(client, "connection", rec)
    : await ctx.o.store.replace(client, "connection", rec, version);
  return w.ok ? marketingOk({ connection: rec as MarketingConnection })
    : bad(w.message);
};

/** The linking operations of the YouTube connector. */
export function youtubeLinks(ctx: YtCtx): Links {
  const keep = keepOf(ctx);
  const link: Links["link"] = async (_cap, client, i) => {
    const given = marketingData(200).refine(marketingIsPlainText)
      .safeParse(i?.accountLabelData);
    if (i?.platform !== PLATFORM || !given.success
      || typeof i.credential !== "string" || i.credential.length < 8) {
      return bad("platform, label or credential");
    }
    const x = i as LinkExtra & typeof i;
    const f = await channelOf(ctx, client, i.credential, x.channelId);
    if (!f.ok) return f;
    const c = f.channel, title = String(c.snippet?.title ?? "");
    if (x.expectedChannel !== undefined
      && ![c.id, title].includes(x.expectedChannel)) {
      return bad(`this grant belongs to channel "${title}", not to `
        + "what was entered");
    }
    const at = Date.parse(await nowIso(ctx));
    const s: Session = { v: 1, access: i.credential, channel: c.id,
      title, uploads: c.contentDetails.relatedPlaylists.uploads,
      ...(x.refreshToken ? { refresh: x.refreshToken } : {}),
      ...(x.accessSeconds ? { until: at + x.accessSeconds * 1000 } : {}),
      ...(x.scope !== undefined ? { scope: x.scope } : {}) };
    ctx.known.add(i.credential);
    if (x.refreshToken) ctx.known.add(x.refreshToken);
    const missing = missingFor(x.scope);
    const sealed = await sealSession(ctx, client, s);
    if (!sealed.ok) return sealed;
    const old = await ctx.o.store.get(client, "connection", PLATFORM);
    const rec = MarketingConnection.safeParse({ client,
      platform: PLATFORM, wayIn: i.wayIn, state: "linked",
      accountLabelData: label(given.data, title, missing),
      secretRef: sealed.ref, consents: i.consents,
      updatedAt: await nowIso(ctx),
      ...(i.wayIn === "client-key" ? { ownKey: { savedAt:
        await nowIso(ctx), lastFour: i.credential.replace(
          /[^A-Za-z0-9]/g, "").slice(-4), lastTest: "passed" } } : {}) });
    if (!rec.success) {
      const gone = await forgetSecret(ctx, client, sealed.ref);
      return gone.ok ? bad("the connection fails its schema") : gone;
    }
    const out = await keep(client, rec.data, old.ok ? old.version
      : undefined);
    const gone = await forgetSecret(ctx, client, out.ok
      ? (old.ok ? old.record.secretRef : undefined) : sealed.ref);
    if (!gone.ok) return gone;
    return out.ok ? { ...out, missing, scopeKnown: x.scope !== undefined,
      linkedTo: { channel: { id: c.id, title } } } : out;
  };
  const refresh: Links["refresh"] = async (_cap, client) => {
    const o = await openSession(ctx, client);
    if (!o.ok) return o;
    const n = o.session.refresh ? await renewAccess(ctx, client,
      o.session) : undefined;
    if (n && !n.ok) return n;
    const ok = await authed(ctx, client, (t, s) =>
      channelOf(ctx, client, t, s.channel));
    if (!ok.ok) return ok;
    const c = await ctx.o.store.get(client, "connection", PLATFORM);
    if (!c.ok) return marketingRefuse("not-linked", "no connection");
    const rec = { ...c.record, updatedAt: await nowIso(ctx) };
    return keep(client, rec, c.version);
  };
  const rest = youtubeRest(ctx, keep);
  const ops = { link, refresh, unlink: rest.unlink } as Record<string,
    (...x: unknown[]) => unknown>;
  const gated = (name: string) => (cap: unknown, ...a: unknown[]) =>
    marketingHolds(cap, "link") ? ops[name]!(cap, ...a)
      : Promise.resolve(marketingRefuse("not-permitted",
        "the linking service alone links"));
  return { ...rest, link: gated("link") as Links["link"],
    refresh: gated("refresh") as Links["refresh"],
    unlink: gated("unlink") as Links["unlink"] };
}
