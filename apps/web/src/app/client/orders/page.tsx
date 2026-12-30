import { getLocale, getTranslations } from "next-intl/server";
import { withBase } from "../../../lib/base-path";
import Link from "next/link";
import { ArrowRight, FileText, ReceiptText } from "lucide-react";
import { Refusal } from "../../../components/refusal";
import { PricedLines } from "../../../components/client/priced";
import { Badge, Button, Card, Status, type Tone }
  from "../../../components/app";
import { Empty } from "../../../components/states/empty";
import { orderNow, orders as ordersRoute, type Orders as ApiOrders }
  from "@payroll/marketing-client-api";
import { readApi } from "../../../server/api-call";
import { moneyOf } from "../../../server/data/mine-money";
import { requireClientPerson } from "../../../server/seat";
import { isLocale } from "../../../i18n/config";
import { aed, day, range } from "../../../lib/format";
import { AppHome, ServiceNames }
  from "../../../components/client/app-home-line";
import { orderServices, truthOf } from "../../../server/data/order-truth";
import { Received } from "../../../components/signup/received";
import { DownloadButton }
  from "../../../components/client/download-button";
import { orderDownload } from "../../../server/order-download";
import { StepWords } from "../../../components/client/step-words";
import { paymentsOn } from "../../../server/flags";
import { appLine } from "../../../lib/app-lines";
import { pageTitle } from "../../../lib/page-title";
import { wordsFor } from "../commerce/words";
import { shownLang } from "../../../../../../org/client-arabic/lines";

export const generateMetadata = pageTitle("clientOrders");

const PAY: Record<string, Tone> = { paid: "ok", "payment-failed": "bad",
  "awaiting-payment": "warn" };
const STAGE: Record<string, Tone> = { received: "info",
  "in-progress": "mark", delivered: "ok", closed: "neutral" };
/** What an order owes, as the plan page's order states name it. */
const OWED = { "payment-due": "awaiting-payment",
  "payment-failed": "payment-failed" } as const;

/** The client's own orders and invoices: the seat's client, never one
 * named in the address. */
export default async function Orders() {
  const seat = await requireClientPerson();
  const t = await getTranslations("me.orders");
  const a = await getTranslations("app.orders");
  const s = await getTranslations("me.plan.orderState");
  const n = await getTranslations("me.tier.name");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const listed = await readApi<ApiOrders>(ordersRoute, seat);
  if (!listed.ok) {
    return <Refusal code={listed.code} message={listed.message} />;
  }
  // the list and the stage come through the API; the priced lines
  // and invoices are the payment side, which the API does not carry
  const r = await moneyOf(seat, seat.client);
  if (!r.ok) return <Refusal code={r.code} message={r.message} />;
  const { invoices } = r.value;
  const pay = paymentsOn();
  const orders = listed.value.orders.flatMap((l) => {
    const priced = r.value.orders.find((o) => o.id === l.id);
    return priced ? [{ ...priced, stage: l.stage, job: l.job }] : [];
  });
  const truth = await truthOf(seat, seat.client, orders);
  const lang = locale === "ar" ? "ar" : "en";
  const name = (x: string) => n.has(x as never) ? n(x as never) : x;
  const titles = new Map(await Promise.all(orders.map(async (o) =>
    [o.id, await orderServices(seat.client, o.id)] as const)));
  // files that cannot be read offer no button; the orders still show
  const files = new Map(await Promise.all(orders.map(async (o) =>
    [o.id, await orderDownload(seat, seat.client, o.id, o.job)
      .catch(() => null)] as const)));
  return <div className="app-rise">
    <h1 className="app-t-h1">{t(pay ? "title" : "titleFree")}</h1>
    <p className="app-t-lead mt-2 max-w-prose">
      {t(pay ? "lead" : "leadFree")}</p>
    <p className="mt-3" data-testid="commerce-link">
      <Link className="underline" href="/client/commerce">
        <span lang={shownLang(locale, "commerce-owner.pageTitle")}>
          {wordsFor(locale)("pageTitle")}</span></Link></p>
    <h2 className="app-t-h2 mb-3 mt-8">{t("orders")}</h2>
    {orders.length === 0 ? <Empty Icon={ReceiptText} testId="no-orders"
      title={t("none")} lead={t("noneLead")}>
      <Button asChild><Link href="/client/plan">{t("seePlan")}
        <ArrowRight size={16} aria-hidden className="app-dir" /></Link>
      </Button></Empty> : <ul aria-label={a("listLabel")}
      className="m-0 grid list-none gap-3 p-0 md:grid-cols-2">
      {orders.map((o) => ({ o, t: truth.get(o.id) })).map(({ o, t: k }) => ({
        o, k, now: orderNow({ payment: o.state, job: o.job,
          kinds: [k?.ended ?? o.stage], paymentsOn: pay,
          payable: k?.payable ?? false,
          answersDue: !!k?.answers }) })).map(
        ({ o, k, now }) => <li key={o.id} className="flex">
        <Card data-testid="order"
          className="flex w-full flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="app-t-h3">{titles.get(o.id)?.length
                ? <ServiceNames of={titles.get(o.id)!} lang={lang} />
                : name(o.tier)}</h3>
              {o.state === "paid" ? <p className="app-t-small mt-0.5">
                <span className="sr-only">{a("period")}: </span>
                <bdi dir="ltr">
                  {range(locale, o.period.start, o.period.end)}</bdi></p>
                : null}
            </div>
            <Status tone={now.next === "pay" ? PAY[o.state] ?? "warn"
              : STAGE[now.stage] ?? "neutral"}
              live={now.code === "in-progress"}>
              {now.code === "answers-due"
                ? <AppHome id="answers-title" lang={lang} />
                : now.code in OWED ? s(OWED[now.code as keyof typeof OWED])
                  : a(`stage.${now.stage}` as never)}</Status>
          </div>
          {(k?.ended ?? o.stage) === "closed" ? <p className="app-t-small m-0"
            data-testid="order-closed-new">{a("closedNew")}</p> : null}
          {pay && o.state === "paid" ? <p className="m-0">
            <Badge tone="ok">{s("paid")}</Badge></p> : null}
          {pay ? <details className="group">
            <summary className={"app-focus flex min-h-11 cursor-pointer "
              + "items-center app-t-label"}>{t("open")}</summary>
            <PricedLines s={o} /></details> : null}
          {k?.held ? <Received why={k.held} href={k.heldHref} />
            : null}
          {now.code === "answers-due" && k?.answers ? <>
            <p className="app-t-small m-0"><AppHome id="answers-lead"
              lang={lang} vars={{ n: k.answers.count }} /></p>
            <Button asChild data-testid="answers-due">
              <Link href={k.answers.href}>
                <AppHome id="answers-go" lang={lang} /></Link></Button>
          </> : null}
          {k?.step?.href && now.next !== "pay"
            && now.code !== "answers-due" ? <Button asChild
            data-testid="order-step"><Link href={k.step.href}>
              <StepWords id={k.step.id} line={k.step.line}
                lang={lang} /></Link>
          </Button> : null}
          {now.next === "pay" ? <Button asChild>
            <Link href={`/checkout/${seat.client}?order=${o.id}`}>
              {t("pay")}</Link>
          </Button> : null}
          {pay && o.cardInvoiceUrl ? <a href={o.cardInvoiceUrl}
            rel="noopener noreferrer" target="_blank"
            data-testid="card-invoice" className={"app-focus app-t-label "
              + "flex min-h-11 items-center underline "
              + "underline-offset-4"}>{t("cardInvoice")}</a> : null}
          {o.service === "organic-social" ? <Button asChild
            variant="secondary" data-testid="study-link"
            className="w-full sm:w-auto sm:self-start">
            <Link href={`/client/study?order=${encodeURIComponent(o.id)}`}>
              {locale === "ar" ? appLine("app-orders", "study", "ar")
                : "Your page study"}
            </Link></Button> : null}
          {files.get(o.id)
            ? <DownloadButton href={files.get(o.id)!} /> : null}
          {o.job ? <Button asChild variant="secondary"
            className="mt-auto w-full sm:w-auto sm:self-start">
            <Link href={`/client/job/${o.job}`}>{a("openJob")}
              <ArrowRight size={16} aria-hidden className="app-dir" />
            </Link></Button> : null}
        </Card></li>)}</ul>}
    {pay ? <h2 className="app-t-h2 mb-3 mt-10">{t("invoices")}</h2> : null}
    {!pay ? null : invoices.length === 0 ? <Empty Icon={FileText}
      testId="no-invoices"
      title={t("noInvoice")} lead={t("noInvoiceLead")} />
      : <Card className="p-0"><ul aria-label={a("invoiceLabel")}
        className="m-0 list-none p-0">{invoices.map((i, k) => <li
          key={i.number} data-testid="invoice" className={
            "flex flex-wrap items-center justify-between gap-x-4 gap-y-1 "
            + "px-5 py-3 " + (k > 0 ? "shadow-[0_-1px_0_var(--app-line)]"
              : "")}>
          <span className="app-t-small whitespace-nowrap" dir="ltr">
            {i.number} ·{" "}{day(locale, i.issuedOn)}</span>
          <span className="flex items-center gap-4">
            <span dir="ltr" className="figure app-t-label">
              {aed(locale, i.grossFils / 100)}</span>
            <a className={"app-focus app-t-label flex min-h-11 items-center "
              + "gap-1.5 underline underline-offset-4"}
            href={withBase(`/invoices/${seat.client}/${i.number}`)}>
              <FileText size={16} aria-hidden />{t("pdf")}</a></span>
        </li>)}</ul></Card>}
  </div>;
}
