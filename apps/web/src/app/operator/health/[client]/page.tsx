import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Alerts } from "../../../../components/operator/health/alerts";
import { CostList } from "../../../../components/operator/health/costs";
import { Grants, Reads }
  from "../../../../components/operator/health/grants";
import { words } from "../../../../components/operator/health/text";
import { Refusal } from "../../../../components/refusal";
import { Badge } from "../../../../components/ui/badge";
import { Card, SectionTitle } from "../../../../components/ui/card";
import { clientHealth, healthView } from "../../../../server/data/health";
import { requireOperator } from "../../../../server/seat";
import { dateTime } from "../../../../lib/format";
import { pageTitle } from "../../../../lib/page-title";

export const generateMetadata = pageTitle("operatorHealthClient");
export const dynamic = "force-dynamic";

export default async function ClientHealth({ params }:
  { params: Promise<{ client: string }> }) {
  const seat = await requireOperator();
  const { t, locale } = await words();
  const client = decodeURIComponent((await params).client);
  const r = await clientHealth(seat, client);
  const all = await healthView(seat);
  if (!r.ok || !all.ok) {
    const e = !r.ok ? r : all as Extract<typeof all, { ok: false }>;
    return <Refusal code={e.code} message={e.message} internal />;
  }
  const { slice, alerts } = r.value;
  return <div className="rise">
    <Link href="/operator/health" className={
      "mb-4 inline-flex items-center gap-1 text-sm text-ink-2 "
      + "hover:text-ink"}>
      <ArrowLeft size={16} aria-hidden className="rtl:rotate-180" />
      {t.back}</Link>
    <h1 className="text-2xl font-semibold tracking-tight">{client}</h1>
    <p className="mt-1 text-ink-2">{t.clientLead}</p>
    <SectionTitle>{t.alerts}</SectionTitle>
    <Alerts alerts={alerts} />
    <SectionTitle>{t.spend}</SectionTitle>
    {slice.cost ? <CostList rows={[slice.cost]} label={t.byClient} />
      : <Card className="text-ink-2">{t.noSpend}</Card>}
    <SectionTitle>{t.failuresOf}</SectionTitle>
    {slice.failures.length === 0 ? <Card className="text-ink-2">
      {t.noFailures}</Card> : <ul className="flex flex-col gap-2">
      {slice.failures.map((f) => <li key={f.unit}><Card className="p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="bad">{f.cause}</Badge>
          <span className="font-medium">{f.kind}</span>
          <span className="text-ink-2">{f.unit}</span></div>
        <p className="mt-1 text-xs text-ink-3">
          {dateTime(locale, f.at)}</p></Card></li>)}</ul>}
    <SectionTitle>{t.grants}</SectionTitle>
    <Grants s={all.value.snapshot} only={slice.grants} />
    <SectionTitle>{t.reads}</SectionTitle>
    {slice.reads.length === 0 ? <Card className="text-ink-2">
      {t.unknown}</Card> : <Reads rows={slice.reads} />}
  </div>;
}
