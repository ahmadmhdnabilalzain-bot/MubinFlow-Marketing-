import { getTranslations } from "next-intl/server";
import { Card, SectionTitle } from "../ui/card";
import type { OrderMarginView } from "../../server/data/order-margin";

const KINDS = ["models", "pictures", "video", "voice", "hosting",
  "other"] as const;

/** The margin of each order, and the costs that name no order. */
export async function OrderMargins({ view }: { view: OrderMarginView }) {
  const t = await getTranslations("signup.operator.margin");
  return <section data-testid="order-margins">
    <SectionTitle hint={t("lead")}>{t("title")}</SectionTitle>
    <div className="flex flex-col gap-3">
      {view.orders.length === 0 ? <p>{t("none")}</p> : null}
      {view.orders.map((o) => <Card key={o.order} data-testid="margin"
        data-order={o.order}>
        <p className="font-medium" dir="ltr">{o.order} · {o.client}</p>
        <p className="text-sm text-ink-2">
          {t(`state.${view.states[o.order] ?? "awaiting-payment"}`)}</p>
        <dl className="mt-2 grid grid-cols-2 gap-x-3 text-sm" dir="ltr">
          <dt>{t("price")}</dt><dd>AED {o.price}</dd>
          {KINDS.map((k) => <><dt key={`${k}-k`}
            className="text-ink-2">{t(`kind.${k}`)}</dt>
          <dd key={`${k}-v`} className="text-ink-2">AED {o.byKind[k]}</dd>
          </>)}
          <dt>{t("cost")}</dt><dd>AED {o.cost}</dd>
          <dt className="font-medium">{t("margin")}</dt>
          <dd className="font-medium" data-testid="margin-value">
            AED {o.margin}{o.marginPercent === null ? ""
              : ` (${o.marginPercent}%)`}</dd>
        </dl></Card>)}
      <Card data-testid="unassigned">
        <p className="font-medium">{t("unassigned")}</p>
        <p className="text-sm text-ink-2" dir="ltr">
          AED {view.unassigned.total}</p>
      </Card>
    </div>
  </section>;
}
