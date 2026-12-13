import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { ArrowLeft, HourglassIcon } from "lucide-react";
import { Changes } from "../../../components/operator/changes";
import { Cost } from "../../../components/operator/cost";
import { Documents } from "../../../components/operator/documents";
import { Looks } from "../../../components/operator/looks";
import { Runs } from "../../../components/operator/runs";
import { Refusal } from "../../../components/refusal";
import { Badge } from "../../../components/ui/badge";
import { Card, SectionTitle } from "../../../components/ui/card";
import { clientView } from "../../../server/data/client";
import { clientParam } from "../../../lib/params";
import { changesOf } from "../../../server/data/mine-changes";
import { requireOperator } from "../../../server/seat";

export default async function OneClient({ params }:
  { params: Promise<{ client: string }> }) {
  const seat = await requireOperator();
  const { client } = await params;
  const t = await getTranslations("operator");
  const r = await clientView(seat, clientParam(client));
  if (!r.ok) return <Refusal code={r.code} message={r.message} />;
  const v = r.value;
  const ch = await changesOf(seat, v.client);
  return <div className="rise">
    <Link href="/operator" className={
      "mb-4 inline-flex items-center gap-1 text-sm "
      + "text-ink-2 hover:text-ink"
    }>
      <ArrowLeft size={16} aria-hidden className={
        "rtl:rotate-180"
      } />{t("clients")}</Link>
    <h1 className="text-2xl font-semibold tracking-tight">{v.nameEn}</h1>
    {v.nameAr ? <p lang="ar" dir="rtl" className={
      "text-ink-2"
    }>{v.nameAr}</p> : null}
    <p className="mt-2 text-sm text-ink-2" data-testid="arabic-ground">
      {t(v.arabic.allowed ? "arabicYes" : "arabicNo")}{" "}
      <span dir="auto">{v.arabic.evidence}</span></p>
    <SectionTitle hint={t("waitingHint")}>{t("waitingNow")}</SectionTitle>
    {v.waiting.length === 0 ? <Card className={
      "text-ink-2"
    }>{t("nothingWaits")}</Card> :
      <ul className={
        "flex flex-col gap-2"
      }>{v.waiting.map((w) => <li key={`${w.kind}/${w.id}`}>
        <Card className="flex flex-wrap items-center gap-3 p-4">
          <HourglassIcon aria-hidden size={18} className="text-warn" />
          <Badge tone="warn">
            {t(w.for === "client" ? "forClient" : "forOperator")}</Badge>
          <span className="font-medium">{w.what}</span>
          <span dir="auto" className="text-sm text-ink-2">{w.why}</span>
        </Card></li>)}</ul>}
    <SectionTitle hint={t("changesHint")}>{t("changes")}</SectionTitle>
    {ch.ok ? <Changes rows={ch.value} />
      : <Refusal code={ch.code} message={ch.message} />}
    <SectionTitle hint={t("docsHint")}>{t("documents")}</SectionTitle>
    <Documents client={v.client} docs={v.documents} />
    <SectionTitle hint={t("runsHint")}>{t("runs")}</SectionTitle>
    <Runs tasks={v.tasks} />
    <SectionTitle hint={t("looksHint")}>{t("looks")}</SectionTitle>
    <Looks client={v.client} looks={v.looks} />
    <SectionTitle>{t("cost")}</SectionTitle>
    <Cost cost={v.cost} />
  </div>;
}
