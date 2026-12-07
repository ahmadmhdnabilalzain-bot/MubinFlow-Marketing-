import { getTranslations } from "next-intl/server";
import { Card } from "../../ui/card";
import { usd } from "../../../lib/format";
import type { Locale } from "../../../i18n/config";
import type { ClientCosts } from "../../../server/data/costs";

export async function ClientCostList({ clients, fee, locale }: {
  clients: ClientCosts[]; fee: string | null; locale: Locale }) {
  const t = await getTranslations("costs");
  if (clients.length === 0) return <Card className="text-ink-2">
    {t("noClients")}</Card>;
  return <div className="grid gap-3 md:grid-cols-2">
    {clients.map((c) => <Card key={c.client} data-client={c.client}>
      <p className="font-medium" dir="ltr">{c.name} · {c.client}</p>
      <p className="mt-2 text-sm" data-testid="study" dir="ltr">
        {t("study")}: {usd(locale, c.studyMicros)}
        <span className="ms-2 text-ink-3">{fee === null
          ? t("feeNone") : t("fee", { fee })}</span></p>
      <ul className="mt-1 text-sm text-ink-2">
        {c.studyByDocument.map((d) => <li key={d.document}
          className="flex justify-between gap-2" dir="ltr">
          <span>{d.document}</span><span>{usd(locale, d.micros)}</span>
        </li>)}</ul>
      <p className="mt-3 text-sm">{t("months")}</p>
      <ul className="text-sm text-ink-2" data-testid="months">
        {c.months.length === 0 ? <li>{t("noMonths")}</li> : null}
        {c.months.map((m) => <li key={m.period}
          className="flex justify-between gap-2" dir="ltr">
          <span>{m.period}</span><span>{usd(locale, m.micros)}</span>
        </li>)}</ul>
      {c.spread.length > 0 ? <>
        <p className="mt-3 text-sm">{t("spread")}</p>
        <ul className="text-sm text-ink-2" data-testid="spread">
          {c.spread.map((s) => <li key={s.line}
            className="flex justify-between gap-2" dir="ltr">
            <span>{s.line}</span><span>{usd(locale, s.micros)}</span>
          </li>)}</ul></> : null}
      {c.unlinked > 0 ? <p className="mt-2 text-xs text-ink-3">
        {t("unlinked", { n: c.unlinked })}</p> : null}
    </Card>)}
  </div>;
}
