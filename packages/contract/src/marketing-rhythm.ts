// The most pieces a week a business account plausibly publishes, for
// each platform and kind. A tier above a row is refused. These are
// ceilings of judgement, not targets: each row names the page of the
// agency's own packs its cadence is read from, and every row is marked
// as judgement because no page states a ceiling.
import type {
  MarketingContentKind, MarketingPlatformId,
} from "./marketing-product-ids";

/** One row of the rhythm table. */
export type MarketingRhythmRow = {
  platform: MarketingPlatformId;
  kind: MarketingContentKind;
  /** The most pieces a week. */
  maxPerWeek: number;
  /** Where the cadence it was read from is written. */
  source: string;
  /** True where the ceiling is the agency's judgement. */
  judgement: boolean;
};

const SMM = "skills/social-media-manager/playbooks/";
const r = (platform: MarketingPlatformId, kind: MarketingContentKind,
  maxPerWeek: number, source: string): MarketingRhythmRow =>
  ({ platform, kind, maxPerWeek, source: `${SMM}${source}`,
    judgement: true });

/** The table. A platform and kind with no row has no known rhythm and
 * is refused. */
export const MARKETING_RHYTHM: readonly MarketingRhythmRow[] = [
  r("instagram", "image", 5, "platform-instagram.md (3 a week)"),
  r("instagram", "carousel", 4, "platform-instagram.md (3 a week)"),
  r("instagram", "short-video", 5, "platform-instagram.md (3 a week)"),
  r("instagram", "story", 14, "platform-instagram.md (daily stories)"),
  r("facebook", "image", 4, "platform-facebook.md (3 a week)"),
  r("facebook", "short-video", 3, "platform-facebook.md (one reel)"),
  r("facebook", "text", 3, "platform-facebook.md (3 a week)"),
  r("facebook", "carousel", 2, "platform-facebook.md (3 a week)"),
  r("tiktok", "short-video", 7, "platform-tiktok.md (3 to 4 a week)"),
  r("x", "text", 14, "platform-x.md (one to two a day)"),
  r("x", "image", 7, "platform-x.md (one to two a day)"),
  r("x", "short-video", 3, "platform-x.md (3 a week otherwise)"),
  r("linkedin", "text", 7, "platform-linkedin.md (2 to 3 plus 2)"),
  r("linkedin", "image", 4, "platform-linkedin.md (2 to 3 plus 2)"),
  r("linkedin", "carousel", 3, "platform-linkedin.md (2 to 3 plus 2)"),
  r("linkedin", "article", 1, "platform-linkedin.md (2 to 3 plus 2)"),
  r("linkedin", "short-video", 2, "platform-linkedin.md (2 to 3 plus 2)"),
  r("youtube", "short-video", 5, "platform-youtube.md (Shorts)"),
  r("youtube", "long-video", 1, "platform-strategy.md (one a month)"),
  r("snapchat", "short-video", 7, "platform-snapchat.md (2 to 3 a week)"),
  r("snapchat", "story", 14, "platform-snapchat.md (Stories)"),
  r("google-business-profile", "text", 3, "platform-gbp.md (one a week)"),
  r("google-business-profile", "image", 3, "platform-gbp.md (one a week)"),
];

/** The row for a platform and kind, if one exists. */
export function marketingRhythmRow(platform: string, kind: string):
  MarketingRhythmRow | undefined {
  return MARKETING_RHYTHM.find((x) =>
    x.platform === platform && x.kind === kind);
}

/** The refusal for a plan piece above its row (or with none), or null. */
export function marketingRhythmRefusal(
  piece: { platform: string; kind: string; perWeek: number },
): string | null {
  const row = marketingRhythmRow(piece.platform, piece.kind);
  if (!row) {
    return `no account's rhythm is known for ${piece.kind} on `
      + `${piece.platform}: rhythm row ${piece.platform}/${piece.kind} `
      + "does not exist";
  }
  return piece.perWeek <= row.maxPerWeek ? null
    : `${piece.perWeek} ${piece.kind} a week on ${piece.platform} is `
      + `above the rhythm row ${piece.platform}/${piece.kind}, at most `
      + `${row.maxPerWeek} a week`;
}
