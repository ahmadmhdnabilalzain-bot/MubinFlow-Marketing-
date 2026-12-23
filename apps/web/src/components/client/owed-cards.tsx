// On "What waits for me": the payment and the website documents, so
// the page lists everything the home counts.
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { orders as ordersRoute, type Orders }
  from "@payroll/marketing-client-api";
import { Card } from "../ui/card";
import { owedOrders, type OwedOrder } from "../../lib/home-waits";
import { readApi } from "../../server/api-call";
import { siteDocsOf } from "../../server/client-docs";
import { truthOf } from "../../server/data/order-truth";
import { paymentsOn } from "../../server/flags";
import type { Seat } from "../../server/seat";
import { docLine } from "./doc-words";

export type More = { owed: OwedOrder[]; docs: boolean };

export async function moreWaiting(seat: Seat): Promise<More> {
  const r = await readApi<Orders>(ordersRoute, seat);
  const site = await siteDocsOf(seat, seat.client!);
  const rows = r.ok ? r.value.orders : [];
  const truth = await truthOf(seat, seat.client!, rows);
  return { docs: site?.canApprove === true,
    owed: owedOrders(rows, paymentsOn(),
      (id) => truth.get(id)?.payable ?? false) };
}

const go = "mt-3 inline-flex min-h-11 items-center font-medium "
  + "text-accent";

export async function OwedCards({ more, client }:
  { more: More; client: string }) {
  if (!more.docs && more.owed.length === 0) return null;
  const s = await getTranslations("me.plan.orderState");
  const p = await getTranslations("payFirst");
  const o = await getTranslations("me.orders");
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
  return <div className="mb-4 grid gap-4">
    {more.owed.map((x) => <Card key={x.id}>
      <h2 className="text-lg font-semibold">
        {s(x.failed ? "payment-failed" : "awaiting-payment")}</h2>
      <p className="mt-1 text-sm">{p("waits")}</p>
      <Link className={go} href={`/checkout/${client}?order=${x.id}`}>
        {o("pay")}</Link></Card>)}
    {more.docs ? <Card key="docs">
      <h2 className="text-lg font-semibold">
        {docLine("banner", lang).text}</h2>
      <Link className={go} href="/client/documents">
        {docLine("banner-action", lang).text}</Link></Card> : null}
  </div>;
}
