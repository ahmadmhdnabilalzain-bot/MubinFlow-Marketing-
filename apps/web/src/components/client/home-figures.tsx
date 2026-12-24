// How the figures move, in large type: what was read, and where it
// stands against the path to the target. A figure not yet read says so.
import { HomeDigits } from "./home-digits";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { marketingFigureOfMeasure } from "@payroll/engine/marketing";
import type { Home } from "@payroll/marketing-client-api";
import { Status, type Tone } from "../app";
import { FigureLine, figureRow } from "./figure-line";

const TONE: Record<string, Tone> = { ahead: "ok", "on-the-path": "ok",
  behind: "warn", "not-read": "neutral" };

type Target = Home["targets"][number];
export type FigureWords = { title: string;
  name: (measure: string) => string;
  standing: (standing: string) => string };

/** Where the figure sits against its path, drawn from the same numbers
 * the line below states. */
function Path({ low, high, actual }: { low: number; high: number;
  actual: number }) {
  const top = Math.max(high, actual) * 1.15 || 1;
  const at = (x: number) => `${Math.min(100, (x / top) * 100)}%`;
  const span = `calc(${at(high)} - ${at(low)})`;
  return <span aria-hidden className={"relative mt-4 block h-3 "
    + "rounded-full bg-app-sunken"}>
    <span className="absolute inset-y-0 rounded-full bg-app-ink/15"
      style={{ insetInlineStart: at(low), width: span }} />
    <span className={"absolute inset-y-0 start-0 rounded-full "
      + "bg-app-ink"} style={{ width: at(actual) }} />
  </span>;
}

export function HomeFigures({ targets, words, locale }: {
  targets: Target[]; words: FigureWords; locale: "en" | "ar" }) {
  return <section aria-labelledby="figures-h" className="mt-10 md:mt-14">
    <h2 id="figures-h" className="m-0 mb-5"><Link href="/client/figures"
      className={"app-focus inline-flex min-h-11 items-center gap-3 "
        + "text-[1.75rem] font-semibold tracking-tight md:text-[2.5rem]"}>
      {words.title}<ArrowRight size={24} aria-hidden className="app-dir" />
    </Link></h2>
    {targets.length > 0 ? <ul className={"m-0 grid list-none gap-x-10 "
      + "gap-y-8 p-0 md:grid-cols-3"}>
      {targets.map((c) => {
        const m = marketingFigureOfMeasure(c.measure);
        const read = figureRow(c, locale).read;
        return <li key={c.key} className="border-t-2 border-app-ink pt-4">
          <p className="m-0 text-[1.0625rem] md:text-[1.375rem]">
            {m ? words.name(m) : c.measure}</p>
          {read && typeof c.actual === "number" ? <p className={
            "figure m-0 mt-1 "
            + "text-[3rem] font-semibold leading-none tracking-tight "
            + "md:text-[4.5rem]"} dir="ltr">
            <HomeDigits
              value={new Intl.NumberFormat("en-GB").format(c.actual)} />
            </p> : null}
          {read && typeof c.actual === "number"
            && typeof c.pathLow === "number"
            && typeof c.pathHigh === "number" ? <Path low={c.pathLow}
              high={c.pathHigh} actual={c.actual} /> : null}
          <div className="mt-3 md:text-[1.125rem]">
            {read ? <Status tone={TONE[c.standing] ?? "neutral"}>
              {words.standing(c.standing)}</Status> : null}
            <FigureLine facts={c} locale={locale} /></div>
        </li>;
      })}
    </ul> : null}
  </section>;
}
