// On "What waits for me": the payment, the client's own steps and the
// website documents, so the page lists everything the home counts.
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { orders as ordersRoute, type Orders }
  from "@payroll/marketing-client-api";
import { Card } from "../ui/card";
import { dueSteps, owedOrders, type DueStep, type OwedOrder }
  from "../../lib/home-waits";
import { readApi } from "../../server/api-call";
import { siteDocsOf } from "../../server/client-docs";
import { asksOf } from "../../server/data/mine-ask";
import { truthOf, type Answers, type OrderTruth }
  from "../../server/data/order-truth";
import { paymentsOn } from "../../server/flags";
import type { Seat } from "../../server/seat";
import { docLine } from "./doc-words";
import { StepWords } from "./step-words";
import { appLine } from "../../lib/app-lines";
import { shownDir, shownLang }
  from "../../../../../org/client-arabic/lines";

export type More = { owed: OwedOrder[]; steps: DueStep[]; docs: boolean;
  /** Orders that wait for answers before they can be paid. */
  answers: (Answers & { id: string })[];
  /** The orders could not be read: nothing can be said of them. */
  unread: boolean; rows: Orders["orders"];
  truth: Map<string, OrderTruth> };

/** Whether the queue already asks for the brief's approval. */
async function briefAsked(seat: Seat) {
  const r = await asksOf(seat, seat.client!);
  return r.ok && r.value.some((a) => a.type === "document"
    && a.artifact === "client-brief");
}

/** What every order of the client waits for, not only the newest. */
export async function moreWaiting(seat: Seat): Promise<More> {
  const r = await readApi<Orders>(ordersRoute, seat);
  const site = await siteDocsOf(seat, seat.client!);
  const rows = r.ok ? r.value.orders : [];
  const truth = await truthOf(seat, seat.client!, rows);
  const stepOf = (id: string) => truth.get(id)?.step;
  const asked = dueSteps(rows, stepOf).some((s) =>
    s.href === "/client/brief") && await briefAsked(seat);
  return { docs: site?.canApprove === true, unread: !r.ok, rows, truth,
    steps: dueSteps(rows, stepOf, asked),
    answers: rows.flatMap((o) => {
      const a = truth.get(o.id)?.answers;
      return a ? [{ id: o.id, ...a }] : [];
    }),
    owed: owedOrders(rows, paymentsOn(),
      (id) => truth.get(id)?.payable ?? false) };
}

/** The held words of an order that waits for answers. */
function AnswersDue({ count, href, lang, linkClass }:
  Answers & { lang: "en" | "ar"; linkClass: string }) {
  const line = (id: string, vars = {}) => <span
    lang={shownLang(lang, `app-home.${id}`)}
    dir={shownDir(lang, `app-home.${id}`)}>
    {appLine("app-home", id, lang, vars)}</span>;
  return <>
    <h2 className="text-lg font-semibold">{line("answers-title")}</h2>
    <p className="mt-1 text-sm">{line("answers-lead", { n: count })}</p>
    <Link className={linkClass} href={href}>{line("answers-go")}</Link>
  </>;
}

const go = "mt-3 inline-flex min-h-11 items-center font-medium "
  + "text-accent";

export async function OwedCards({ more, client }:
  { more: More; client: string }) {
  if (!more.docs
    && more.owed.length + more.answers.length + more.steps.length === 0) {
    return null;
  }
  const s = await getTranslations("me.plan.orderState");
  const o = await getTranslations("me.orders");
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
  return <div className="mb-4 grid gap-4">
    {more.owed.map((x) => <Card key={x.id}>
      <h2 className="text-lg font-semibold">
        {s(x.failed ? "payment-failed" : "awaiting-payment")}</h2>
      <p className="mt-1 text-sm"
        lang={shownLang(lang, "app-home.work-starts")}
        dir={shownDir(lang, "app-home.work-starts")}>
        {appLine("app-home", "work-starts", lang)}</p>
      <Link className={go} href={`/checkout/${client}?order=${x.id}`}>
        {o("pay")}</Link></Card>)}
    {more.answers.map((x) => <Card key={x.id} data-testid="answers-due">
      <AnswersDue count={x.count} href={x.href} lang={lang}
        linkClass={go} /></Card>)}
    {more.steps.map((x) => <Card key={x.href} data-testid="due-step">
      <h2 className="text-lg font-semibold">
        <StepWords id={x.id} line={x.line} lang={lang} /></h2>
      <Link className={go} href={x.href}>
        <span lang={shownLang(lang, "timeline.open")}
          dir={shownDir(lang, "timeline.open")}>
          {appLine("timeline", "open", lang)}</span></Link>
    </Card>)}
    {more.docs ? <Card key="docs">
      <h2 className="text-lg font-semibold">
        {docLine("banner", lang).text}</h2>
      <Link className={go} href="/client/documents">
        {docLine("banner-action", lang).text}</Link></Card> : null}
  </div>;
}
