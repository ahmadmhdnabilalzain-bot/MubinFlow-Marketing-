import { getTranslations } from "next-intl/server";
import { Button } from "../../../components/ui/button";
import { Card } from "../../../components/ui/card";
import { OrderMargins } from "../../../components/operator/order-margins";
import { Refusal } from "../../../components/refusal";
import { orderMarginsView } from "../../../server/data/order-margin";
import { requireOperator } from "../../../server/seat";
import { signupWorld } from "../../../server/signup";
import { markPaid } from "./actions";
import { pageTitle } from "../../../lib/page-title";

export const generateMetadata = pageTitle("operatorOrders");

export default async function Orders() {
  const seat = await requireOperator();
  const w = await signupWorld();
  const t = await getTranslations("signup.operator");
  const ids = await w.book.clientIds();
  const orders = (await Promise.all(ids.map((c) => w.book.orders(c))))
    .flat();
  const fee = await w.studyFee();
  const margins = await orderMarginsView(seat, w.book, w.fromFils);
  return <div className="rise">
    <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
    <p className="mt-1 text-ink-2">{t("lead")}</p>
    <p className="mt-1 text-sm text-ink-3" data-testid="study-fee">
      {fee === null ? t("studyFeeNone")
        : t("studyFee", { fee: w.showAed(fee) })}</p>
    <div className="mt-5 flex flex-col gap-3">
      {orders.length === 0 ? <p>{t("none")}</p> : null}
      {orders.map((o) => <Card key={o.id} data-testid="order">
        <p className="font-medium" dir="ltr">{o.client} ·{" "}
          {o.period.start} → {o.period.end} · {o.tier}</p>
        <p className="text-sm text-ink-2">{t(`state.${o.state}`)} ·{" "}
          <span dir="ltr">{w.showAed(o.grossFils)}</span>
          {o.markedBy ? ` · ${t("by")}` : ""}</p>
        <ul className="mt-2 text-sm">{o.lines.map((l, i) => <li key={i}>
          {l.description} ×{l.quantity}
          {l.taxNote ? <span className="block text-xs text-ink-3"
            data-testid="tax-note">{t("taxNote")}</span> : null}</li>)}
        </ul>
        {o.state !== "paid" ? <form action={markPaid} className="mt-3">
          <input type="hidden" name="client" value={o.client} />
          <input type="hidden" name="order" value={o.id} />
          <Button size="sm" variant="outline">{t("markPaid")}</Button>
        </form> : null}</Card>)}
    </div>
    {margins.ok ? <OrderMargins view={margins.value} />
      : <Refusal code={margins.code} message={margins.message} internal />}
  </div>;
}
