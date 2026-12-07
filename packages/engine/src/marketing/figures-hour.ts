// The hour to post, computed, and which of four routes gave it:
// the account's own audience hours, its own posts' results by hour,
// the leaders' posting hours, else the pack's default. All in Gulf time.

/** The route an answer came by. */
export type HourRoute = "audience-hours" | "own-results" | "leaders"
  | "pack-default";

/** The inputs; each is absent where the source has none. */
export type HourInput = {
  platform: string;
  /** The audience's activity by Gulf hour (0 to 23), where given. */
  audience?: readonly { hour: number; active: number }[];
  /** The client's own posts: Gulf hour and the result. */
  own?: readonly { hour: number; result: number | null }[];
  /** The leaders' posts: Gulf hour and the result. */
  leaders?: readonly { hour: number; result: number | null }[];
};

/** The answer: two hours, the route, and what it rests on. */
export type HourAnswer = { route: HourRoute; hours: number[];
  rests: string };

/** Posts the own-results route needs before it speaks. */
export const MARKETING_OWN_HOUR_POSTS = 10;
/** Leaders' posts the leaders' route needs. */
export const MARKETING_LEADER_HOUR_POSTS = 20;
/** The pack's default for every platform, in Gulf time. */
export const MARKETING_DEFAULT_HOURS = [12, 19] as const;
/** Where the default is written. */
export const MARKETING_DEFAULT_HOURS_BASIS = "the social media "
  + "manager's best-time pack: its starting hypothesis, 12:30 and 19:30 "
  + "Gulf time, to be replaced by the account's own data";

const gulf = (h: number) => Number.isInteger(h) && h >= 0 && h <= 23;

function top(rows: readonly { hour: number; value: number }[], n: number) {
  const by = new Map<number, number[]>();
  for (const r of rows) {
    if (gulf(r.hour) && Number.isFinite(r.value)) {
      by.set(r.hour, [...(by.get(r.hour) ?? []), r.value]);
    }
  }
  return [...by].map(([hour, v]) => ({ hour,
    mean: v.reduce((a, b) => a + b, 0) / v.length }))
    .sort((a, b) => b.mean - a.mean || a.hour - b.hour)
    .slice(0, n).map((x) => x.hour).sort((a, b) => a - b);
}

const usable = (r: readonly { hour: number; result: number | null }[]) =>
  r.flatMap((x) => x.result === null ? [] : [{ hour: x.hour,
    value: x.result }]);

/** The hours to post on, and the route used. */
export function marketingPostHour(i: HourInput): HourAnswer {
  const a = (i.audience ?? []).map((x) => ({ hour: x.hour,
    value: x.active }));
  if (a.some((x) => gulf(x.hour))) {
    return { route: "audience-hours", hours: top(a, 2),
      rests: "the hours the account's own audience is active, as the "
        + `${i.platform} gives them` };
  }
  const own = usable(i.own ?? []);
  if (own.length >= MARKETING_OWN_HOUR_POSTS) {
    return { route: "own-results", hours: top(own, 2),
      rests: `the results of ${own.length} of the account's own posts, `
        + "by the hour they went out" };
  }
  const lead = usable(i.leaders ?? []);
  if (lead.length >= MARKETING_LEADER_HOUR_POSTS) {
    return { route: "leaders", hours: top(lead, 2),
      rests: `the results of ${lead.length} public posts of the leaders, `
        + "by the hour they went out" };
  }
  return { route: "pack-default", hours: [...MARKETING_DEFAULT_HOURS],
    rests: MARKETING_DEFAULT_HOURS_BASIS };
}
