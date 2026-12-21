// The order's dated steps on the client's home page (LEDGER 4yn),
// newest first. The words are client lines (`timeline.*`): a line with
// no gated Arabic yet shows its English, marked as English (4me, 4wa).
import { marketingClientLine } from "@payroll/contract";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Card, EmptyState } from "../app";
import type { Locale } from "../../i18n/config";
import { dateTime, day } from "../../lib/format";
import type { TimelineEntry } from "../../lib/order-timeline";

function Words({ id, locale }: { id: string; locale: Locale }) {
  const line = marketingClientLine(`timeline.${id}`);
  const english = locale === "en" || line.ar === line.en;
  return <span lang={english ? "en" : "ar"}
    dir={english ? "ltr" : "rtl"}>{line[locale]}</span>;
}

function Row({ e, i, locale }: { e: TimelineEntry; i: number;
  locale: Locale }) {
  return <li data-testid="timeline-entry" data-step={e.step}
    className={"flex flex-col gap-1 py-3 sm:flex-row sm:items-center "
      + "sm:justify-between sm:gap-4 "
      + (i > 0 ? "shadow-[0_-1px_0_var(--app-line)]" : "")}>
    <div className="min-w-0">
      <p className="app-t-body"><Words id={e.step} locale={locale} /></p>
      <time className="app-t-small figure" dateTime={e.at}>
        {e.at.length === 10 ? day(locale, e.at)
          : dateTime(locale, e.at)}</time>
    </div>
    {e.href ? <Link href={e.href} className={"app-t-label inline-flex "
      + "min-h-11 w-fit shrink-0 items-center gap-1"}>
      <Words id="open" locale={locale} />
      <ChevronRight size={16} aria-hidden className="app-dir" />
    </Link> : null}
  </li>;
}

export function OrderTimeline({ entries, locale }: {
  entries: TimelineEntry[]; locale: Locale }) {
  return <section data-testid="order-timeline">
    <h2 className="app-t-h2 mb-3 mt-8">
      <Words id="title" locale={locale} /></h2>
    {entries.length === 0 ? <EmptyState
      title={marketingClientLine("timeline.empty")[locale]} />
      : <Card><ol className="m-0 list-none p-0">
        {entries.map((e, i) => <Row key={`${e.step}-${e.at}-${i}`} i={i}
          e={e} locale={locale} />)}</ol></Card>}
  </section>;
}
