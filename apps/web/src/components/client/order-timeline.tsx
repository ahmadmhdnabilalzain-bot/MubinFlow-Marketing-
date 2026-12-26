// The order's progress on the client's home page (LEDGER 4yn): two
// groups, the step in progress with the steps to come, then what is
// done, newest first. No line joins the two. The
// words are client lines: one with no gated Arabic yet shows its
// English, marked as English (4me, 4wa).
import {
  marketingClientLine, type MarketingClientVars,
} from "@payroll/contract";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Card, EmptyState, Status, Stepper, type Step } from "../app";
import type { Locale } from "../../i18n/config";
import { count, dateTime, day } from "../../lib/format";
import type { Name, TimelineEntry } from "../../lib/order-timeline";
import {
  groupTimeline, stepsToCome, type TimelineRow,
} from "../../lib/order-timeline-view";
import type { Service } from "../../lib/order-flows";
import { isPayStep } from "../../lib/step-action";

import { appLine } from "../../lib/app-lines";
import { shownDir, shownLang }
  from "../../../../../org/client-arabic/lines";
/** The done rows shown before "Show all". */
export const SHOWN_DONE = 5;

function Words({ id, locale, vars, name }: { id: string;
  locale: Locale; vars?: MarketingClientVars; name?: Name }) {
  const line = marketingClientLine(id, vars);
  const english = locale === "en" || line.ar === line.en;
  const [head, tail] = line[english ? "en" : "ar"].split("{name}");
  return <span lang={english ? "en" : "ar"} dir={english ? "ltr" : "rtl"}
    className="inline-block first-letter:uppercase">{head}
    {name ? <bdi>{name[locale]}</bdi> : null}{tail}</span>;
}

const when = (l: Locale, at: string) =>
  at.length === 10 ? day(l, at) : dateTime(l, at);

function Open({ href, locale }: { href: string | null; locale: Locale }) {
  return href ? <Link href={href} className={"app-t-label inline-flex "
    + "-my-2 min-h-11 w-fit items-center gap-1"}>
    <Words id="timeline.open" locale={locale} />
    <ChevronRight size={16} aria-hidden className="app-dir" />
  </Link> : null;
}

/** One time, or the count of a group with its dates to open. */
function Times({ row, locale }: { row: TimelineRow; locale: Locale }) {
  if (row.times.length === 1) {
    return <time dateTime={row.at} className="figure block">
      {when(locale, row.at)}</time>;
  }
  const id = row.step === "brief-amended" ? "changes" : "times";
  return <details data-testid="timeline-group" className="-mb-2">
    <summary className="min-h-11 cursor-pointer py-2">
      <Words id={`timeline.group-${id}`} locale={locale}
        vars={{ n: count(locale, row.times.length),
          date: day(locale, row.at) }} /></summary>
    <ul className="m-0 grid list-none gap-1 p-0">{row.times.map((t, i) =>
      <li key={`${t}-${i}`}><time dateTime={t} className="figure">
        {when(locale, t)}</time></li>)}</ul>
  </details>;
}

function doneStep(row: TimelineRow, i: number, locale: Locale): Step {
  const id = row.name ? "concept-chosen" : row.step;
  return { id: `${row.step}-${i}`, state: "done",
    title: <span data-testid="timeline-entry" data-step={row.step}>
      <Words id={`timeline.${id}`} locale={locale}
        {...(row.name ? { name: row.name } : {})} /></span>,
    note: <><Times row={row} locale={locale} />
      <Open href={row.href} locale={locale} /></> };
}

/** An order that still owes answers before it can be paid. */
export type Owes = { count: number; href: string };

function Held({ id, locale }: { id: string; locale: Locale }) {
  return <span lang={shownLang(locale, `app-home.${id}`)}
    dir={shownDir(locale, `app-home.${id}`)}>
    {appLine("app-home", id, locale === "ar" ? "ar" : "en")}</span>;
}

/** The step in progress, marked "Now", and the steps after it. */
function comingSteps(todo: ReturnType<typeof stepsToCome>,
  locale: Locale, offer?: Offer, payWord?: string,
  owes?: Owes): Step[] {
  return todo.map((s, i) => ({ id: s.id,
    ...(i === 0 && offer?.href && offer.id === s.id ? { note: <Act
      step={s.id} href={offer.href} locale={locale} payWord={payWord} />
    } : {}),
    // a payment that waits for answers asks for them first (5dp)
    ...(i === 0 && owes && isPayStep(s.id) ? { note: <Link
      data-testid="step-action" href={owes.href}
      className="app-t-label inline-flex min-h-11 items-center gap-1">
      <Held id="answers-go" locale={locale} />
      <ChevronRight size={16} aria-hidden className="app-dir" />
    </Link> } : {}),
    state: i === 0 ? "current" as const : "upcoming" as const,
    title: <span data-testid="timeline-next" data-step={s.id}
      className="flex flex-wrap items-center gap-2">
      {i === 0 && owes && isPayStep(s.id)
        ? <Held id="answers-title" locale={locale} />
        : <Words id={s.line === "flow" ? `timeline.flow-${s.id}`
          : `order.${s.line}.${s.id}`} locale={locale} />}
      {i === 0 ? <Status tone="mark">
        <Words id="timeline.now" locale={locale} /></Status> : null}
    </span> }));
}

/** The client's current step and the page that takes it now. */
export type Offer = { id: string; href: string | null };

function Act({ step, href, locale, payWord }: { step: string; href: string;
  locale: Locale; payWord?: string | undefined }) {
  return <Link data-testid="step-action" href={href}
    className="app-t-label inline-flex min-h-11 items-center gap-1">
    {isPayStep(step) && payWord ? payWord
      : <Words id="timeline.open" locale={locale} />}
    <ChevronRight size={16} aria-hidden className="app-dir" />
  </Link>;
}

function Heading({ id, locale }: { id: string; locale: Locale }) {
  return <h3 className="app-t-h3 mb-3">
    <Words id={id} locale={locale} /></h3>;
}

export type OrderTimelineProps = { entries: TimelineEntry[];
  website: boolean; pay: boolean; service?: Service | undefined;
  withUs?: boolean | undefined; owed?: boolean | undefined;
  passed?: readonly string[] | undefined;
  /** The half of a combined order this is. */
  half?: "logo" | "website" | undefined;
  /** The client's step that can be taken now. */
  offer?: Offer | undefined;
  /** The words of the payment step's action. */
  payWord?: string | undefined;
  /** What the client owes before paying, if anything. */
  owes?: Owes | undefined };

export function OrderTimeline({ entries, half, locale, offer, payWord,
  owes, ...flow }:
  OrderTimelineProps & { locale: Locale }) {
  const say = (id: string) => marketingClientLine(`timeline.${id}`)[locale];
  const done = groupTimeline(entries).map((r, i) =>
    doneStep(r, i, locale));
  // an order that owes answers: the answers come first, then payment
  const coming = stepsToCome(entries, flow);
  const pay = coming.findIndex((s) => isPayStep(s.id));
  const todo = comingSteps(owes && pay > 0 ? coming.slice(pay) : coming,
    locale, offer, payWord, owes);
  const older = done.slice(SHOWN_DONE);
  const labels = { doneLabel: say("done"), currentLabel: say("now") };
  return <section data-testid="order-timeline" data-half={half}>
    <h2 className="app-t-h2 mb-3 mt-8">
      <Words id={`timeline.${half ? `half-${half}` : "title"}`}
        locale={locale} /></h2>
    {entries.length === 0
      ? <EmptyState title={say("empty")} />
      : <Card>
        {todo.length > 0 ? <div className="mb-6">
          <Heading id="timeline.next" locale={locale} />
          <Stepper {...labels} steps={todo} />
        </div> : null}
        {done.length > 0 ? <>
          <Heading id="timeline.done" locale={locale} />
          <Stepper {...labels} joined={older.length > 0}
            steps={done.slice(0, SHOWN_DONE)} />
        </> : null}
        {older.length > 0 ? <details>
          <summary data-testid="timeline-all" className={"app-t-label "
            + "min-h-11 cursor-pointer py-3"}>
            <Words id="timeline.show-all" locale={locale} /></summary>
          <Stepper {...labels} steps={older} />
        </details> : null}
      </Card>}
  </section>;
}
