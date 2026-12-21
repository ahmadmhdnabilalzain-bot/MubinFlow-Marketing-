// The figures of one client, top to bottom: alarms, each target, days
// not read, each post, the week's learning. The client and the operator
// read the same body; the operator's adds sources and failures.
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { SPANS, type FiguresView } from "../../client/figures";
import { isLocale } from "../../i18n/config";
import { day as dayOf, dateTime } from "../../lib/format";
import { Badge } from "../ui/badge";
import { Inbox } from "lucide-react";
import { Empty } from "../states/empty";
import { Card, SectionTitle } from "../ui/card";
import { CompareView } from "./figures-compare";
import { AlarmsView, NoteView, UnreadView } from "./figures-more";
import { PostsView } from "./figures-posts";
import { TargetView } from "./figures-target";

export async function FiguresBody({ v, operator, base }:
  { v: FiguresView; operator?: boolean; base: string }) {
  const t = await getTranslations("me.figures");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  return <>
    <nav aria-label={t("spanLabel")} className="mt-4 flex flex-wrap gap-2">
      {SPANS.map((s) => <Link key={s} href={`${base}?span=${s}`}
        aria-current={s === v.span ? "page" : undefined}
        className={`inline-flex min-h-11 items-center rounded-full border
          px-4 text-sm ${s === v.span ? "border-accent bg-accent-wash"
          + " text-accent" : "border-line text-ink-2"}`}>
        {t(`span${s}`)}</Link>)}
      <span className={"w-full text-xs text-ink-2 sm:ms-auto sm:w-auto "
        + "sm:self-center"}>
        {t("asOf", { day: dayOf(locale, v.today) })}</span>
    </nav>
    {v.alarms.length > 0 ? <>
      <SectionTitle hint={t("alarms.lead")}>{t("alarms.title")}
      </SectionTitle><AlarmsView alarms={v.alarms} operator={operator} />
    </> : null}
    <SectionTitle hint={t("targets.lead")}>{t("targets.title")}
    </SectionTitle>
    {v.targets.length === 0 ? <Empty compact Icon={Inbox}
      title={t("targets.none")} />
      : <div className="grid gap-4 xl:grid-cols-2">
      {v.targets.map((c) => <TargetView key={c.key} c={c}
        operator={operator} />)}</div>}
    <SectionTitle hint={t("compare.lead")}>{t("compare.title")}
    </SectionTitle>
    <CompareView cards={v.comparisons} pacing={v.pacing} />
    <SectionTitle>{t("unread.title")}</SectionTitle>
    <UnreadView days={v.unread} operator={operator} />
    <SectionTitle hint={t("posts.lead")}>{t("posts.title")}
    </SectionTitle>
    <PostsView posts={v.posts} />
    <SectionTitle hint={t("learning.lead")}>{t("learning.title")}
    </SectionTitle>
    <NoteView note={v.note} />
    {operator && v.readings ? <>
      <SectionTitle hint={t("sources.lead")}>{t("sources.title")}
      </SectionTitle>
      <Card><ul className="grid gap-1 text-sm" data-testid="sources">
        {v.readings.slice(0, 40).map((r) => <li key={`${r.platform}${r.day}`}
          className="flex flex-wrap items-center gap-2">
          <span>{r.day}</span>
          <span className="text-xs text-ink-2">{r.platform}</span>
          <Badge tone={r.state === "read" ? "accent" : "warn"}>
            {t(`sources.${r.state}`)}</Badge>
          <span className="text-xs text-ink-2" lang="en" dir="ltr">
            {r.via}, {dateTime(locale, r.readAt)}</span>
          {r.failure ? <span className="text-xs text-warn" lang="en"
            dir="ltr">{r.failure.code}: {r.failure.reason}
            ({r.failure.attempts})</span> : null}</li>)}
      </ul></Card></> : null}
  </>;
}
