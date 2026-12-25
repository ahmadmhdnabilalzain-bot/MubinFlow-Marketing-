// This period beside the previous one, per platform and figure, and the
// steps added when a figure fell behind its pace (4wk). A fall is shown
// as a fall: a warning tone, a down arrow and the word, never colour
// alone and never hidden. Too few days read: no comparison, and the
// minimum is named.
import { getLocale, getTranslations } from "next-intl/server";
import type { CompareCard, PacingCard } from "../../client/figures";
import { isLocale } from "../../i18n/config";
import { num } from "../../lib/format";
import { Badge } from "../ui/badge";
import { Card } from "../ui/card";

const ARROW = { rose: "▲", fell: "▼", level: "=",
  "not-compared": "–" } as const;

export async function CompareView({ cards, pacing }:
  { cards: CompareCard[]; pacing: PacingCard[] }) {
  const t = await getTranslations("me.figures");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const n = (v: number | null) => v === null ? "–" : num(locale, v, 0);
  const name = (f: string) => t.has(`measure.${f}`) ? t(`measure.${f}`) : f;
  const where = (p: string) => t.has(`platform.${p}`)
    ? t(`platform.${p}`) : p;
  return <>
    {pacing.length > 0 ? <Card data-testid="pacing" className="mb-4">
      <h3 className="text-base font-semibold">{t("pacing.title")}</h3>
      <ul className="mt-2 grid gap-2 text-sm">
        {pacing.map((p) => <li key={`${p.platform}${p.figure}`}
          lang="en" dir="ltr">{p.words}</li>)}</ul></Card> : null}
    {cards.length === 0 ? <p className="text-sm text-ink-2">
      {t("compare.none")}</p>
      : <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
        data-testid="compare">{cards.map((c) => <li key={
          `${c.platform}${c.figure}`}><Card data-direction={c.direction}>
        <p className="text-xs text-ink-2">{where(c.platform)}</p>
        <h4 className="font-semibold">{name(c.figure)}</h4>
        {c.direction === "not-compared" ? <p className="mt-2 text-sm"
          data-testid="not-compared">{t("compare.tooFew", {
            min: c.minDays, now: c.daysNow, before: c.daysPrevious })}</p>
          : <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
            <span dir="ltr" className="text-2xl font-semibold">
              {n(c.now)}</span>
            <span className="text-sm text-ink-2">{t("compare.before",
              { before: n(c.previous) })}</span>
            <Badge tone={c.tone}><span aria-hidden="true">
              {ARROW[c.direction]}</span> {t(`compare.${c.direction}`, {
              change: n(c.change === null ? null : Math.abs(c.change)),
              pct: c.changePct === null ? "–" : Math.abs(Math.round(
                c.changePct * 100)) })}</Badge></p>}
        {c.seasons.map((s) => <p key={s.id} data-testid="season"
          className="mt-1 text-xs text-ink-2">{t(`compare.season.${s.id}`,
            { days: s.days })}{s.estimate
            ? ` ${t("compare.estimate")}` : ""}</p>)}
      </Card></li>)}</ul>}
  </>;
}
