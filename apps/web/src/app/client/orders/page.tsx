import { getLocale, getTranslations } from "next-intl/server";
import { withBase } from "../../../lib/base-path";
import Link from "next/link";
import { FileText, ReceiptText } from "lucide-react";
import { Refusal } from "../../../components/refusal";
import { PricedLines } from "../../../components/client/priced";
import { Badge } from "../../../components/ui/badge";
import { Empty } from "../../../components/states/empty";
import { Card } from "../../../components/ui/card";
import { orders as ordersRoute, type Orders as ApiOrders }
  from "@payroll/marketing-client-api";
import { readApi } from "../../../server/api-call";
import { moneyOf } from "../../../server/data/mine-money";
import { requireClientPerson } from "../../../server/seat";
import { isLocale } from "../../../i18n/config";
import { aed, day } from "../../../lib/format";
import { paymentsOn } from "../../../server/flags";
import { pageTitle } from "../../../lib/page-title";

export const generateMetadata = pageTitle("clientOrders");

/** The client's own orders and invoices: the seat's client, never one
 * named in the address. */
export default async function Orders() {
  const seat = await requireClientPerson();
  const t = await getTranslations("me.orders");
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
    return priced ? [{ ...priced, stage: l.stage }] : [];
  });
  const name = (x: string) => n.has(x as never) ? n(x as never) : x;
  return <div className="rise">
    <h1 className="text-3xl font-semibold tracking-tight">
      {t(pay ? "title" : "titleFree")}</h1>
    <p className="mt-1 text-ink-2">{t(pay ? "lead" : "leadFree")}</p>
    <h2 className="mb-2 mt-5 text-lg font-semibold">{t("orders")}</h2>
    {orders.length === 0 ? <Empty Icon={ReceiptText} testId="no-orders"
      title={t("none")} lead={t("noneLead")}>
      <Link href="/client/plan" className={
        "inline-flex min-h-11 items-center rounded-xl bg-accent px-4 "
        + "text-sm font-medium text-accent-ink"
      }>{t("seePlan")}</Link></Empty> : <div className="grid gap-3">
      {orders.map((o) => <Card key={o.id} data-testid="order">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-lg font-semibold">{name(o.tier)}</span>
          <span className="text-sm text-ink-2" dir="ltr">
            {day(locale, o.period.start)} → {day(locale, o.period.end)}</span>
          {pay ? <Badge tone={o.state === "paid" ? "accent" : "warn"}>
            {s(o.state as never)}</Badge> : null}</div>
        {pay ? <details className="mt-2"><summary className={
          "min-h-11 cursor-pointer py-2 text-sm font-medium"}>
          {t("open")}</summary><PricedLines s={o} /></details> : null}
        {pay && o.state !== "paid" ? <Link href={`/checkout/${seat.client}`}
          className="mt-2 flex min-h-11 items-center font-medium text-accent">
          {t("pay")}</Link> : null}
        {pay && o.cardInvoiceUrl ? <a href={o.cardInvoiceUrl}
          rel="noopener noreferrer" target="_blank" data-testid="card-invoice"
          className="mt-2 flex min-h-11 items-center font-medium text-accent">
          {t("cardInvoice")}</a> : null}
      </Card>)}</div>}
    {pay ? <h2 className="mb-2 mt-6 text-lg font-semibold">
      {t("invoices")}</h2> : null}
    {!pay ? null : invoices.length === 0 ? <Empty Icon={FileText}
      testId="no-invoices"
      title={t("noInvoice")} lead={t("noInvoiceLead")} />
      : <Card className="p-0"><ul>{invoices.map((i) => <li key={i.number}
        data-testid="invoice" className={"flex flex-wrap items-center "
          + "justify-between gap-2 border-b border-line p-3 last:border-0"}>
        <span dir="ltr" className="text-sm">{i.number} ·{" "}
          {day(locale, i.issuedOn)}</span>
        <span className="flex items-center gap-3 text-sm">
          <span dir="ltr" className="figure font-medium">
            {aed(locale, i.grossFils / 100)}</span>
          <a className="flex min-h-11 items-center gap-1 text-accent"
            href={withBase(`/invoices/${seat.client}/${i.number}`)}>
            <FileText size={16} aria-hidden />{t("pdf")}</a></span>
      </li>)}</ul></Card>}
  </div>;
}
