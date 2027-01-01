// The message thread of the client's Messages tab: bubbles for the
// chats, small cards for what the system sends (delivery with its
// download, reminders, notices). Phone first; logical utilities only.
import { Bot, Download, FileArchive, Globe, Bell, Paperclip }
  from "lucide-react";
import { Badge, Button } from "../app";
import { withBase } from "../../lib/base-path";
import { dateTime, DOT } from
  "../../lib/format";
import { intlTag } from "../../i18n/config";
import type { ThreadEntry } from "../../lib/thread";
import type { Locale } from "../../i18n/config";

export type ThreadLabels = { kind: Record<string, string>;
  /** The words of the link that opens a post waiting for the client. */
  open: string;
  from: Record<string, string>; fresh: string;
  download: Record<"website" | "files", string>;
  meta: (name: string, size: string) => string;
  job: (job: string) => string };

const KIND: Record<ThreadEntry["kind"], string> = { intake: "intake",
  adjust: "adjust", delivery: "delivery", reminder: "reminder",
  "site-live": "siteLive", "site-waiting": "siteWaiting", piece: "piece",
  notice: "notice" };

function Bubble({ e, lang, t }: { e: ThreadEntry; lang: Locale;
  t: ThreadLabels }) {
  const agent = e.from === "agent";
  return <li data-testid="thread-entry" data-kind={e.kind}
    className={"flex flex-col gap-1 " + (agent ? "me-8 items-start"
      : "ms-8 items-end")}>
    <span className="app-t-caption flex items-center gap-1.5">
      {agent ? <Bot size={14} aria-hidden /> : null}
      {t.from[e.from]}{DOT}{t.kind[KIND[e.kind]]}
      {e.job ? <> · <bdi>{e.job}</bdi></> : null}
      {e.unread ? <Badge tone="mark">{t.fresh}</Badge> : null}</span>
    <div className={"flex max-w-full flex-col gap-2 px-4 py-3 "
      + "app-t-body rounded-app-card "
      + (agent ? "rounded-ss-md bg-app-sunken"
        : "rounded-se-md bg-app-mark-wash")}>
      {e.text[lang] ? <p dir="auto" className="whitespace-pre-line">
        {e.text[lang]}</p> : null}
      {e.files?.map((name, i) => <p key={i} data-testid="sent-file"
        className="flex min-w-0 items-center gap-2">
        <Paperclip size={16} aria-hidden className="shrink-0" />
        <bdi className="min-w-0 break-all">{name}</bdi></p>)}
    </div>
    <time dateTime={e.at} className="app-t-caption">
      {dateTime(lang, e.at)}</time>
  </li>;
}

function Notice({ e, lang, t }: { e: ThreadEntry; lang: Locale;
  t: ThreadLabels }) {
  const d = e.download;
  const Icon = d ? FileArchive : e.kind.startsWith("site") ? Globe : Bell;
  return <li data-testid="thread-entry" data-kind={e.kind}
    className="rounded-app-card bg-app-surface p-4 shadow-app-ring">
    <div className="flex items-start gap-3">
      <span aria-hidden className={"grid size-9 shrink-0 place-items-center "
        + "rounded-full bg-app-sunken text-app-text-2"}>
        <Icon size={18} /></span>
      <div className="min-w-0 flex-1">
        <p className="app-t-label flex flex-wrap items-center gap-2">
          {t.kind[KIND[e.kind]]}
          {e.job ? <bdi className="app-t-caption">{t.job(e.job)}</bdi>
            : null}
          {e.unread ? <Badge tone="mark">{t.fresh}</Badge> : null}</p>
        <p dir="auto" className="app-t-body mt-1">{e.text[lang]}</p>
        {e.link && !d ? <Button asChild variant="secondary" block
          className="mt-3"><a href={withBase(e.link)} data-testid="open-piece">
          {t.open}</a></Button> : null}
        {d ? <div className="mt-3 grid gap-1.5">
          <Button asChild variant="secondary" block>
            <a href={withBase(d.url)} download data-testid="download">
              <Download size={18} aria-hidden className="app-dir" />
              {t.download[d.of]}</a></Button>
          <p className="app-t-caption" dir="auto">
            <bdi>{t.meta(d.name, sizeOf(lang, d.bytes))}</bdi>
          </p></div> : null}
        <time dateTime={e.at} className="app-t-caption mt-2 block">
          {dateTime(lang, e.at)}</time>
      </div>
    </div>
  </li>;
}

/** The file's size in the reader's units: KB under a megabyte. */
export function sizeOf(lang: Locale, bytes: number): string {
  const mb = bytes >= 1_048_576;
  return new Intl.NumberFormat(intlTag(lang), { style: "unit",
    unit: mb ? "megabyte" : "kilobyte", unitDisplay: "short",
    maximumFractionDigits: mb ? 1 : 0 })
    .format(mb ? bytes / 1_048_576 : Math.max(1, bytes / 1024));
}

/** The thread, oldest first, each entry in the reader's language. */
export function Thread({ entries, lang, t }: { entries: ThreadEntry[];
  lang: Locale; t: ThreadLabels }) {
  return <ol className="grid gap-3" data-testid="thread"
    aria-label={t.kind["thread"] ?? ""}>
    {entries.map((e) => e.kind === "intake" || e.kind === "adjust"
      ? <Bubble key={e.id} e={e} lang={lang} t={t} />
      : <Notice key={e.id} e={e} lang={lang} t={t} />)}
  </ol>;
}
