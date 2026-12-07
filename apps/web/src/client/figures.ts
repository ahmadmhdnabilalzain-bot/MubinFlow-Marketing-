// My figures: the targets beside the actual figures by day, and in
// plain words whether the month is ahead, on course or behind. The
// daily records come from another unit; until they exist the screen
// draws from the made-up series below (see FIGURES_NEEDS).

/** The figures the client watches. */
export const FIGURE_KINDS = ["profileVisits", "reach", "engagement"] as const;
export type FigureKind = (typeof FIGURE_KINDS)[number];

/** One day of one figure: the target and the actual (null: not yet). */
export type FigureDay = {
  day: string; target: number; actual: number | null;
};

/** One post with its figures. */
export type PostFigures = {
  id: string; title: string; platform: string; postedAt: string;
  reach: number; engagement: number; profileVisits: number;
};

/** What the screen needs from the store, said once. */
export const FIGURES_NEEDS = [
  "a daily record per client, platform and figure: day, actual",
  "the targets at 30, 60 and 90 days with the baseline they rest on",
  "per post: the post id, its platform, the hour posted, its figures",
] as const;

export type Verdict = "ahead" | "on-course" | "behind" | "too-early";

/** Within this share of the target counts as on course. */
export const ON_COURSE_BAND = 0.05;

/** Whether the month so far is ahead of, on course with, or behind the
 * target for the same days; fewer than three days of figures say
 * nothing. */
export function monthVerdict(days: readonly FigureDay[]): {
  verdict: Verdict; target: number; actual: number; gap: number;
} {
  const seen = days.filter((d) => d.actual !== null);
  const target = seen.reduce((n, d) => n + d.target, 0);
  const actual = seen.reduce((n, d) => n + (d.actual ?? 0), 0);
  if (seen.length < 3 || target <= 0) {
    return { verdict: "too-early", target, actual, gap: 0 };
  }
  const gap = (actual - target) / target;
  const verdict = gap > ON_COURSE_BAND ? "ahead"
    : gap < -ON_COURSE_BAND ? "behind" : "on-course";
  return { verdict, target, actual, gap };
}

// a small deterministic generator, so a test and a screenshot agree
function lcg(seed: number) {
  let s = seed >>> 0;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32;
}

/** A made-up month for the made-up client: the target climbs from the
 * baseline to the 30-day target; the actual follows with noise. */
export function madeUpMonth(o: {
  kind: FigureKind; start: string; days: number; elapsed: number;
  baseline: number; target30: number; lift: number; seed?: number;
}): FigureDay[] {
  const rand = lcg(o.seed ?? 7);
  const out: FigureDay[] = [];
  for (let i = 0; i < o.days; i++) {
    const t = o.days === 1 ? 1 : i / (o.days - 1);
    const target = Math.round(o.baseline + (o.target30 - o.baseline) * t);
    const noise = 0.9 + rand() * 0.2;
    const actual = i < o.elapsed
      ? Math.round((o.baseline + (o.target30 - o.baseline) * t * o.lift)
        * noise) : null;
    const d = new Date(Date.parse(`${o.start}T00:00:00Z`) + i * 86_400_000);
    out.push({ day: d.toISOString().slice(0, 10), target, actual });
  }
  return out;
}
