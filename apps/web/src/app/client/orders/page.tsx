import { getLocale, getTranslations } from "next-intl/server";
import { withBase } from "../../../lib/base-path";
import Link from "next/link";
import { FileText, ReceiptText } from "lucide-react";
import { Refusal } from "../../../components/refusal";
import { PricedLines } from "../../../components/client/priced";
import { Badge } from "../../../components/ui/badge";
import { Empty } from "../../../components/states/empty";
import { Card } from "../../../components/ui/card";
import { ScreenHero } from "../../../components/ui/hero";
import { moneyOf } from "../../../server/data/mine-money";
import { requireClientPerson } from "../../../server/seat";
import { isLocale } from "../../../i18n/config";
import { aed, day } from "../../../lib/format";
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
  const r = await moneyOf(seat, seat.client);
  if (!r.ok) return <Refusal code={r.code} message={r.message} />;
  const { orders, invoices } = r.value;
  const name = (x: string) => n.has(x as never) ? n(x as never) : x;
  return <div className="stagger">
    <ScreenHero art="ledger" title={t("title")} lead={t("lead")} />
    <h2 className="display mb-3 text-2xl">{t("orders")}</h2>
    {orders.length === 0 ? <Empty Icon={ReceiptText} testId="no-orders"
      title={t("none")} lead={t("noneLead")}>
      <Link href="/client/plan" className={
        "press inline-flex min-h-11 items-center rounded-2xl bg-accent "
        + "px-5 text-sm font-semibold text-accent-ink"
      }>{t("seePlan")}</Link></Empty> : <div className="grid gap-3">
      {orders.map((o) => <Card key={o.id} data-testid="order">
        <div className="flex flex-wrap items-center gap-2">
          <span className="display text-2xl">{name(o.tier)}</span>
          <span className="text-sm text-ink-2" dir="ltr">
            {day(locale, o.period.start)} → {day(locale, o.period.end)}</span>
          <Badge tone={o.state === "paid" ? "accent" : "warn"}>
            {s(o.state as never)}</Badge></div>
        <details className="mt-2"><summary className={
          "min-h-11 cursor-pointer py-2 text-sm font-medium"}>
          {t("open")}</summary><PricedLines s={o} /></details>
        {o.state !== "paid" ? <Link href={`/checkout/${seat.client}`}
          className="mt-2 flex min-h-11 items-center font-medium text-accent">
          {t("pay")}</Link> : null}
        {o.cardInvoiceUrl ? <a href={o.cardInvoiceUrl}
          rel="noopener noreferrer" target="_blank" data-testid="card-invoice"
          className="mt-2 flex min-h-11 items-center font-medium text-accent">
          {t("cardInvoice")}</a> : null}
      </Card>)}</div>}
    <h2 className="display mb-3 mt-12 text-2xl">{t("invoices")}</h2>
    {invoices.length === 0 ? <Empty Icon={FileText} testId="no-invoices"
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
