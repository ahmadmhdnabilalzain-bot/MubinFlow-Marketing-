import Link from "next/link";
import { Activity } from "lucide-react";
import { Alerts } from "../../../components/operator/health/alerts";
import { CostList } from "../../../components/operator/health/costs";
import { Grants, Reads }
  from "../../../components/operator/health/grants";
import { Failures, Queue, RunsByState }
  from "../../../components/operator/health/queue";
import { words } from "../../../components/operator/health/text";
import { Parts } from "../../../components/operator/health/parts";
import { Vendors } from "../../../components/operator/health/vendors";
import { Refusal } from "../../../components/refusal";
import { Card, SectionTitle } from "../../../components/ui/card";
import { healthView } from "../../../server/data/health";
import { requireOperator } from "../../../server/seat";
import { dateTime } from "../../../lib/format";
import { pageTitle } from "../../../lib/page-title";

export const generateMetadata = pageTitle("operatorHealth");
export const dynamic = "force-dynamic";

export default async function Health() {
  const seat = await requireOperator();
  const { t, locale } = await words();
  const r = await healthView(seat);
  if (!r.ok) return r.code === "not-connected"
    ? <div className="rise"><H1 title={t.title} lead={t.lead} />
      <Card className="mt-6 text-ink-2">{t.notJoined}
        <p className="mt-1 text-sm">{r.message}</p></Card></div>
    : <Refusal code={r.code} message={r.message} internal />;
  const { snapshot: s, alerts, parts } = r.value;
  return <div className="rise">
    <H1 title={t.title} lead={t.lead} />
    <p className="mt-1 text-sm text-ink-3">
      {t.asOf} {dateTime(locale, s.at)}</p>
    {parts ? <>
      <SectionTitle hint={t.partsHint}>{t.parts}</SectionTitle>
      <Parts parts={parts} /></> : null}
    <SectionTitle hint={t.alertsHint}>{t.alerts}</SectionTitle>
    <Alerts alerts={alerts} />
    <SectionTitle>{t.runs}</SectionTitle>
    <RunsByState s={s} />
    <SectionTitle hint={t.queueHint}>{t.queue}</SectionTitle>
    <Queue s={s} />
    <SectionTitle>{t.failures}</SectionTitle>
    <Failures s={s} />
    <SectionTitle hint={t.vendorsHint}>{t.vendors}</SectionTitle>
    <Vendors s={s} />
    <SectionTitle hint={t.costHint}>{t.cost}</SectionTitle>
    <div className="grid gap-3 md:grid-cols-2">
      <CostList rows={s.costByClient} label={t.byClient}
        link={(c) => `/operator/health/${encodeURIComponent(c)}`} />
      <CostList rows={s.costByVendor} label={t.byVendor} />
    </div>
    <SectionTitle>{t.grants}</SectionTitle>
    <Grants s={s} />
    <SectionTitle hint={t.readsHint}>{t.reads}</SectionTitle>
    <Reads rows={s.reads} link />
  </div>;
}

function H1({ title, lead }: { title: string; lead: string }) {
  return <>
    <h1 className="flex items-center gap-2 text-2xl font-semibold "
      ><Activity aria-hidden size={22} />{title}</h1>
    <p className="mt-1 text-ink-2">{lead}</p>
    <p className="mt-2 text-sm"><Link href="/operator"
      className="underline">←</Link></p></>;
}
