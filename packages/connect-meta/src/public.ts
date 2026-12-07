// Public figures for Instagram through the client's own grant: the
// platform's business discovery. The account and its recent posts of
// another professional account, by its handle. Only Instagram is
// offered; a client without a grant is "not offered" so a host may go
// on to another adapter.
import {
  marketingNameAbsent, marketingPublicHandleOf,
  type MarketingPublicAccount, type MarketingPublicPost,
} from "@payroll/contract";
import {
  MARKETING_PUBLIC_LAPSED, marketingOk, marketingRefuse,
  type MarketingPublicFigures,
} from "@payroll/marketing/marketing";
import type { MetaCtx } from "./ctx";
import { graph, isCursor, type Json } from "./graph";
import { kindOf } from "./ig-posts";
import { openSession } from "./session";

type Port = MarketingPublicFigures;
const HANDLE = /^[A-Za-z0-9._]{1,30}$/;
const ACCOUNT = "id,username,name,followers_count,follows_count,"
  + "media_count";
const MEDIA = "id,media_type,media_product_type,timestamp,permalink,"
  + "caption,like_count,comments_count,view_count,media_url";
const SOURCE = { kind: "instagram-business-discovery" } as const;
const GIVEN_NEVER = [
  { what: "verified", why: "business discovery names no such field" },
];
const NOT_GIVEN = "Meta did not give it for this account";
const POST_NEVER = "shares, saves and length are not given through "
  + "business discovery (IG Media page)";

const clean = marketingPublicHandleOf;
const num = (v: unknown) => typeof v === "number" && v >= 0 ? v : undefined;
const at = (ctx: MetaCtx) => ctx.o.clock.now().then((t) =>
  t.ok ? t.instant : "1970-01-01T00:00:00.000Z");

async function grant(ctx: MetaCtx, client: string, platform: string) {
  if (platform !== "instagram") {
    return marketingRefuse("not-offered", `${platform} is not served here`);
  }
  const o = await openSession(ctx, client, "instagram");
  if (!o.ok || !o.session.ig) {
    return marketingRefuse("not-offered", "this client has no Instagram "
      + "grant to read through");
  }
  return marketingOk({ s: o.session });
}

function wrongCode(r: { code: string; message: string }) {
  if (r.code === "rate-limited") {
    return marketingRefuse("rate-limited", r.message);
  }
  if (r.code === "token-lapsed") {
    return marketingRefuse("not-offered",
      `${MARKETING_PUBLIC_LAPSED}. ${r.message}`);
  }
  return marketingRefuse("provider-error", r.message);
}

function toPost(handle: string, m: Json, readAt: string):
MarketingPublicPost {
  return { platform: "instagram", handle, id: String(m.id),
    address: String(m.permalink), postedAt: String(m.timestamp),
    kind: kindOf(m) as MarketingPublicPost["kind"],
    ...(num(m.like_count) !== undefined ? { likes: num(m.like_count)! }
      : {}),
    ...(num(m.comments_count) !== undefined
      ? { comments: num(m.comments_count)! } : {}),
    ...(num(m.view_count) !== undefined ? { views: num(m.view_count)! }
      : {}),
    ...(typeof m.caption === "string" ? { captionData: m.caption } : {}),
    ...(typeof m.media_url === "string" ? { mediaAddress: m.media_url }
      : {}),
    readAt, source: SOURCE };
}

/** The Instagram adapter of the public figures port. */
export function metaPublicFigures(ctx: MetaCtx): Port {
  return {
    // A client's own linked Instagram account is the way in.
    can: async (client, platform) => (await grant(ctx, client,
      platform)).ok,
    account: async (client, i) => {
      const handle = clean(i?.handle);
      const g = await grant(ctx, client, String(i?.platform));
      if (!g.ok) return g;
      if (!HANDLE.test(handle)) return marketingRefuse("invalid-input",
        "handle: letters, digits, dots and underscores only");
      const r = await graph(ctx, { client, platform: "instagram" },
        g.s.user, g.s.ig!, { fields:
          `business_discovery.username(${handle}){${ACCOUNT}}` });
      if (!r.ok) return wrongCode(r);
      const b = r.json.business_discovery as Json | undefined;
      if (!b) return marketingRefuse("not-found", "Meta returned no account");
      const body: Omit<MarketingPublicAccount, "notRead"> = {
        platform: "instagram", handle: clean(b.username ?? handle),
        address: `https://www.instagram.com/${b.username ?? handle}/`,
        ...(typeof b.name === "string" ? { nameData: b.name } : {}),
        ...(num(b.followers_count) !== undefined
          ? { followers: num(b.followers_count)! } : {}),
        ...(num(b.follows_count) !== undefined
          ? { following: num(b.follows_count)! } : {}),
        ...(num(b.media_count) !== undefined
          ? { postCount: num(b.media_count)! } : {}),
        readAt: await at(ctx), source: SOURCE };
      const account = { ...body, notRead: marketingNameAbsent(body,
        GIVEN_NEVER, NOT_GIVEN) };
      return marketingOk({ account });
    },
    posts: async (client, i) => posts(ctx, client, i),
  };
}

async function posts(ctx: MetaCtx, client: string,
  i: Parameters<Port["posts"]>[1]): ReturnType<Port["posts"]> {
  const handle = clean(i?.handle);
  const g = await grant(ctx, client, String(i?.platform));
  if (!g.ok) return g;
  if (!HANDLE.test(handle) || !Number.isInteger(i.max) || i.max < 1
    || Number.isNaN(Date.parse(i.since))) {
    return marketingRefuse("invalid-input", "handle, since or max");
  }
  const readAt = await at(ctx);
  const out: MarketingPublicPost[] = [];
  const seen = new Set<string>();
  const max = Math.min(i.max, 100);
  let after: string | undefined, complete = false;
  for (let page = 0; page < 10 && out.length < max; page++) {
    const media = `media.limit(${Math.min(50, max - out.length)})`
      + `${after ? `.after(${after})` : ""}{${MEDIA}}`;
    const r = await graph(ctx, { client, platform: "instagram" },
      g.s.user, g.s.ig!, { fields:
        `business_discovery.username(${handle}){${media}}` });
    if (!r.ok) return wrongCode(r);
    const m = (r.json.business_discovery as Json | undefined)?.media;
    const rows: Json[] = Array.isArray(m?.data) ? m.data : [];
    const old = rows.findIndex((x) => Date.parse(x.timestamp)
      < Date.parse(i.since));
    out.push(...(old < 0 ? rows : rows.slice(0, old))
      .map((x) => toPost(handle, x, readAt)));
    after = m?.paging?.cursors?.after;
    if (old >= 0 || !after || rows.length === 0) { complete = true; break; }
    if (!isCursor(after)) return marketingRefuse("provider-error",
      "Meta gave a paging cursor that cannot be used");
    if (seen.has(after)) break;
    seen.add(after);
  }
  return marketingOk({ posts: out.slice(0, max), complete,
    notRead: [{ what: "shares, saves, length", why: POST_NEVER }] });
}
