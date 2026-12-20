import { getLocale, getTranslations } from "next-intl/server";
import { ClientCostList } from "../../../components/operator/costs/clients";
import { CostTable } from "../../../components/operator/costs/table";
import { Refusal } from "../../../components/refusal";
import { SectionTitle } from "../../../components/ui/card";
import { isLocale } from "../../../i18n/config";
import { costsView } from "../../../server/data/costs";
import { requireOperator } from "../../../server/seat";
import { signupWorld } from "../../../server/signup";
import { pageTitle } from "../../../lib/page-title";

export const generateMetadata = pageTitle("operatorCosts");
export const dynamic = "force-dynamic";

export default async function Costs() {
  const seat = await requireOperator();
  const t = await getTranslations("costs");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const r = await costsView(seat);
  if (!r.ok) return <Refusal code={r.code} message={r.message} internal />;
  const w = await signupWorld();
  const fee = await w.studyFee();
  return <div className="rise">
    <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
    <p className="mt-1 text-ink-2">{t("lead")}</p>
    <SectionTitle hint={t("tableHint")}>{t("table")}</SectionTitle>
    <CostTable rows={r.value.rows} works={r.value.works}
      locale={locale} />
    <SectionTitle hint={t("clientsHint")}>{t("clients")}</SectionTitle>
    <ClientCostList clients={r.value.clients} locale={locale}
      fee={fee === null ? null : w.showAed(fee)} />
  </div>;
}
