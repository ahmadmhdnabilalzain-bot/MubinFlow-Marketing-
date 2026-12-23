import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
import { Notice } from "../../../components/client/notice";
import { SearchPreview } from "../../../components/client/search-preview";
import { Refusal } from "../../../components/refusal";
import { Empty } from "../../../components/states/empty";
import { Card } from "../../../components/ui/card";
import { isLocale } from "../../../i18n/config";
import { day, DOT } from "../../../lib/format";
import { pageTitle } from "../../../lib/page-title";
import { requireClientPerson } from "../../../server/seat";
import {
  messagesOf, searchIdOf, viewSearch,
} from "../../../server/search-client";

export const generateMetadata = pageTitle("clientMessages");
const SM = "text-sm leading-relaxed";

/** The client's messages; a link into one change set opens it here. */
export default async function Messages({ searchParams }: {
  searchParams: Promise<Record<string, string | undefined>> }) {
  await requireClientPerson();
  const q = await searchParams;
  const t = await getTranslations("me.messages");
  const id = await searchIdOf(q["piece"]);
  const back = <Link href="/client/messages" className={
    "mb-4 inline-flex min-h-11 items-center gap-1 text-ink-2 " + SM
  }><ArrowLeft size={16} aria-hidden className="rtl:rotate-180" />
    {t("back")}</Link>;
  if (id) {
    const v = await viewSearch(id);
    if (!v.found) return <Refusal code="not-found" message="" />;
    return <div className="rise mx-auto max-w-md">{back}
      <Notice q={q} /><SearchPreview v={v} /></div>;
  }
  const list = await messagesOf();
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  return <div className="rise mx-auto max-w-md">
    <h1 className={"mb-4 text-xl font-semibold leading-relaxed "
      + "tracking-tight"}>{t("title")}</h1>
    {list.length === 0 ? <Empty Icon={Mail} title={t("empty")} />
      : <ul className="grid gap-3">{list.map((m) => <li key={m.key}><Card>
        <p className={`text-ink-2 ${SM}`}>{t(`kinds.${m.kind}` as never)}
          {DOT}<time dateTime={m.at}>{day(locale, m.at)}</time></p>
        <p className={`mt-1 ${SM}`} dir="auto">{m.text}</p>
        {m.link ? <Link href={m.link} className={"mt-2 inline-flex "
          + "min-h-11 min-w-11 items-center justify-center font-medium "
          + `text-accent ${SM}`}>{t("open")}</Link> : null}
      </Card></li>)}</ul>}
  </div>;
}
