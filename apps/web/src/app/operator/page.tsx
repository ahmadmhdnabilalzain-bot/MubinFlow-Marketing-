import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { ChevronRight, Clock } from "lucide-react";
import { Badge } from "../../components/ui/badge";
import { Card } from "../../components/ui/card";
import { Refusal } from "../../components/refusal";
import { listClients } from "../../server/data/clients";
import { requireOperator } from "../../server/seat";
import { dateTime } from "../../lib/format";
import { isLocale } from "../../i18n/config";
import { pageTitle } from "../../lib/page-title";

export const generateMetadata = pageTitle("operator");

export default async function Clients() {
  const seat = await requireOperator();
  const t = await getTranslations("operator");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const r = await listClients(seat);
  if (!r.ok) return <Refusal code={r.code} message={r.message} internal />;
  return <div className="rise">
    <h1 className="text-2xl font-semibold tracking-tight">{t("clients")}</h1>
    <p className="mt-1 text-ink-2">{t("clientsLead")}</p>
    {r.value.length === 0 ? <Card className={
      "mt-6 text-ink-2"
    }>{t("noClients")}</Card> : null}
    <ul className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {r.value.map((c) => <li key={c.client}>
        <Link href={`/operator/${encodeURIComponent(c.client)}`}
          className={
            "block rounded-[var(--radius-card)] border "
            + "border-line bg-card p-5 transition-shadow "
            + "hover:shadow-md"
          }>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className={
                "truncate text-lg font-semibold tracking-tight"
              }>{c.nameEn}</p>
              {c.nameAr ? <p lang="ar" dir="rtl" className={
                "truncate text-ink-2"
              }>{c.nameAr}</p> : null}
              <p className="mt-1 text-sm text-ink-3">{c.sector}</p>
            </div>
            <ChevronRight aria-hidden className={
              "mt-1 shrink-0 text-ink-3 rtl:rotate-180"
            } size={20} />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge tone="accent">
              {c.stage ? t(`stage.${c.stage}` as never) : t("noStage")}
            </Badge>
            <Badge tone={c.waitingFor.client > 0 ? "warn" : "neutral"}>
              {t("waitingClient", { n: c.waitingFor.client })}</Badge>
            <Badge tone={c.waitingFor.operator > 0 ? "warn" : "neutral"}>
              {t("waitingOperator", { n: c.waitingFor.operator })}</Badge>
          </div>
          <p className="mt-4 flex items-center gap-1.5 text-sm text-ink-2">
            <Clock size={15} aria-hidden />
            {c.lastAct ? t("lastAct", { who: c.lastAct.who,
              kind: t(`kind.${c.lastAct.kind}` as never),
              at: dateTime(locale, c.lastAct.at) }) : t("noAct")}
          </p>
        </Link>
      </li>)}
    </ul>
  </div>;
}
