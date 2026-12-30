// The days not read, the week's learning, and the alarms.
import { getLocale, getTranslations } from "next-intl/server";
import type {
  AlarmCard, FiguresView, UnreadDay,
} from "../../client/figures";
import { isLocale } from "../../i18n/config";
import { dateTime, day as dayOf } from "../../lib/format";
import { Badge } from "../ui/badge";
import { Inbox } from "lucide-react";
import { Empty } from "../states/empty";
import { Card } from "../ui/card";

export async function UnreadView({ days, operator }:
  { days: UnreadDay[]; operator?: boolean | undefined }) {
  const t = await getTranslations("me.figures");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  if (days.length === 0) {
    return <Empty compact Icon={Inbox} title={t("unread.none")} />;
  }
  return <Card><p className="text-sm text-ink-2">
    {t("unread.lead", { n: days.length })}</p>
    <ul className="mt-2 grid gap-1 text-sm" data-testid="unread">
      {days.slice(0, 20).map((d) => <li key={`${d.platform}${d.day}`}
        className="flex flex-wrap items-center gap-2">
        <span>{dayOf(locale, d.day)}</span>
        <Badge tone={d.why === "failed" ? "warn" : "neutral"}>
          {t(d.why === "failed" ? "unread.failed" : "unread.notRead")}</Badge>
        <span className="text-xs text-ink-2">
          {t(`platform.${d.platform}`)}</span>
        {operator && d.reason ? <span lang="en" dir="ltr"
          className="text-xs text-ink-2">{d.reason}</span> : null}
      </li>)}
    </ul></Card>;
}

export async function NoteView({ note }: { note: FiguresView["note"] }) {
  const t = await getTranslations("me.figures");
  if (!note) return <Empty compact Icon={Inbox} title={t("learning.none")} />;
  return <Card data-testid="note">
    <p className="text-xs text-ink-2">{t("learning.week",
      { week: note.week })}</p>
    <ul className="mt-2 grid gap-3">
      {note.findings.map((f) => <li key={`${f.about}${f.label}`}>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={f.direction === "better" ? "accent" : "warn"}>
            {t(`learning.${f.direction}`)}</Badge>
          <Badge>{t(`learning.${f.strength}`)}</Badge>
          <span className="text-xs text-ink-2">{t("learning.rests",
            { n: f.posts })}</span></div>
        <p className="mt-1 text-sm">{f.says}</p></li>)}
    </ul></Card>;
}

export async function AlarmsView({ alarms, operator }:
  { alarms: AlarmCard[]; operator?: boolean | undefined }) {
  const t = await getTranslations("me.figures");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  if (alarms.length === 0) {
    return <Empty compact Icon={Inbox} title={t("alarms.none")} />;
  }
  return <ul className="grid gap-3">{alarms.map((a) =>
    <li key={`${a.kind}/${a.subject}`}><Card data-testid="alarm"
      data-open={a.open}>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={a.open ? "warn" : "accent"}>
          {t(`alarms.kind.${a.kind}`)}</Badge>
        <span className="text-xs text-ink-2">
          {dateTime(locale, a.raisedAt)}</span>
        {operator && a.escalated ? <Badge tone="bad">
          {t("alarms.escalated")}</Badge> : null}</div>
      <p className="mt-2 text-sm">{a.words}</p>
      <p className="mt-2 text-sm text-ink-2"><strong>
        {t("alarms.doing")}: </strong>{a.answer
        ? `${t(`alarms.${a.answer.kind}`)}: ${a.answer.words}`
        : t("alarms.waiting", { by: dateTime(locale, a.answerBy) })}</p>
      {operator ? a.noted?.map((n) => <p key={n.at + n.words} dir="auto"
        className="mt-1 break-words text-xs">{t("alarms.noted")}: {n.words}
        {" "}({t(`alarms.by.${n.by}`)}, {dateTime(locale, n.at)})</p>)
        : null}
      {operator && a.needs ? <p className="mt-1 text-xs text-ink-2">
        {t("alarms.stillNeeds",
          { what: t(`alarms.need.${a.needs}`) })}</p> : null}
      {operator && a.figures ? <p lang="en" dir="ltr"
        className="mt-1 text-xs text-ink-2">{a.figures}</p> : null}
      {operator ? a.theirWords?.map((w, i) => <p key={i} dir="auto"
        className="mt-1 whitespace-pre-wrap break-words text-xs">{w}</p>)
        : null}
    </Card></li>)}</ul>;
}
