import { getLocale, getTranslations } from "next-intl/server";
import {
  ByCause, ByName, Status,
} from "../../../components/operator/first-shot/table";
import { Refusal } from "../../../components/refusal";
import { Card, SectionTitle } from "../../../components/ui/card";
import { isLocale } from "../../../i18n/config";
import { num, usd } from "../../../lib/format";
import { firstShotView } from "../../../server/data/first-shot";
import { requireOperator } from "../../../server/seat";
import { pageTitle } from "../../../lib/page-title";

export const generateMetadata = pageTitle("operatorFirstShot");
export const dynamic = "force-dynamic";

export default async function FirstShot() {
  const seat = await requireOperator();
  const t = await getTranslations("firstShot");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const r = await firstShotView(seat);
  if (!r.ok) return <Refusal code={r.code} message={r.message} internal />;
  const { report: p, aim, alarm, minimum } = r.value;
  const pc = (x: number) => `${num(locale, x * 100, 0)}%`;
  return <div className="rise">
    <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
    <p className="mt-1 text-ink-2">{t("lead")}</p>
    <Card className="mt-4" data-testid="rate">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-3xl font-semibold">{p.assets === 0 ? "-"
          : pc(p.share)}</span>
        <Status status={p.status} /></div>
      <p className="mt-2 text-ink-2">{t("count", { hit: p.firstShot,
        n: p.assets })}</p>
      <p className="text-ink-2" dir="auto">{t("waste")}:{" "}
        <span dir="ltr">{usd(locale, p.wasteMicros)}</span>
        {" · "}{t("open", { n: p.open })}</p>
      <p className="mt-2 text-sm text-ink-3" data-testid="aims">
        {t("aims", { aim: pc(aim), alarm: pc(alarm), min: minimum })}</p>
      {p.status === "too-few" ? <p className="text-sm text-ink-3">
        {t("tooFew", { min: minimum })}</p> : null}
    </Card>
    <SectionTitle hint={t("agentHint")}>{t("byAgent")}</SectionTitle>
    <ByName rows={p.byAgent} locale={locale} id="by-agent" />
    <SectionTitle hint={t("serviceHint")}>{t("byService")}</SectionTitle>
    <ByName rows={p.byService} locale={locale} id="by-service" />
    <SectionTitle hint={t("causeHint")}>{t("byCause")}</SectionTitle>
    <ByCause rows={p.wasteByCause} locale={locale} />
  </div>;
}
