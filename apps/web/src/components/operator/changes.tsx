import { getLocale, getTranslations } from "next-intl/server";
import { Badge } from "../ui/badge";
import { Card } from "../ui/card";
import { dateTime } from "../../lib/format";
import { isLocale } from "../../i18n/config";
import type { ChangeRow } from "../../server/data/mine-changes";

/** What the client said no to, with the comment, newest first. */
export async function Changes({ rows }: { rows: ChangeRow[] }) {
  const t = await getTranslations("operator");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  if (rows.length === 0) return <Card className="text-ink-2">
    {t("noChanges")}</Card>;
  return <ul className="flex flex-col gap-2">{rows.map((c) =>
    <li key={c.id}><Card className="p-4">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Badge tone="warn">{t("changesAsked")}</Badge>
        <span className="font-medium">{c.about}</span>
        {c.state ? <Badge>{c.state}</Badge> : null}
        <span className="text-ink-2">{c.by} · {dateTime(locale, c.at)}
        </span>
      </div>
      <p dir="auto" className="mt-2 whitespace-pre-line">{c.words}</p>
    </Card></li>)}</ul>;
}
