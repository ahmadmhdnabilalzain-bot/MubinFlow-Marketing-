import { getLocale, getTranslations } from "next-intl/server";
import { Card } from "../ui/card";
import { aed, num, usd } from "../../lib/format";
import { isLocale } from "../../i18n/config";
import type { CostView } from "../../server/data/types";

export async function Cost({ cost }: { cost: CostView }) {
  const t = await getTranslations("operator");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  return <div className="grid gap-3 md:grid-cols-3">
    <Card><p className="text-sm text-ink-2">{t("runsCost")}</p>
      <p className={
        "mt-1 text-2xl font-semibold"
      }>{usd(locale, cost.runsMicros)}</p></Card>
    <Card><p className="text-sm text-ink-2">{t("entriesCost")}</p>
      <p className={
        "mt-1 text-2xl font-semibold"
      }>{aed(locale, cost.entriesAed)}</p>
      <p className={
        "text-sm text-ink-3"
      }>{t("entries", { n: cost.entries })}</p></Card>
    <Card><p className="mb-2 text-sm text-ink-2">{t("byAgent")}</p>
      <ul className="flex flex-col gap-1 text-sm">{cost.byAgent.map((a) =>
        <li key={a.agent} className="flex justify-between gap-2">
          <span>{a.agent}</span>
          <span className={
            "text-ink-2"
          }>
            {num(locale, a.runs)} · {usd(locale, a.micros)}</span>
        </li>)}</ul></Card>
  </div>;
}
