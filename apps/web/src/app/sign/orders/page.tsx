import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Card, EmptyState, Status } from "../../../components/app";
import { Shell } from "../../../components/shell";
import { requireOwner } from "../../../server/owner/access";
import { ownerOrders } from "../../../server/sign/orders";

export const dynamic = "force-dynamic";

/** The owner's file orders, the ones waiting for a word first. */
export default async function SignOrders() {
  const seat = await requireOwner();
  const t = await getTranslations("orderConfirm");
  const r = await ownerOrders(seat);
  const list = r.ok ? r.value : [];
  return <Shell kit seat={seat} home="/sign/orders"><div className={"app-scope "
    + "rise mx-auto max-w-3xl px-4 pb-24 pt-6 md:px-8"}>
    <h1 className="app-t-h1">{t("listTitle")}</h1>
    {list.length === 0 ? <EmptyState className="mt-6" title={t("noOrders")}
      body="" /> : <div className="mt-6 grid gap-3">
      {list.map((o) => <Card key={o.order}><Link
        href={`/sign/orders/${encodeURIComponent(o.order)}`}
        className="flex items-center justify-between gap-3">
        <span className="app-t-body" dir="auto">{o.order}</span>
        <Status tone={o.next === "none" ? "neutral" : "warn"}>
          {t(`state.${o.next}`)}</Status></Link></Card>)}</div>}
  </div></Shell>;
}
