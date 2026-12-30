<<<<<<< HEAD
import { AppHome } from "../client/app-home-line";
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { owesAnswers } from "../../lib/pay-mend";
||||||| merged common ancestors
import { getTranslations } from "next-intl/server";
=======
import { getTranslations } from "next-intl/server";
import { OrderWaits } from "../client/order-waits";
>>>>>>> origin/claude/w-fourth-join
import { Button } from "../ui/button";
import { Received } from "./received";

/** LEDGER 4re: where payment is asked. It says, in plain words, that
<<<<<<< HEAD
 * payment opens the design work; the button shows only once the brief
 * is confirmed and a price is set, else the reason it waits. */
export async function PayStep({ client, order, waiting, missing, mend,
  received, action }: {
||||||| merged common ancestors
 * payment opens the design work; the button shows only once the brief
 * is confirmed and a price is set, else the reason it waits. */
export async function PayStep({ client, order, waiting, action }: {
=======
 * payment opens the design work; the button shows only when nothing
 * holds the order, else the reason it waits. */
export async function PayStep({ client, order, waiting, missing, service,
  action }: {
>>>>>>> origin/claude/w-fourth-join
  client: string; order: string;
  /** The code the order waits on, or null when payment may be asked. */
  waiting: string | null;
  /** The door's own words for an incomplete list: what to come back
   * with (LEDGER 5dp). */
  missing?: string | undefined;
<<<<<<< HEAD
  /** The chat where the list is finished. */
  mend?: string | null | undefined;
  /** Money is held: this is all that is said. */
  received?: string | undefined;
||||||| merged common ancestors
=======
  /** The order's service, for an order that waits for another. */
  service?: string | undefined;
>>>>>>> origin/claude/w-fourth-join
  action: (form: FormData) => void | Promise<void> }) {
  if (received) return <Received why={received} />;
  const t = await getTranslations("payFirst");
  // held in English until its Arabic passes the gate (4wa)
  const held = await getTranslations("signup.checkoutHeld");
  const lang = await getLocale() === "ar" ? "ar" : "en";
  // the home page's own words for an order that waits for answers
  const same = (id: string) => <AppHome id={id} lang={lang} />;
  return <section data-testid="pay-step" className="mt-3 grid gap-2">
    <h3 className="font-semibold">{t("title")}</h3>
    <p className="text-sm">{t("why")} {t("opens")}</p>
    {waiting === null ? <>
      <p className="text-sm" role="status">{t("ready")}</p>
      <form action={action}>
        <input type="hidden" name="client" value={client} />
        <input type="hidden" name="order" value={order} />
        <Button type="submit">{t("action")}</Button></form></>
<<<<<<< HEAD
      : <>{owesAnswers(waiting)
        ? <p className="font-semibold">{same("answers-title")}</p> : null}
      <p className="text-sm text-ink-3" role="status"
||||||| merged common ancestors
      : <p className="text-sm text-ink-3" role="status"
=======
      : waiting === "order-waits" && missing && service
      ? <OrderWaits service={service} words={missing} />
      : <p className="text-sm text-ink-3" role="status"
>>>>>>> origin/claude/w-fourth-join
        data-testid="pay-waiting" data-code={waiting}>
<<<<<<< HEAD
        {owesAnswers(waiting)
          ? (waiting === "list-not-complete" ? missing : undefined)
            ?? held("listNotComplete")
          : t.has(waiting as never) ? t(waiting as never)
            : t("payments-off")} {same("work-starts")}</p></>}
    {owesAnswers(waiting) && mend
      ? <Link className="underline" data-testid="pay-mend" href={mend}>
        {same("answers-go")}</Link> : null}
||||||| merged common ancestors
        {t.has(waiting as never) ? t(waiting as never)
          : t("payments-off")} {t("waits")}</p>}
=======
        {waiting === "list-not-complete" && missing ? missing
          : t.has(waiting as never) ? t(waiting as never)
            : t("payments-off")} {t("waits")}</p>}
>>>>>>> origin/claude/w-fourth-join
  </section>;
}
