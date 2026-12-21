// Zernio's connect service (LEDGER 4gn, 4go): the first choice for
// connecting a client's accounts; the agency's own Meta app is the
// fallback, started in parallel. Pure and self-contained: it builds
// the requests and reads the answers; `client.ts` sends them. The
// default is posting rights only (LEDGER 4gq). Pack: skills/zernio.

export const ZERNIO_API = "https://api.zernio.com/v2";
export const ZERNIO_AREAS =
  ["posting", "analytics", "comments", "messaging", "ads"] as const;
export type ZernioArea = (typeof ZERNIO_AREAS)[number];
/** What the scheduling service asks for, and nothing more. */
export const POSTING_ONLY: readonly ZernioArea[] = ["posting"];
/** Platforms whose consent screen `scopes` cannot reduce. */
export const SCOPE_REFUSING =
  ["bluesky", "telegram", "discord", "snapchat", "whatsapp",
    "tiktokads", "googleads"] as const;
/** Where a connect name is called, when it is not `/connect/{name}`.
 * Read at docs.zernio.com/platforms/{tiktok,google,meta}-ads on
 * 2026-12-20 (tools/render-text.mjs): TikTok ads `GET /connect/tiktok/
 * ads` (the account made is `tiktokads`); Google ads `GET /connect/
 * googleads/ads` (a standalone `googleads` account); Meta ads `GET
 * /connect/facebook/ads` (a `metaads` account), and Instagram ads `GET
 * /connect/instagram/ads`. Ads ask no per-request scopes on TikTok and
 * Google. The docs' examples show `zernio.com/api/v1/...`; our base is
 * the v2 base the same docs give (`api.zernio.com/v2`, open to all
 * since 2026-12-07; v1 is supported to 2027-03-07). The v2 pages list
 * connections under `POST /v2/connections`: not changed here, to be
 * proved with a live connect (4uo). */
const CONNECT_PATH: Record<string, string> = { tiktokads: "tiktok/ads",
  googleads: "googleads/ads", metaads: "facebook/ads",
  instagramads: "instagram/ads" };

export type Req = { method: "GET" | "POST" | "PUT"; url: string;
  headers: Record<string, string>; body?: string; bytes?: Uint8Array;
  /** A file sent from disk in pieces, with its size. */
  file?: { path: string; size: number } };

export type ConnectIn = { platform: string; profileId: string;
  redirectUrl: string; areas?: readonly ZernioArea[];
  welcome?: boolean; handoff?: boolean; headless?: boolean };

const ABSOLUTE = /^(https?:\/\/[^\s/]+|[a-z][a-z0-9+.-]*:\/\/)/i;

/** Why a connect call is not allowed, or null. */
export function connectFault(i: ConnectIn): string | null {
  if (!i.platform || !i.profileId) return "platform and profileId";
  if (!ABSOLUTE.test(i.redirectUrl)) return "redirect_url not absolute";
  const areas = i.areas ?? POSTING_ONLY;
  if (areas.length === 0) return "no area asked";
  for (const a of areas) {
    if (!ZERNIO_AREAS.includes(a)) return `unknown area ${a}`;
  }
  if (i.handoff && (i.welcome === false || i.headless)) {
    return "handoff always shows the welcome screen";
  }
  return null;
}

/** The connect call (`GET /connect/{platform}`), scopes always set so
 * the consent screen never asks for ad rights unprompted. */
export function connectRequest(key: string, i: ConnectIn): Req {
  const bad = connectFault(i);
  if (bad) throw new Error(`connect refused: ${bad}`);
  const q = new URLSearchParams({ profileId: i.profileId,
    redirect_url: i.redirectUrl });
  const refuses = (SCOPE_REFUSING as readonly string[])
    .includes(i.platform.toLowerCase());
  if (!refuses) q.set("scopes", (i.areas ?? POSTING_ONLY).join(","));
  q.set("welcome", String(i.welcome ?? true));
  if (i.handoff) q.set("handoff", "true");
  if (i.headless) q.set("headless", "true");
  return { method: "GET", headers: auth(key),
    url: `${ZERNIO_API}/connect/${CONNECT_PATH[i.platform.toLowerCase()]
      ?? encodeURIComponent(i.platform)}?${q}` };
}

export const auth = (key: string): Record<string, string> =>
  ({ authorization: `Bearer ${key}`, accept: "application/json" });

export type PostIn = { content: string; idempotencyKey: string;
  platforms: { platform: string; accountId: string;
    customContent?: string; contentType?: "story";
    customMedia?: { type: string; url: string }[];
    platformSpecificData?: Record<string, unknown> }[];
  /** Also share it as a Story where the platform has Stories (LEDGER
   * 4ul): the account is listed twice, once as a feed post and once with
   * `contentType: "story"`, one media item, no caption. */
  alsoStory?: boolean;
  /** The post is AI-made: each platform that takes a label is sent it. */
  aiGenerated?: boolean;
  /** Uploaded files, by their public address (media.ts). */
  mediaItems?: { type: "image" | "video"; url: string; altText?: string }[];
  /** TikTok's required settings (tiktok.ts); a dry run saves nothing. */
  tiktokSettings?: Record<string, unknown>; dryRun?: boolean;
  scheduledFor?: string; publishNow?: boolean; isDraft?: boolean;
  queuedFromProfile?: string };

/** Why a post is not allowed, or null. A post with no schedule field
 * would sit as a draft and never post: the quiet failure. */
export function postFault(i: PostIn): string | null {
  if (!i.idempotencyKey) return "no idempotency key";
  if (!i.content.trim()) return "no content";
  if (i.platforms.length === 0) return "no target";
  const when = i.scheduledFor || i.publishNow || i.queuedFromProfile;
  if (!when && !i.isDraft) return "no schedule: it would stay a draft";
  if (i.scheduledFor && Number.isNaN(Date.parse(i.scheduledFor))) {
    return "scheduledFor is not a date";
  }
  return null;
}

export function postRequest(key: string, i: PostIn): Req {
  const bad = postFault(i);
  if (bad) throw new Error(`post refused: ${bad}`);
  const { idempotencyKey, aiGenerated, alsoStory, ...rest } = i;
  const one = (p: PostIn["platforms"][number]) => {
    const d = withLabel(p.platform, aiGenerated, p.platformSpecificData);
    return d ? { ...p, platformSpecificData: d } : p;
  };
  const items = i.mediaItems ?? [];
  const story = (p: PostIn["platforms"][number]) => {
    const { customContent: _c, ...bare } = p;
    return one({ ...bare, contentType: "story", ...(items.length > 1
      ? { customMedia: [items[0]!] } : {}) });
  };
  const body = { ...rest, platforms: i.platforms.flatMap((p) =>
    alsoStory && items.length > 0 && takesStory(p.platform)
      ? [one(p), story(p)] : [one(p)]) };
  return { method: "POST", url: `${ZERNIO_API}/posts`,
    headers: { ...auth(key), "content-type": "application/json",
      "idempotency-key": idempotencyKey },
    body: JSON.stringify(body) };
}

/** 201 and 200 (a replay of the same key) are done; 207 means some
 * target failed and is never success; the rest follow `retryable`. */
export function postOutcome(status: number, body: unknown):
  "posted" | "partial" | "retry" | "refused" {
  if (status === 201 || status === 200) return "posted";
  if (status === 207) return "partial";
  const e = (body as { error?: { retryable?: boolean } })?.error;
  if (status === 429 || status >= 500 || e?.retryable === true) {
    return "retry";
  }
  return "refused";
}

// --- The AI label on a post (LEDGER 4sd; the platforms' own rules in
// marketing/prepublish-rules): set at creation, in the entry's
// `platformSpecificData`, because Meta and TikTok cannot add it later.
// Only the platforms listed here are sent a label by the connector; a
// platform that is not listed is never claimed as labelled (the gate then
// holds an AI-made piece for it). `verified` is true where the field is
// in skills/zernio; false where it is the platform's own API name and not
// yet read in Zernio's live reference.
export type LabelField = { key: string; verified: boolean };

export const LABEL_FIELDS: Readonly<Record<string, LabelField>> = {
  instagram: { key: "isAiGenerated", verified: true },
  facebook: { key: "isAiGenerated", verified: true },
  tiktok: { key: "is_aigc", verified: false },
  youtube: { key: "containsSyntheticMedia", verified: false },
};

/** Whether the connector sends the AI label to this platform. */
/** The platforms that have Stories, by our name. */
export const takesStory = (platform: string): boolean =>
  platform === "instagram" || platform === "facebook";

export const sendsAiLabel = (platform: string): boolean =>
  Object.hasOwn(LABEL_FIELDS, platform);

/** The entry's platform data with the label, when one is asked for. */
export function withLabel(platform: string, aiGenerated: boolean | undefined,
  data: Record<string, unknown> | undefined): Record<string, unknown>
  | undefined {
  const f = aiGenerated ? LABEL_FIELDS[platform] : undefined;
  return f ? { ...data, [f.key]: true } : data;
}
