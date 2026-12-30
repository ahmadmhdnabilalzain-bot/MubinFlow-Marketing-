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
export type Req = { method: "GET" | "POST" | "PUT" | "PATCH"; url: string;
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
  if (i.handoff || i.headless) {
    return "handoff and headless are not part of the v2 connect call";
  }
  return null;
}

/** The connect call. Docs: https://docs.zernio.com/v2 (`POST /v2/
 * connections`, openapi-v2.yaml `createConnection`, read 2026-12-21):
 * the body is `{ platform, profileId, redirectUrl, welcome, scopes? }`
 * and an OAuth platform answers `201` with `status:
 * awaiting_authorization` and `authUrl`. Inputs are strict: `scopes` is
 * a field of the posting platforms only (the ads connections `metaads`,
 * `tiktokads`, `googleads`... ask for ads access on their own), so it is
 * never sent to an ads connection. The older `GET /connect/{platform}`
 * is v1's. */
export function connectRequest(key: string, i: ConnectIn): Req {
  const bad = connectFault(i);
  if (bad) throw new Error(`connect refused: ${bad}`);
  const platform = i.platform.toLowerCase();
  const ads = /ads$/.test(platform);
  const refuses = (SCOPE_REFUSING as readonly string[]).includes(platform);
  return { method: "POST", url: `${ZERNIO_API}/connections`,
    headers: { ...auth(key), "content-type": "application/json" },
    body: JSON.stringify({ platform, profileId: i.profileId,
      redirectUrl: i.redirectUrl, welcome: i.welcome ?? true,
      ...(ads || refuses ? {} : { scopes: [...(i.areas
        ?? POSTING_ONLY)] }) }) };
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
  queuedFromProfile?: string;
  /** Our own id of the post, by which it is looked up before a resend. */
  externalId?: string;
  /** When the client's approval of this post was given. Kept here: it
   * is never sent to Zernio. */
  approval?: { at: string };
  /** The time the month's calendar gave the post. Kept here: it is
   * never sent to Zernio. */
  calendarAt?: string };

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

/** Why a post may not go to the post door, or null. A dry run posts
 * nothing, and a plain draft waits for a person. */
export function postApprovalFault(i: PostIn): string | null {
  const goes = i.scheduledFor || i.publishNow || i.queuedFromProfile;
  if (i.dryRun || (i.isDraft && !goes)) return null;
  return Number.isNaN(Date.parse(i.approval?.at ?? ""))
    ? "this post is not approved by the client" : null;
}

/** TikTok's settings as v2 names them (`TikTokPlatformOptions`); the
 * older snake_case names are read too. */
const TIKTOK_V2: Record<string, string> = {
  content_preview_confirmed: "contentPreviewConfirmed",
  express_consent_given: "expressConsentGiven",
  privacy_level: "privacyLevel", allow_comment: "allowComment",
  allow_duet: "allowDuet", allow_stitch: "allowStitch" };
const tiktokOptions = (t: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(t).map(([k, v]) =>
    [TIKTOK_V2[k] ?? k, v]));

/** The post call. Docs: https://docs.zernio.com/v2 (`POST /v2/posts`,
 * openapi-v2.yaml `createPost`, read 2026-12-21). Inputs are strict: a
 * destination is `{ platform, accountId, customContent?, customMedia?,
 * scheduledFor?, platformOptions? }` and nothing else, so what v1 kept
 * beside the destination goes into its `platformOptions` (the Story
 * switch `contentType`, the AI label, TikTok's settings). A dry run is
 * `POST /v2/posts/validations`, with the same body; the key is the
 * `Idempotency-Key` header and is never in the body. */
export function postRequest(key: string, i: PostIn): Req {
  const bad = postFault(i);
  if (bad) throw new Error(`post refused: ${bad}`);
  const { idempotencyKey, aiGenerated, alsoStory, tiktokSettings, dryRun,
    approval: _a, calendarAt: _cal, ...rest } = i;
  type Dest = PostIn["platforms"][number];
  const dest = (p: Dest, story: boolean) => {
    const { platformSpecificData, contentType: _t, ...d } = p;
    const opts = withLabel(p.platform, aiGenerated, {
      ...platformSpecificData,
      ...(p.platform === "tiktok" && tiktokSettings
        ? tiktokOptions(tiktokSettings) : {}),
      ...(story ? { contentType: "story" } : {}) });
    return { ...d, ...(opts && Object.keys(opts).length > 0
      ? { platformOptions: opts } : {}) };
  };
  const items = i.mediaItems ?? [];
  const story = (p: Dest) => {
    const { customContent: _c, ...bare } = p;
    return dest({ ...bare, ...(items.length > 1
      ? { customMedia: [items[0]!] } : {}) }, true);
  };
  const body = { ...rest, platforms: i.platforms.flatMap((p) =>
    alsoStory && p.contentType !== "story" && items.length > 0
      && takesStory(p.platform)
      ? [dest(p, p.contentType === "story"), story(p)]
      : [dest(p, p.contentType === "story")]) };
  return { method: "POST", url: `${ZERNIO_API}/posts${dryRun
    ? "/validations" : ""}`, headers: { ...auth(key),
    "content-type": "application/json", "idempotency-key": idempotencyKey },
  body: JSON.stringify(body) };
}

/** The posts that carry our own id (`GET /posts?externalId=`, v2). */
export const findPostRequest = (key: string, externalId: string): Req =>
  ({ method: "GET", headers: auth(key), url: `${ZERNIO_API}/posts`
    + `?externalId=${encodeURIComponent(externalId)}`
    + "&include=platformOptions" });

/** 201 and 200 (a replay of the same key) are done; 207 means some
 * target failed and is never success; the rest follow `retryable`. */
export function postOutcome(status: number, body: unknown):
  "posted" | "partial" | "retry" | "refused" {
  // 201: saved; 202: due now, publishing under a job (`Location`);
  // v2 reports a partial failure by webhook, 207 is v1's
  if (status === 201 || status === 200 || status === 202) return "posted";
  if (status === 207) return "partial";
  const e = (body as { error?: { retryable?: boolean } })?.error;
  // 408 and 409 do not say the post was not made
  if (status === 408 || status === 409 || status === 429 || status >= 500
    || e?.retryable === true) {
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
  // v2 `TikTokPlatformOptions.videoMadeWithAi` (docs.zernio.com/v2,
  // openapi-v2.yaml, read 2026-12-21); `containsSyntheticMedia` is
  // YouTube's `YouTubePlatformOptions` field
  tiktok: { key: "videoMadeWithAi", verified: true },
  youtube: { key: "containsSyntheticMedia", verified: true },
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
