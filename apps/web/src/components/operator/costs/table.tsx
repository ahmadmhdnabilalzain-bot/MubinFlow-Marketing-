import { getTranslations } from "next-intl/server";
import { Badge } from "../../ui/badge";
import { Card } from "../../ui/card";
import { usd } from "../../../lib/format";
import type { Locale } from "../../../i18n/config";
import type { CostRowView, PartView, WorkView }
  from "../../../server/data/costs";

const TONE = { observed: "accent", setting: "neutral",
  demonstration: "bad" } as const;

export async function Parts({ parts, locale }:
  { parts: PartView[]; locale: Locale }) {
  const t = await getTranslations("costs");
  return <table className="mt-2 w-full text-sm">
    <thead><tr className="text-ink-3">
      <th className="text-start font-normal">{t("part")}</th>
      <th className="text-end font-normal">{t("setting")}</th>
      <th className="text-end font-normal">{t("observed")}</th>
      <th className="text-start ps-3 font-normal">{t("inUse")}</th>
    </tr></thead>
    <tbody>{parts.map((p) => <tr key={p.part} data-part={p.part}
      data-used={p.used} className="border-t border-line">
      <td>{t(`parts.${p.part}`)}</td>
      <td className="text-end" dir="ltr">{p.micros === null
        ? t("notSet") : usd(locale, p.micros)}</td>
      <td className="text-end" dir="ltr">{p.observed === null
        ? t("notMeasured")
        : `${usd(locale, p.observed)} (${t("pieces", { n: p.pieces })})`}
      </td>
      <td className="ps-3"><Badge tone={TONE[p.used]}>
        {t(`used.${p.used}`)}</Badge>
        <span className="ms-2 text-ink-3" dir="ltr">{p.asOf}</span></td>
    </tr>)}</tbody></table>;
}

export async function CostTable({ rows, works, locale }: {
  rows: CostRowView[]; works: WorkView[]; locale: Locale }) {
  const t = await getTranslations("costs");
  if (rows.length === 0) return <Card className="text-ink-2">
    {t("noTable")}</Card>;
  return <div className="grid gap-3 md:grid-cols-2">
    {rows.map((r) => <Card key={r.kind} data-kind={r.kind}>
      <p className="font-medium">{r.kind} · {t(`crafts.${r.craft}`)}
        <span className="ms-2 text-sm text-ink-3">{t("per",
          { unit: r.per })}</span></p>
      <p className="text-sm text-ink-2" dir="ltr">
        {t("whole")} {usd(locale, r.total)}</p>
      <Parts parts={r.parts} locale={locale} /></Card>)}
    {works.map((w) => <Card key={w.id} data-work={w.id}>
      <p className="font-medium">{w.name}
        <span className="ms-2 text-sm text-ink-3">
          {t("service", { service: w.service })}</span></p>
      <p className="text-sm text-ink-2" dir="ltr">
        {t("whole")} {usd(locale, w.total)}</p>
      <Parts parts={w.parts} locale={locale} /></Card>)}
  </div>;
}
