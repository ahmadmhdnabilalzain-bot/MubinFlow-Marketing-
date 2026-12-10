// The document check for a trend watch: the agent's written figures
// are not trusted. The code computes each figure from the posts and
// the rules, and this compares the two, naming each figure that
// differs, is missing, or was written but never computed.
import type { TrendRate } from "./trend-rate";
import type { TrendCallResult } from "./trend-call";

export type TrendFigureValue = number | string | null;
export type TrendFigures = Record<string, TrendFigureValue>;
export type TrendFigureDiff = { figure: string;
  written: TrendFigureValue | undefined;
  computed: TrendFigureValue | undefined;
  why: "differs" | "not written" | "not computed" };
export type TrendCheck = { ok: boolean; differs: TrendFigureDiff[];
  say: string };

/** The figures the note must show for one thing, from the code. */
export function trendFigures(rate: TrendRate, call?: TrendCallResult):
TrendFigures {
  return { ratio: rate.ratio, currentPosts: rate.current.posts,
    priorPosts: rate.prior.posts, currentCreators: rate.current.creators,
    priorCreators: rate.prior.creators, windowDays: rate.windowDays,
    from: rate.prior.from, to: rate.current.to,
    ...(call ? { call: call.call } : {}) };
}

const same = (a: TrendFigureValue | undefined,
  b: TrendFigureValue | undefined): boolean =>
  typeof a === "number" && typeof b === "number"
    ? Math.abs(a - b) < 0.005 : a === b;

/** Compares the written figures with the computed ones, one by one.
 * A figure the note leaves out is "not written"; one it adds that the
 * code did not compute is "not computed" (no figure by hand). */
export function trendCheckFigures(computed: TrendFigures,
  written: TrendFigures): TrendCheck {
  const names = [...new Set([...Object.keys(computed),
    ...Object.keys(written)])];
  const differs: TrendFigureDiff[] = [];
  for (const figure of names) {
    const c = computed[figure], w = written[figure];
    const why = !(figure in written) ? "not written"
      : !(figure in computed) ? "not computed"
        : same(c, w) ? undefined : "differs";
    if (why) differs.push({ figure, written: w, computed: c, why });
  }
  const ok = differs.length === 0;
  return { ok, differs, say: ok ? "every written figure matches the "
    + "figures computed from the records" : "figures that do not match: "
    + differs.map((d) => `${d.figure} (${d.why})`).join(", ") };
}
