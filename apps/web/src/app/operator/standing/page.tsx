import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { Badge } from "../../../components/ui/badge";
import { Card } from "../../../components/ui/card";
import { Refusal } from "../../../components/refusal";
import { standingBoard } from "../../../server/data/standing";
import { requireOperator } from "../../../server/seat";
import type { Standing } from "../../../client/figures";
import { isLocale } from "../../../i18n/config";
import { pageTitle } from "../../../lib/page-title";

export const generateMetadata = pageTitle("operatorStanding");
const TONE = { ahead: "accent", "on-the-path": "accent", behind: "bad",
  "not-read": "neutral" } as const satisfies Record<Standing, string>;

export default async function StandingBoard() {
  const seat = await requireOperator();
  const t = await getTranslations("standing");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const r = await standingBoard(seat);
  if (!r.ok) return <Refusal code={r.code} message={r.message} internal />;
  return <div className="rise">
    <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
    <p className="mt-1 text-ink-2">{t("lead")}</p>
    {r.value.length === 0 ? <Card className="mt-6 text-ink-2">
      {t("none")}</Card> : null}
    <ul className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3"
      data-testid="board">
      {r.value.map((c) => <li key={c.client}>
        <Link href={`/operator/standing/${encodeURIComponent(c.client)}`}
          data-standing={c.standing} className={
            "block rounded-[var(--radius-card)] border border-line "
            + "bg-card p-5 transition-shadow hover:shadow-md"}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-lg font-semibold">{c.nameEn}</p>
              {c.nameAr ? <p lang="ar" dir="rtl"
                className="truncate text-ink-2">{c.nameAr}</p> : null}
            </div>
            <Badge tone={TONE[c.standing]}>
              {t(`standing.${c.standing}`)}</Badge>
          </div>
          <ul className="mt-3 grid gap-1 text-sm text-ink-2">
            {c.targets.map((x) => <li key={`${x.platform}${x.measure}`}>
              {x.platform} · {x.measure}: {t(`standing.${x.standing}`)}
            </li>)}</ul>
          <p className="mt-3 text-sm">{c.openAlarms === 0
            ? t("noAlarms") : t("alarms", { n: c.openAlarms,
              days: c.oldestDays.toLocaleString(locale) })}
            {c.escalated > 0 ? <Badge tone="bad" className="ms-2">
              {t("escalated", { n: c.escalated })}</Badge> : null}</p>
        </Link></li>)}
    </ul>
  </div>;
}
