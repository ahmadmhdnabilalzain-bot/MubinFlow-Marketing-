import { getTranslations } from "next-intl/server";
import { OrderWaits } from "../client/order-waits";
import { Button } from "../ui/button";

/** LEDGER 4re: where payment is asked. It says, in plain words, that
 * payment opens the design work; the button shows only once the brief
 * is confirmed and a price is set, else the reason it waits. */
export async function PayStep({ client, order, waiting, missing, service,
  action }: {
  client: string; order: string;
  /** The code the order waits on, or null when payment may be asked. */
  waiting: string | null;
  /** The door's own words for an incomplete list: what to come back
   * with (LEDGER 5dp). */
  missing?: string | undefined;
  /** The order's service, for an order that waits for another. */
  service?: string | undefined;
  action: (form: FormData) => void | Promise<void> }) {
  const t = await getTranslations("payFirst");
  // held in English until its Arabic passes the gate (4wa)
  const held = await getTranslations("signup.checkoutHeld");
  return <section data-testid="pay-step" className="mt-3 grid gap-2">
    <h3 className="font-semibold">{t("title")}</h3>
    <p className="text-sm">{t("why")} {t("opens")}</p>
    {waiting === null ? <>
      <p className="text-sm" role="status">{t("ready")}</p>
      <form action={action}>
        <input type="hidden" name="client" value={client} />
        <input type="hidden" name="order" value={order} />
        <Button type="submit">{t("action")}</Button></form></>
      : waiting === "order-waits" && missing && service
      ? <OrderWaits service={service} words={missing} />
      : <p className="text-sm text-ink-3" role="status"
        data-testid="pay-waiting" data-code={waiting}>
        {waiting === "list-not-complete"
          ? missing ?? held("listNotComplete")
          : t.has(waiting as never) ? t(waiting as never)
            : t("payments-off")} {t("waits")}</p>}
  </section>;
}
