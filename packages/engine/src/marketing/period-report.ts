// The monthly report's reading of two periods (owner rule 4wk): what
// rose, what fell and the likely cause. A cause is named only from what
// the records hold: a seasonal effect that applies to the dates, or a
// fact the caller gives (a post that did far better, a corrective step
// taken). Where there is none, it says the cause is not known; it never
// invents one.
import { marketingChangeWords, type PeriodCompare }
  from "./period-compare";
import { marketingSeasonsOver } from "./period-season";

export type KnownCause = { figure: string; words: string };
export type ReportLine = { platform: string; figure: string;
  direction: PeriodCompare["direction"]; words: string; cause: string };

function causeOf(c: PeriodCompare, platform: string,
  known: readonly KnownCause[]): string {
  if (c.direction === "level" || c.direction === "not-compared") return "";
  const facts = known.filter((k) => k.figure === c.figure
    || k.figure === `${platform}/${c.figure}`).map((k) => k.words);
  const seasons = marketingSeasonsOver(c.now.from, c.now.to)
    .map((s) => `${s.name} (${s.days} of the days${s.estimate
      ? ', an estimate until the official UAE announcement' : ''})`);
  const parts = [...facts, ...(seasons.length ? [`these dates touch ${
    seasons.join(' and ')}, which may have played a part`] : [])];
  return parts.length ? `Likely cause: ${parts.join('; ')}.`
    : 'Cause: not known from our records; we do not guess.';
}

/** One line per platform and figure: what rose, what fell, and why. */
export function marketingPeriodReport(items: readonly { platform: string;
  compare: PeriodCompare }[], known: readonly KnownCause[] = []):
  ReportLine[] {
  return items.map(({ platform, compare: c }) => ({ platform,
    figure: c.figure, direction: c.direction,
    words: `${platform} ${c.figure}: ${marketingChangeWords(c)}`,
    cause: causeOf(c, platform, known) }));
}
