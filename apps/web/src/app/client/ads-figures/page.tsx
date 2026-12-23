import { BarChart3 } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Badge } from "../../../components/ui/badge";
import { Card } from "../../../components/ui/card";
import { Empty } from "../../../components/states/empty";
import { Refusal } from "../../../components/refusal";
import { isLocale } from "../../../i18n/config";
import { num } from "../../../lib/format";
import { pageTitle } from "../../../lib/page-title";
import { adsFiguresFor, type MonthFigures } from "../../../server/ads-figures";
import { requireClientPerson } from "../../../server/seat";

export const generateMetadata = pageTitle("clientAdsFigures");

/** The client's ads figures: spend against the limit approved, and the
 * results each platform reports, per platform. Read only: no form, no
 * action; the figures are the month's report the job kept. */
export default async function AdsFigures() {
  const seat = await requireClientPerson();
  const t = await getTranslations("me.adsFigures");
  const raw = await getLocale();
  const l = isLocale(raw) ? raw : "en";
  const n = (v: number) => num(l, v, 0);
  const r = await adsFiguresFor(seat, seat.client);
  if (!r.ok) return <Refusal code={r.code} message={r.message} />;
  return <div className="rise" data-testid="ads-figures">
    <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
    <p className="mt-1 text-ink-2">{t("lead")}</p>
    {r.value.length === 0
      ? <Empty Icon={BarChart3} title={t("none")} lead={t("noneLead")}
        testId="ads-figures-none" />
      : r.value.map((m) => <Month key={m.order} m={m}
        t={t} n={n} />)}
  </div>;
}

type T = Awaited<ReturnType<typeof getTranslations<"me.adsFigures">>>;

function Month({ m, t, n }: { m: MonthFigures; t: T;
  n: (v: number) => string }) {
  const name = (p: string) => t.has(`platform.${p}`)
    ? t(`platform.${p}` as never) : p;
  return <Card className="mt-6" data-testid="ads-month">
    <h2 className="text-xl font-semibold">{t("month", { from: m.from,
      to: m.to })}</h2>
    <p className="mt-1 text-sm text-ink-2" data-testid="ads-total">
      {t("total", { spent: n(m.spentAed), limit: n(m.approvedAed) })}</p>
    <table className="mt-4 w-full text-start text-sm">
      <thead><tr className="text-ink-2">
        <th scope="col" className="py-2 text-start">{t("platformCol")}</th>
        <th scope="col" className="py-2 text-start">{t("spendCol")}</th>
        <th scope="col" className="py-2 text-start">{t("resultsCol")}</th>
      </tr></thead>
      <tbody>{m.rows.map((x) => <tr key={x.platform} data-platform={x.platform}
        className="border-t border-line">
        <th scope="row" className="py-3 text-start font-medium">
          {name(x.platform)}
          {x.paused ? <Badge tone="warn" className="ms-2">
            {t("paused")}</Badge> : null}</th>
        <td className="py-3"><span dir="ltr" data-testid="spend">
          {n(x.spendAed)}</span>{" "}
          <span className="text-ink-2" data-testid="limit">
            {x.limitAed === null ? t("noLimit")
              : t("of", { limit: n(x.limitAed) })}</span></td>
        <td className="py-3"><span dir="ltr" data-testid="results">
          {n(x.results)}</span>
          <span className="block text-xs text-ink-2">
            {x.resultsBefore === null ? t("noBefore")
              : t("before", { n: n(x.resultsBefore) })}</span></td>
      </tr>)}</tbody>
    </table>
    <p className="mt-3 text-xs text-ink-2">{t("source")}</p>
  </Card>;
}
