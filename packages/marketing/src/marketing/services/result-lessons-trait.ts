// Results teach the agents (LEDGER 4wl): which traits of a client's posts
// win or lose, read from the client's own results. Pure: posts in, trait
// readings out. A trait is a format, hook style, length, posting time or
// topic on one channel. It is judged against the client's own median on
// that channel, behind a minimum of posts and impressions, and a post in
// a season (Ramadan, Eid, summer, National Day) is marked, so a seasonal
// win is not taught as a general one. No client words or copy are read.

/** One post as read: its results and the traits it was made with. */
export type ResultPost = {
  id: string; channel: string; date: string; impressions: number;
  /** The one metric judged (ctr by default), per post. */
  value: number;
  /** format, hookStyle, length, postTime, topic: plain labels. */
  traits: Record<string, string>;
  /** Named by the order when the calendar is movable (Ramadan, Eid). */
  season?: string;
};

export const MARKETING_RESULT_MIN_POSTS = 5;
export const MARKETING_RESULT_MIN_IMPRESSIONS = 20_000;
/** A post with fewer impressions says nothing and is not counted. */
export const MARKETING_RESULT_POST_MIN_IMPRESSIONS = 1_000;
/** A win lifts at least a quarter over the client's median; a loss
 * sits at least a fifth under it (lift is always "better than the
 * median" above one, whatever the metric). */
export const MARKETING_RESULT_WIN_LIFT = 1.25;
export const MARKETING_RESULT_LOSE_LIFT = 0.8;
/** A trait is seasonal when this share of its posts fell in one. */
export const MARKETING_RESULT_SEASON_SHARE = 0.5;
export const MARKETING_RESULT_DIMENSIONS = ["format", "hookStyle", "length",
  "postTime", "topic"] as const;
export const MARKETING_RESULT_SEASONS = ["ramadan", "eid", "summer",
  "national-day"] as const;

export type TraitReading = {
  channel: string; dimension: string; value: string; posts: number;
  impressions: number; lift: number; median: number; own: number;
  direction: "win" | "lose" | "neutral"; season: string | null;
  /** Why it cannot be taught yet: fewer posts or impressions. */
  thin: string | null;
};

/** A rate (never money) to `d` places, as a number. */
const roundTo = (x: number, d: number): number =>
  Math.round(x * 10 ** d) / 10 ** d;

export const marketingMedianOf = (xs: readonly number[]): number => {
  if (xs.length === 0) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};

/** The movable seasons are named by the order; summer (15 June to 15
 * September) and National Day (25 November to 5 December) fall on
 * fixed dates. */
export function marketingResultSeasonOf(p: Pick<ResultPost, "date" | "season">):
  string | null {
  if (p.season) return p.season.toLowerCase();
  const md = p.date.slice(5, 10);
  if (md >= "06-15" && md <= "09-15") return "summer";
  if (md >= "11-25" && md <= "12-05") return "national-day";
  return null;
}

/** The season most of the posts fell in, when at least the share did. */
function seasonOfGroup(g: readonly ResultPost[]): string | null {
  const n = new Map<string, number>();
  for (const p of g) {
    const s = marketingResultSeasonOf(p);
    if (s) n.set(s, (n.get(s) ?? 0) + 1);
  }
  const top = [...n.entries()].sort((a, b) => b[1] - a[1]
    || a[0].localeCompare(b[0]))[0];
  return top && top[1] / g.length >= MARKETING_RESULT_SEASON_SHARE
    ? top[0] : null;
}

function reading(channel: string, dimension: string, value: string,
  g: readonly ResultPost[], own: number, lowerBetter: boolean):
  TraitReading {
  const median = marketingMedianOf(g.map((p) => p.value));
  const lift = own === 0 || median === 0 ? 0
    : lowerBetter ? own / median : median / own;
  const impressions = g.reduce((s, p) => s + p.impressions, 0);
  const thin = g.length < MARKETING_RESULT_MIN_POSTS
    ? `${g.length} post(s) behind it; at least ${
      MARKETING_RESULT_MIN_POSTS} needed`
    : impressions < MARKETING_RESULT_MIN_IMPRESSIONS
      ? `${impressions} impressions behind it; at least `
        + `${MARKETING_RESULT_MIN_IMPRESSIONS} needed` : null;
  const direction = lift >= MARKETING_RESULT_WIN_LIFT ? "win" as const
    : lift > 0 && lift <= MARKETING_RESULT_LOSE_LIFT ? "lose" as const
      : "neutral" as const;
  return { channel, dimension, value, posts: g.length, impressions,
    lift: roundTo(lift, 2), median, own, direction,
    season: seasonOfGroup(g), thin };
}

/** Every trait of every channel, read against the client's own median
 * on that channel. Posts with too few impressions are left out. */
export function marketingResultTraitReadings(posts: readonly ResultPost[],
  lowerBetter = false): TraitReading[] {
  const read = posts.filter((p) => p.impressions
    >= MARKETING_RESULT_POST_MIN_IMPRESSIONS);
  const out: TraitReading[] = [];
  for (const channel of [...new Set(read.map((p) => p.channel))].sort()) {
    const here = read.filter((p) => p.channel === channel);
    const own = marketingMedianOf(here.map((p) => p.value));
    for (const d of MARKETING_RESULT_DIMENSIONS) {
      const by = new Map<string, ResultPost[]>();
      for (const p of here) {
        const v = p.traits[d];
        if (v) by.set(v, [...(by.get(v) ?? []), p]);
      }
      for (const [v, g] of [...by].sort((a, b) =>
        a[0].localeCompare(b[0]))) {
        out.push(reading(channel, d, v, g, own, lowerBetter));
      }
    }
  }
  return out;
}

/** The trait's identity inside a lesson: channel, trait, direction and
 * season; the figures are not part of it. */
export const marketingResultTraitKey = (r: Pick<TraitReading, "channel"
  | "dimension" | "value" | "direction" | "season">) =>
  `${r.channel}|${r.dimension}:${r.value}|${r.direction}|${
    r.season ?? "none"}`;
