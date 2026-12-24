// One figure's movement over the days read, drawn from the records. A
// day not read leaves no point: nothing is filled in.
import Link from "next/link";
import { HomeDigits } from "./home-digits";
import type { Trend } from "../../server/data/home-month";

export function HomeTrend({ trend, name, locale }: { trend: Trend;
  name: string; locale: "en" | "ar" }) {
  const points = trend.series.flatMap((d, i) => d.actual === null ? []
    : [{ i, v: d.actual }]);
  const last = points.at(-1);
  if (!last || points.length < 2) return null;
  const top = Math.max(...points.map((p) => p.v));
  const low = Math.min(...points.map((p) => p.v));
  const line = points.map((p) => `${(p.i / (trend.series.length - 1)) * 300},`
    + `${58 - ((p.v - low) / (top - low || 1)) * 52}`).join(" ");
  return <Link href="/client/figures" data-testid="home-trend"
    className="app-focus block border-t border-app-line pt-4 lg:mt-auto">
    <p className="m-0 flex items-baseline justify-between gap-3">
      <span className="home-label text-[0.875rem] text-app-text-2">{name}</span>
      <span dir="ltr" className={"text-[2.25rem] font-semibold "
        + "leading-none tracking-tight"}>
        <HomeDigits value={new Intl.NumberFormat(locale === "ar"
          ? "ar-AE-u-nu-latn" : "en-GB").format(Math.round(last.v))} />
      </span></p>
    <svg viewBox="0 0 300 64" preserveAspectRatio="none" aria-hidden
      className="app-dir mt-2 block h-16 w-full">
      <polyline points={line} fill="none" stroke="currentColor"
        strokeWidth="2" vectorEffect="non-scaling-stroke"
        strokeLinejoin="round" /></svg>
  </Link>;
}
