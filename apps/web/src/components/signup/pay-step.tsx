import { AppHome } from "../client/app-home-line";
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { OrderWaits } from "../client/order-waits";
import { owesAnswers } from "../../lib/pay-mend";
import { Button } from "../ui/button";
import { Received } from "./received";

/** LEDGER 4re: where payment is asked. It says, in plain words, that
 * payment opens the design work; the button shows only when nothing
 * holds the order, else the reason it waits. */
export async function PayStep({ client, order, waiting, missing, mend,
  service, received, action }: {
  client: string; order: string;
  /** The code the order waits on, or null when payment may be asked. */
  waiting: string | null;
  /** The door's own words for an incomplete list: what to come back
   * with (LEDGER 5dp). */
  missing?: string | undefined;
  /** The chat where the list is finished, or what held money still
   * needs is brought. */
  mend?: string | null | undefined;
  /** Money is held: this is all that is said. */
  received?: string | undefined;
  /** The order's service, for an order that waits for another. */
  service?: string | undefined;
  action: (form: FormData) => void | Promise<void> }) {
  if (received) return <Received why={received} href={mend} />;
  const t = await getTranslations("payFirst");
  const lang = await getLocale() === "ar" ? "ar" : "en";
  // the home page's own words for an order that waits for answers
  const same = (id: string) => <AppHome id={id} lang={lang} />;
  return <section data-testid="pay-step" className="mt-3 grid gap-2">
    <h3 dir="auto" className="font-semibold">{t("title")}</h3>
    <p className="text-sm">
      <bdi>{t("why")}</bdi> <bdi>{t("opens")}</bdi></p>
    {waiting === null ? <>
      <p className="text-sm" role="status" dir="auto">{t("ready")}</p>
      <form action={action}>
        <input type="hidden" name="client" value={client} />
        <input type="hidden" name="order" value={order} />
        <Button type="submit"><bdi>{t("action")}</bdi></Button></form></>
      : waiting === "order-waits" && missing && service
      ? <OrderWaits service={service} words={missing} />
      : <>{owesAnswers(waiting)
        ? <p className="font-semibold">{same("answers-title")}</p> : null}
      <p className="text-sm text-ink-3" role="status"
        data-testid="pay-waiting" data-code={waiting}>
        <bdi>{waiting === "list-not-complete" && missing ? missing
          : t.has(waiting as never) ? t(waiting as never)
            : t("payments-off")}</bdi> {same("work-starts")}</p></>}
    {owesAnswers(waiting) && mend
      ? <Link className="underline" data-testid="pay-mend" href={mend}>
        {same("answers-go")}</Link> : null}
  </section>;
}
