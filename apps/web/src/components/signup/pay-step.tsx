import { getTranslations } from "next-intl/server";
import { Button } from "../ui/button";

/** LEDGER 4re: where payment is asked. It says, in plain words, that
 * payment opens the design work; the button shows only once the brief
 * is confirmed and a price is set, else the reason it waits. */
export async function PayStep({ client, order, waiting, action }: {
  client: string; order: string;
  /** The code the order waits on, or null when payment may be asked. */
  waiting: string | null;
  action: (form: FormData) => void | Promise<void> }) {
  const t = await getTranslations("payFirst");
  return <section data-testid="pay-step" className="mt-3 grid gap-2">
    <h3 className="font-semibold">{t("title")}</h3>
    <p className="text-sm">{t("why")} {t("opens")}</p>
    {waiting === null ? <>
      <p className="text-sm" role="status">{t("ready")}</p>
      <form action={action}>
        <input type="hidden" name="client" value={client} />
        <input type="hidden" name="order" value={order} />
        <Button type="submit">{t("action")}</Button></form></>
      : <p className="text-sm text-ink-3" role="status"
        data-testid="pay-waiting" data-code={waiting}>
        {t.has(waiting as never) ? t(waiting as never)
          : t("payments-off")} {t("waits")}</p>}
  </section>;
}
