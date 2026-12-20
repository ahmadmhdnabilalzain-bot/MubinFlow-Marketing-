import { getTranslations } from "next-intl/server";
import { Button } from "../../../components/ui/button";
import { Card } from "../../../components/ui/card";
import { Field, Input } from "../../../components/client/form";
import { Refusal } from "../../../components/refusal";
import { waitingChanges } from "../../../server/data/change-orders";
import { requireOperator } from "../../../server/seat";
import { pageTitle } from "../../../lib/page-title";
import { setPrice } from "./actions";

export const generateMetadata = pageTitle("operatorChanges");

/** The change orders that wait: for the owner's price, or for the
 * client's payment. The owner sets each one's price (LEDGER 4mm). */
export default async function Changes({ searchParams }: {
  searchParams: Promise<Record<string, string | undefined>> }) {
  const seat = await requireOperator();
  const q = await searchParams;
  const t = await getTranslations("operator.changeOrders");
  const r = await waitingChanges(seat);
  if (!r.ok) return <Refusal code={r.code} message={r.message} internal />;
  return <div className="rise grid gap-4">
    <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
    <p className="text-ink-2">{t("lead")}</p>
    {q.e ? <Refusal code={q.e} message={q.m ?? ""} internal /> : null}
    {r.value.length === 0 ? <p data-testid="none">{t("none")}</p> : null}
    {r.value.map((c) => <Card key={`${c.jobNumber}/${c.n}`}
      data-testid="change">
      <p className="font-medium" dir="ltr">{c.client} · {c.jobNumber} ·
        {" "}#{c.n}</p>
      <p className="text-sm">{c.request}</p>
      <p className="text-sm text-ink-2" data-testid="change-state">
        {t(`state.${c.state}` as never)}
        {c.priceFils ? ` · AED ${(c.priceFils / 100).toFixed(2)}` : ""}</p>
      {c.state === "awaiting-quote" ? <form action={setPrice}
        className="mt-3 grid gap-3">
        <input type="hidden" name="client" value={c.client} />
        <input type="hidden" name="job" value={c.jobNumber} />
        <input type="hidden" name="n" value={c.n} />
        <Field label={t("price")}>
          <Input name="price" dir="ltr" inputMode="decimal" required />
        </Field>
        <Button>{t("set")}</Button></form> : null}
    </Card>)}
  </div>;
}
