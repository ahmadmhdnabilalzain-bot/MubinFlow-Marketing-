// One chosen target against its path: the standing in plain words, the
// chart, and how it was worked out.
import { getLocale, getTranslations } from "next-intl/server";
import { marketingFigureOfMeasure } from "@payroll/engine/marketing";
import type { Standing, TargetCard } from "../../client/figures";
import { intlTag, isLocale } from "../../i18n/config";
import { num } from "../../lib/format";
import { Badge } from "../ui/badge";
import { Card } from "../ui/card";
import { FiguresChart } from "./chart";

const TONE = { ahead: "accent", "on-the-path": "accent", behind: "warn",
  "not-read": "neutral" } as const satisfies Record<Standing, string>;

export async function TargetView({ c, operator }:
  { c: TargetCard; operator?: boolean | undefined }) {
  const t = await getTranslations("me.figures");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const n = (v: number | null) => v === null ? "–" : num(locale, v, 0);
  const fig = marketingFigureOfMeasure(c.measure);
  const name = fig && t.has(`measure.${fig}`) ? t(`measure.${fig}`)
    : c.measure;
  const platform = t.has(`platform.${c.platform}`)
    ? t(`platform.${c.platform}`) : c.platform;
  return <Card deep data-testid="target" data-standing={c.standing}
    className="grid gap-x-12 p-7 sm:p-10 xl:grid-cols-[1fr_1.7fr]">
    <div className="xl:col-start-1">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h3 className="display text-xl">{name}</h3>
        <p className="text-xs text-deep-mute">{platform}</p></div>
      <Badge tone={TONE[c.standing]}>{t(`standing.${c.standing}`)}</Badge>
    </div>
    {c.standing === "not-read" ? null : <p className="mt-3 flex flex-wrap
      items-baseline gap-x-2">
      <span dir="ltr" className="display figure text-8xl"
        data-testid="hero">{n(c.actual)}</span>
      <span className="text-sm text-deep-mute">{t("heroPath", {
        low: n(c.pathLow), high: n(c.pathHigh) })}</span></p>}
    <p className="mt-2 text-sm text-deep-mute">{t(`says.${c.standing}`)}
      {" "}{c.standing === "not-read" ? t("neverFill") : t("pace", {
        actual: n(c.actual), low: n(c.pathLow), high: n(c.pathHigh) })}</p>
    </div>
    <div className={"mt-3 xl:col-start-2 xl:row-span-2 xl:row-start-1 "
      + "xl:self-center"}><FiguresChart days={c.series}
      locale={intlTag(locale)} low={t("lowLine")} high={t("highLine")}
      actual={t("actual")} onDeep
      label={`${name}: ${t(`standing.${c.standing}`)}`} /></div>
    <div className="xl:col-start-1">
    {c.steps ? <p className="mt-2 text-xs text-deep-mute">
      {t("stepsLead", { start: n(c.baseline) })}{" "}{t("stepsPath", {
        a: n(c.steps.d30[0]), b: n(c.steps.d30[1]),
        c: n(c.steps.d60[0]), d: n(c.steps.d60[1]),
        e: n(c.steps.d90[0]), f: n(c.steps.d90[1]) })}</p>
      : <p className="mt-2 text-xs text-deep-mute">{t("noBaseline")}</p>}
    <details className="mt-2 text-xs text-deep-mute">
      <summary className="min-h-11 cursor-pointer py-3">
        {t("how")}</summary>
      <p lang="en" dir="ltr">{c.reason}</p>
      {operator ? <p className="mt-1 font-mono">{c.key}</p> : null}
    </details></div>
  </Card>;
}
