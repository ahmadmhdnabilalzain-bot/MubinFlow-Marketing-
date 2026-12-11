import { getLocale, getTranslations } from "next-intl/server";
import { withBase } from "../../lib/base-path";
import { Badge } from "../ui/badge";
import { Card } from "../ui/card";
import { dateTime } from "../../lib/format";
import { isLocale } from "../../i18n/config";
import type { LookRow } from "../../server/data/types";

export async function Looks({ client, looks }:
  { client: string; looks: LookRow[] }) {
  const t = await getTranslations("operator");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const enc = encodeURIComponent(client);
  if (looks.length === 0) return <Card className={
    "text-ink-2"
  }>{t("noLooks")}</Card>;
  return <ul className="grid gap-3 md:grid-cols-2">
    {looks.map((l) => <li key={`${l.task}/${l.n}`}><Card>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={l.whose === "client" ? "accent" : "warn"}>
          {l.whose === "client" ? t("ownSite") : l.whose}</Badge>
        <Badge>{l.view}</Badge>
        <span className="text-sm text-ink-3">{dateTime(locale, l.at)}</span>
      </div>
      <p className={
        "ltr-island mt-2 break-all text-sm text-ink-2"
      }>{l.address}</p>
      <div className="mt-3 flex gap-2 overflow-x-auto">
        {l.pictures.length === 0 ? <p className={
          "text-sm text-ink-3"
        }>{t("noPictures")}</p> : null}
        {l.pictures.map((p) => <a key={p}
          href={withBase(`/api/file/${enc}/${p}`)}
          target="_blank" rel="noreferrer">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img loading="lazy" alt={t("lookAlt", { address: l.address })}
            src={withBase(
              `/api/file/${encodeURIComponent(client)}/${p}`)}
            className={
              "h-56 w-auto max-w-none rounded-lg border border-line "
              + "object-cover object-top"
            } /></a>)}
      </div>
    </Card></li>)}
  </ul>;
}
