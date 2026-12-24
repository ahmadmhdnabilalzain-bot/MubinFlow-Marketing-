// One figure's movement over the days read, drawn from the records. A
// day not read leaves no point: nothing is filled in.
import Link from "next/link";
import { HomeDigits } from "./home-digits";
import type { Trend } from "../../server/data/home-month";
import { appLine } from "../../lib/app-lines";
import { shownDir, shownLang }
  from "../../../../../org/client-arabic/lines";

const day = (locale: "en" | "ar", iso: string, month: "short" | "long" |
  undefined) => new Intl.DateTimeFormat(locale === "ar"
  ? "ar-AE-u-nu-latn" : "en-GB", { day: "numeric", month,
  timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

/** What was counted, between the first and last day read. The held line
 * is English until Arabic is gated: Arabic keeps the measure's name. */
function Title({ measure, name, locale, from, to }: { measure: string;
  name: string; locale: "en" | "ar"; from: string; to: string }) {
  if (locale === "ar") return name;
  const one = from.slice(0, 7) === to.slice(0, 7);
  const id = measure === "reach" ? "reach-title" : "figure-title";
  return <span lang={shownLang(locale, `app-home.${id}`)}
    dir={shownDir(locale, `app-home.${id}`)}>
    {appLine("app-home", id, locale, { name,
      from: day(locale, from, one ? undefined : "long"),
      to: day(locale, to, "long") })}</span>;
}

export function HomeTrend({ trend, name, locale }: { trend: Trend;
  name: string; locale: "en" | "ar" }) {
  const points = trend.series.flatMap((d, i) => d.actual === null ? []
    : [{ i, v: d.actual, day: d.day }]);
  if (points.length < 2) return null;
  const top = Math.max(...points.map((p) => p.v));
  const low = Math.min(...points.map((p) => p.v));
  const [first, last] = [points[0]!, points.at(-1)!];
  const line = points.map((p) =>
    `${((p.i - first.i) / (last.i - first.i)) * 300},`
    + `${58 - ((p.v - low) / (top - low || 1)) * 52}`).join(" ");
  return <Link href="/client/figures" data-testid="home-trend"
    className="app-focus block border-t border-app-line pt-4">
    <p className="m-0 flex items-baseline justify-between gap-3">
      <span className="text-[0.875rem] text-app-text-2">
        <Title measure={trend.measure} name={name} locale={locale}
          from={first.day} to={last.day} /></span>
      <span dir="ltr" className={"text-[2.25rem] font-semibold "
        + "leading-none tracking-tight"}>
        <HomeDigits value={new Intl.NumberFormat(locale === "ar"
          ? "ar-AE-u-nu-latn" : "en-GB").format(Math.round(trend.actual))} />
      </span></p>
    <svg viewBox="0 0 300 64" preserveAspectRatio="none" aria-hidden
      className="app-dir mt-2 block h-16 w-full">
      <polyline points={line} fill="none" stroke="currentColor"
        strokeWidth="2" vectorEffect="non-scaling-stroke"
        strokeLinejoin="round" /></svg>
    <p className={"home-label m-0 mt-1 flex justify-between "
      + "text-[0.75rem] text-app-text-3"}>
      <span>{day(locale, first.day, "short")}</span>{" "}
      <span>{day(locale, last.day, "short")}</span></p>
  </Link>;
}
