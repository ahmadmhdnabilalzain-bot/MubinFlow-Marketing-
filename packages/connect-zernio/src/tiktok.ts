// What TikTok asks of every post through Zernio (skills/zernio
// tiktok-posting): the two confirmations, and the client's own choice of
// who can see it, the interaction toggles and the commercial content
// disclosure, within what the creator is allowed; a dry run first. Pure.
import { auth, ZERNIO_API, type Req } from "./rules";

export type CreatorInfo = { privacyLevels: string[]; comment: boolean;
  duet: boolean; stitch: boolean };

/** `GET /v2/accounts/{id}/publishing-limits` (docs.zernio.com/v2, read
 * 2026-12-23): the privacy levels the account offers and its posting
 * limits, read live. A failed read is `null`, and a TikTok post is then
 * refused: nothing is posted on a guess. */
export const creatorInfoRequest = (key: string, accountId: string): Req =>
  ({ method: "GET", headers: auth(key), url: `${ZERNIO_API}/accounts/${
    encodeURIComponent(accountId)}/publishing-limits` });

const flag = (v: unknown) => (v as { enabled?: unknown } | boolean | null)
  === true || (v as { enabled?: unknown } | null)?.enabled === true;

type Loose = Record<string, unknown>;

export function readCreatorInfo(body: unknown): CreatorInfo | null {
  const b = (body ?? {}) as Loose;
  const lv = b.privacyLevels;
  if (!Array.isArray(lv) || lv.length === 0 || b.canPostMore === false) {
    return null;
  }
  const limits = (b.postingLimits ?? b.interactions ?? b) as Loose;
  const ix = (limits.interactionSettings ?? limits) as Loose;
  return { privacyLevels: lv.map((x) => String((x as Loose).value ?? x)),
    comment: flag(ix.allow_comment ?? ix.allowComment ?? ix.comment),
    duet: flag(ix.allow_duet ?? ix.allowDuet ?? ix.duet),
    stitch: flag(ix.allow_stitch ?? ix.allowStitch ?? ix.stitch) };
}

/** Who can see a TikTok post, as TikTok names the levels. */
export const TIKTOK_LEVELS = ["PUBLIC_TO_EVERYONE",
  "MUTUAL_FOLLOW_FRIENDS", "FOLLOWER_OF_CREATOR", "SELF_ONLY"] as const;
/** `brand_organic`: the client's own business; `brand_content`: a paid
 * partnership, which cannot be seen by the client alone. */
export const TIKTOK_COMMERCIAL = ["none", "brand_organic",
  "brand_content"] as const;

/** What the client chose for one post. Nothing has a default. */
export type TiktokChoice = { who: string; comment: boolean; duet: boolean;
  stitch: boolean; commercial: string; consent: boolean };

/** Why a choice cannot be published, or null. */
export function tiktokChoiceFault(c: TiktokChoice,
  levels: readonly string[]): "who" | "commercial" | "consent" | null {
  if (!levels.includes(c.who)) return "who";
  if (!(TIKTOK_COMMERCIAL as readonly string[]).includes(c.commercial)) {
    return "commercial";
  }
  if (c.commercial === "brand_content" && c.who === "SELF_ONLY") {
    return "who";
  }
  return c.consent === true ? null : "consent";
}

export type TiktokSettings = { content_preview_confirmed: true;
  express_consent_given: true; privacy_level: string;
  allow_comment: boolean; allow_duet: boolean; allow_stitch: boolean;
  commercialContentType: string };

const WHY = { who: "the account does not offer that audience for this post",
  commercial: "the commercial content choice is missing",
  consent: "the client has not agreed to TikTok's terms for the post" };

/** The settings of a post as the client chose them, within what the
 * creator allows, or why there are none. */
export function tiktokSettingsFor(i: CreatorInfo | null,
  c: TiktokChoice | undefined): TiktokSettings | { refused: string } {
  if (!c) return { refused: "the client has not chosen how it is posted" };
  if (!i) return { refused: "the creator's allowed settings were not read" };
  const fault = tiktokChoiceFault(c, i.privacyLevels);
  if (fault) return { refused: WHY[fault] };
  return { content_preview_confirmed: true, express_consent_given: true,
    privacy_level: c.who, allow_comment: c.comment && i.comment,
    allow_duet: c.duet && i.duet, allow_stitch: c.stitch && i.stitch,
    commercialContentType: c.commercial };
}
