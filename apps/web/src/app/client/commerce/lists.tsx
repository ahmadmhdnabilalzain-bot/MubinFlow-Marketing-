// The bookings and orders of one client, with their own acts on them.
import { when } from "@payroll/marketing-site-booking";
import { money } from "@payroll/marketing-site-shop";
import { CalendarDays, ShoppingBag } from "lucide-react";
import { clientLine } from "../../../../../../org/client-arabic/lines";
import { Button, Card } from "../../../components/app";
import { Empty } from "../../../components/states/empty";
import type { Locale } from "../../../i18n/config";
import type { ownerLists } from "../../../server/commerce-node";
import { actOnBooking, actOnOrder, confirmIt } from "./actions";
import type { Say } from "./words";

type Lists = Awaited<ReturnType<typeof ownerLists>>;
const ROW = "flex flex-wrap items-center justify-between gap-3 px-5 py-3 "
  + "[&+li]:shadow-[0_-1px_0_var(--app-line)]";

const Act = ({ action, label, fields }: { label: string;
  action: (f: FormData) => Promise<void>;
  fields: Record<string, string> }) =>
  <form action={action}>
    {Object.entries(fields).map(([k, v]) =>
      <input key={k} type="hidden" name={k} value={v} />)}
    <Button type="submit" variant="secondary">{label}</Button>
  </form>;

/** A refund moves money, so it asks for a tick first. */
const Refund = ({ id, total, say }:
  { id: string; total: string; say: Say }) =>
  <form action={actOnOrder} className="flex flex-wrap items-center gap-2">
    <input type="hidden" name="id" value={id} />
    <input type="hidden" name="act" value="refund" />
    <label className="app-t-small flex min-h-11 items-center gap-2">
      <input type="checkbox" name="sure" value="yes" required />
      {say("refundSure", { total })}</label>
    <Button type="submit" variant="secondary">{say("refund")}</Button>
  </form>;

const CARD = ["paid", "fulfilled", "refund-requested"];

export function Bookings({ list, say, locale }:
  { list: Lists["bookings"]; say: Say; locale: Locale }) {
  if (list.length === 0) {
    return <Empty Icon={CalendarDays} title={say("noBookings")}
      testId="no-bookings" />;
  }
  return <Card className="p-0"><ul className="m-0 list-none p-0">
    {list.map((b) => <li key={b.id} className={ROW} data-testid="booking">
      <span><bdi>{b.name}</bdi> · <bdi dir="ltr">{b.contact}</bdi>
        <br /><span className="app-t-small">{when(b, locale)} ·{" "}
          {say(b.status)}</span>
        {!b.confirmedAt && b.status !== "cancelled" && <span
          className="app-t-small block" data-testid="call">
          {say("callThem")}</span>}</span>
      {!b.confirmedAt && b.status !== "cancelled" && <Act action={confirmIt}
        label={say("confirm")} fields={{ id: b.id, kind: "booking" }} />}
      {b.status !== "cancelled" && <Act action={actOnBooking}
        label={clientLine("site-booking.cancel")[locale]}
        fields={{ id: b.id }} />}
    </li>)}
  </ul></Card>;
}

const stateOf = (o: Lists["orders"][number]): string =>
  o.payment && o.state === "awaiting-payment" ? "onDelivery"
    : o.state === "paid" ? "paidState" : o.state;

type Named = { id: string; name: { en: string; ar: string } };

export function Orders({ list, say, locale, products }: {
  list: Lists["orders"]; say: Say; locale: Locale; products: Named[] }) {
  const named = (id: string) =>
    products.find((p) => p.id === id)?.name[locale] ?? id;
  if (list.length === 0) {
    return <Empty Icon={ShoppingBag} title={say("noOrders")}
      testId="no-shop-orders" />;
  }
  return <Card className="p-0"><ul className="m-0 list-none p-0">
    {list.map((o) => {
      const cash = o.payment && o.state === "awaiting-payment";
      return <li key={o.id} className={ROW} data-testid="shop-order">
        <span><bdi>{o.buyer.name}</bdi> ·{" "}
          <bdi dir="ltr">{o.buyer.phone}</bdi><br />
          <span className="app-t-small">
            <bdi>{o.lines.map((l) => `${l.qty} × ${named(l.productId)}`)
              .join(", ")}</bdi> · {money(o.totalFils, locale)} ·{" "}
            {say(stateOf(o))}<br />
            <bdi>{o.buyer.address}</bdi>,{" "}
            {clientLine(`site-shop.${o.buyer.emirate}`)[locale]}</span></span>
        {cash && !o.confirmedAt && <span className="app-t-small w-full"
          data-testid="call">{say("callThem")}</span>}
        <span className="flex flex-wrap gap-2">
          {cash && !o.confirmedAt && <Act action={confirmIt}
            label={say("confirm")} fields={{ id: o.id, kind: "order" }} />}
          {(cash || o.state === "paid") && <Act action={actOnOrder}
            label={say("markDelivered")}
            fields={{ id: o.id, act: "delivered" }} />}
          {cash && <Act action={actOnOrder} label={say("cancelOrder")}
            fields={{ id: o.id, act: "cancel" }} />}
          {!o.payment && o.payRef && CARD.includes(o.state) && <Refund
            id={o.id} total={money(o.totalFils, locale)} say={say} />}
        </span>
      </li>;
    })}
  </ul></Card>;
}
