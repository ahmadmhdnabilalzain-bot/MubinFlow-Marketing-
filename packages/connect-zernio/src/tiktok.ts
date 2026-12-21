// What TikTok asks of every post through Zernio (skills/zernio
// tiktok-posting): the two confirmations, a privacy level the creator is
// allowed (public only, for a Business-app account and for the UAE
// client by default), the interaction toggles as the creator allows
// them, and a dry run first. Pure.
import { auth, ZERNIO_API, type Req } from "./rules";

export type CreatorInfo = { privacyLevels: string[]; comment: boolean;
  duet: boolean; stitch: boolean };

/** [v1 only] The openapi-v2.yaml of 2026-12-21 holds no creator-info
 * route: `POST /v2/posts/validations` answers `tiktokDirectPost` (can
 * it publish today) but not the privacy levels. Until Zernio names the
 * route, a failed read is `null`, and a TikTok post is then refused
 * (`tiktokSettingsFor`): nothing is posted on a guess. */
export const creatorInfoRequest = (key: string, accountId: string): Req =>
  ({ method: "GET", headers: auth(key), url: `${ZERNIO_API}/accounts/${
    encodeURIComponent(accountId)}/tiktok/creator-info` });

const flag = (v: unknown) => (v as { enabled?: unknown } | boolean | null)
  === true || (v as { enabled?: unknown } | null)?.enabled === true;

export function readCreatorInfo(body: unknown): CreatorInfo | null {
  const b = (body ?? {}) as Record<string, unknown>;
  const lv = b.privacyLevels;
  if (!Array.isArray(lv) || lv.length === 0) return null;
  const ix = (b.postingLimits ?? b.interactions ?? b) as
    Record<string, unknown>;
  return { privacyLevels: lv.map(String), comment: flag(ix.allow_comment
    ?? ix.comment), duet: flag(ix.allow_duet ?? ix.duet),
  stitch: flag(ix.allow_stitch ?? ix.stitch) };
}

export type TiktokSettings = { content_preview_confirmed: true;
  express_consent_given: true; privacy_level: string;
  allow_comment: boolean; allow_duet: boolean; allow_stitch: boolean;
  commercialContentType: "brand_organic" };

/** The settings of a public post that promotes the client's own
 * business, or why there are none. Duet and stitch stay off. */
export function tiktokSettingsFor(i: CreatorInfo | null):
  TiktokSettings | { refused: string } {
  if (!i) return { refused: "the creator's allowed settings were not read" };
  const level = "PUBLIC_TO_EVERYONE";
  if (!i.privacyLevels.includes(level)) {
    return { refused: "the account may not post publicly" };
  }
  return { content_preview_confirmed: true, express_consent_given: true,
    privacy_level: level, allow_comment: i.comment, allow_duet: false,
    allow_stitch: false, commercialContentType: "brand_organic" };
}
