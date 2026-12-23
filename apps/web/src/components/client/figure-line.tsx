// What a target's row says: the value, the target and the period; with
// no value yet, since when we measure. Never a standing on its own.
import { marketingFigureOfMeasure } from "@payroll/engine/marketing";
import { appLine } from "../../lib/app-lines";
import { day, num } from "../../lib/format";
import type { Locale } from "../../i18n/config";
import { shownDir, shownLang }
  from "../../../../../org/client-arabic/lines";

export type FigureFacts = { actual?: number | null | undefined;
  pathLow?: number | null | undefined;
  pathHigh?: number | null | undefined; since?: string | undefined;
  /** The target's measure: not every one is read daily. */
  measure?: string | undefined };

export function figureRow(f: FigureFacts, locale: Locale) {
  const n = (v: number) => num(locale, v, 0);
  const full = typeof f.actual === "number"
    && typeof f.pathLow === "number" && typeof f.pathHigh === "number";
  if (f.measure !== undefined && !marketingFigureOfMeasure(f.measure)) {
    return { read: false, id: "figure-never", vars: {} };
  }
  if (full && f.since) {
    return { read: true, id: "figure", vars: { actual: n(f.actual!),
      low: n(f.pathLow!), high: n(f.pathHigh!),
      date: day(locale, f.since) } };
  }
  return { read: false, id: f.since ? "figure-none" : "figure-unstarted",
    vars: f.since ? { date: day(locale, f.since) } : {} };
}

export function FigureLine({ facts, locale }:
  { facts: FigureFacts; locale: Locale }) {
  const row = figureRow(facts, locale);
  const lang = locale === "ar" ? "ar" : "en";
  return <span data-testid="figure-line"
    className="app-t-small block" lang={shownLang(lang,
      `app-home.${row.id}`)} dir={shownDir(lang, `app-home.${row.id}`)}>
    {appLine("app-home", row.id, lang, row.vars)}</span>;
}
