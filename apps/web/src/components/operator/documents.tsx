import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { BadgeCheck, FileText } from "lucide-react";
import { Badge } from "../ui/badge";
import { Card } from "../ui/card";
import { day } from "../../lib/format";
import { isLocale } from "../../i18n/config";
import type { DocRow } from "../../server/data/types";

const TONE = { draft: "neutral", "in-review": "warn",
  "signed-off": "accent", released: "accent" } as const;

export async function Documents({ client, docs }:
  { client: string; docs: DocRow[] }) {
  const t = await getTranslations("operator");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  if (docs.length === 0) return <Card className={
    "text-ink-2"
  }>{t("noDocs")}</Card>;
  return <ol className="flex flex-col gap-3">
    {docs.map((d) => <li key={`${d.artifact}@${d.version}`}>
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <Link className={
            "flex min-w-0 items-center gap-2 font-medium "
            + "underline-offset-4 hover:underline"
          }
            href={`/operator/${encodeURIComponent(client)}/doc/`
              + `${d.artifact}/${d.version}`}>
            <FileText aria-hidden size={18} className="shrink-0 text-accent" />
            <span className="truncate">{d.name}</span>
            <span className="text-ink-3">v{d.version}</span>
          </Link>
          <Badge tone={TONE[d.status as keyof typeof TONE] ?? "neutral"}>
            {t.has(`status.${d.status}` as never)
              ? t(`status.${d.status}` as never) : d.status}</Badge>
        </div>
        <p className="mt-1 text-sm text-ink-2">
          {t("madeBy", { who: d.author, at: day(locale, d.date) })}</p>
        {d.reviews.length > 0 ? <ul className={
          "mt-3 flex flex-col gap-1.5 text-sm"
        }>
          {d.reviews.map((r, i) => <li key={i}>
            <span className="font-medium">{r.by}</span>{" "}
            <Badge tone={r.verdict === "agree" ? "accent" : "warn"}>
              {r.verdict === "agree" ? t("agreed") : t("asked")}</Badge>
            {r.note ? <span dir="auto" className={
              "text-ink-2"
            }> — {r.note}</span> : null}
          </li>)}
        </ul> : <p className="mt-3 text-sm text-ink-3">{t("noReview")}</p>}
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {d.signOff ? <span className={
            "inline-flex items-center gap-1.5 text-accent"
          }>
            <BadgeCheck aria-hidden size={16} />
            {t("signedBy", { who: d.signOff.by,
              at: day(locale, d.signOff.date) })}</span>
            : <span className="text-ink-3">{t("notSigned")}</span>}
          {d.clientApproval ? <span className="text-accent">
            {t("clientApproved", { who: d.clientApproval.by,
              at: day(locale, d.clientApproval.at) })}</span> : null}
          {d.released ? <span className={
            "text-accent"
          }>{t("released")}</span> : null}
        </div>
      </Card>
    </li>)}
  </ol>;
}
