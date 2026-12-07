// A platform's answer made into our figures. A figure the platform
// did not give is "not given" with a reason, never 0.
import type {
  MarketingDayFigure, MarketingFigureValue, MarketingPostFigure,
} from "@payroll/contract";

type Json = Record<string, unknown>;
type Day = Record<MarketingDayFigure, MarketingFigureValue>;
type Post = Record<MarketingPostFigure, MarketingFigureValue>;
type Raw = Record<string, number>;

/** Which of our figures each platform name feeds. */
const DAY_NAMES: Record<MarketingDayFigure, string[]> = {
  reach: ["reach"], views: ["views", "impressions"],
  profileVisits: ["profile_views", "profile_visits", "profileVisits"],
  followers: ["followers", "follower_count", "followers_count"],
  likes: ["likes"], comments: ["comments"], shares: ["shares"],
  saves: ["saved", "saves"],
  interactions: ["total_interactions", "interactions"],
  linkTaps: ["profile_links_taps", "link_taps"],
};
const POST_NAMES: Record<MarketingPostFigure, string[]> = {
  reach: ["reach"], views: ["views", "impressions"], likes: ["likes"],
  comments: ["comments"], shares: ["shares"], saves: ["saved", "saves"],
  interactions: ["total_interactions", "interactions"],
  linkTaps: ["link_taps", "profile_links_taps"],
};

const num = (v: unknown) => typeof v === "number" && Number.isFinite(v)
  && v >= 0 ? v : undefined;

function pick<K extends string>(names: Record<K, string[]>, raw: Raw,
  why: (k: K) => string): Record<K, MarketingFigureValue> {
  const out = {} as Record<K, MarketingFigureValue>;
  for (const k of Object.keys(names) as K[]) {
    const hit = names[k].map((n) => num(raw[n])).find((v) => v !== undefined);
    out[k] = hit !== undefined ? hit : { notGiven: why(k) };
  }
  return out;
}

const reasonFor = (notRead: unknown, label: string) => (k: string) => {
  const list = Array.isArray(notRead) ? notRead as Json[] : [];
  const m = list.find((n) => typeof n.what === "string"
    && n.what.toLowerCase().includes(k.toLowerCase().replace(
      /([A-Z])/g, " $1").trim()));
  return typeof m?.why === "string" ? m.why.slice(0, 280)
    : `${label} did not give ${k}`;
};

/** The figures of one Gulf day from a platform's `results` answer, or
 * undefined where the answer holds no row for that day. */
export function marketingDayFromAnswer(data: unknown, day: string,
  label: string): Day | undefined {
  const d = (data ?? {}) as Json;
  const rows = Array.isArray(d.days) ? d.days as Json[] : [];
  const row = rows.find((r) => r?.day === day);
  if (!row || typeof row.figures !== "object" || !row.figures) {
    return undefined;
  }
  return pick(DAY_NAMES, row.figures as Raw, reasonFor(d.notRead, label));
}

/** The figures of one post from a `results` answer, or undefined. */
export function marketingPostFromAnswer(data: unknown, platformPostId: string,
  label: string): Post | undefined {
  const d = (data ?? {}) as Json;
  const rows = Array.isArray(d.posts) ? d.posts as Json[] : [];
  const row = rows.find((r) => r?.id === platformPostId);
  if (!row || typeof row.figures !== "object" || !row.figures) {
    return undefined;
  }
  return pick(POST_NAMES, row.figures as Raw, reasonFor(d.notRead, label));
}
