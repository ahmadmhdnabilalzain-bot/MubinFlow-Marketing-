import { getLocale, getTranslations } from "next-intl/server";
import { marketingFigureOfMeasure } from "@payroll/engine/marketing";
import type { TargetCard } from "../../client/figures";
import { isLocale } from "../../i18n/config";
import { num } from "../../lib/format";

/** The latest reading of each target at display size, set inside the
 * head of the screen: the answer before the detail. */
export async function FiguresHero({ targets }:
  { targets: TargetCard[] }) {
  const t = await getTranslations("me.figures");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const shown = targets.filter((c) => c.actual !== null);
  if (shown.length === 0) return null;
  return <ul className="flex flex-wrap gap-x-12 gap-y-6">
    {shown.map((c) => {
      const m = marketingFigureOfMeasure(c.measure);
      const name = m && t.has(`measure.${m}`) ? t(`measure.${m}`)
        : c.measure;
      return <li key={c.key}>
        <span dir="ltr" className="display figure block text-7xl
          text-deep-glow sm:text-8xl">{num(locale, c.actual!, 0)}</span>
        <span className="text-deep-mute">{name}
          {" · "}{t(`standing.${c.standing}`)}</span></li>;
    })}
  </ul>;
}
