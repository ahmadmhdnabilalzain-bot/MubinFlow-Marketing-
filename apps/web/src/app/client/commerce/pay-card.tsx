// The client links their own Stripe account to their shop. The key goes
// to the host once, sealed; it is never shown again.
import { Button, Card } from "../../../components/app";
import type { Locale } from "../../../i18n/config";
import type { ShopLink } from "../../../server/commerce-node";
import { linkStripe, unlinkStripe } from "./actions";
import type { Say } from "./words";

const BOX = "app-focus block min-h-11 w-full min-w-0 rounded-md border "
  + "border-[var(--app-line)] bg-transparent px-3";

const dayOf = (iso: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale, { timeZone: "Asia/Dubai",
    dateStyle: "medium" }).format(new Date(iso));

/** A refused link, by its code; an unknown one says nothing more. */
export const PAY_ERRORS: Record<string, string> = {
  "bad-key": "payBadKey", "no-right": "payNoRight",
  "test-key": "payTestKey", "not-ready": "payNotReady",
  "no-origin": "noOrigin", "provider": "payProvider",
  "linked": "payLinked", "open-orders": "payOpenOrders",
  "not-linked": "actionFailed",
};

function Linked({ link, say, locale }: { link: ShopLink; say: Say;
  locale: Locale }) {
  return <>
    <p>{say("payOn", { date: dayOf(link.linkedAt, locale) })}</p>
    {!link.live && <p className="app-t-small">{say("payTest")}</p>}
    {link.downAt && <p role="alert">
      {say("payDown", { date: dayOf(link.downAt, locale) })}</p>}
    <form action={unlinkStripe}>
      <Button type="submit" variant="secondary">{say("payDisconnect")}
      </Button></form>
  </>;
}

export function PayCard({ link, error, say, locale }: {
  link: ShopLink | undefined; error: string | undefined; say: Say;
  locale: Locale }) {
  const why = error ? PAY_ERRORS[error] : undefined;
  return <Card className="grid gap-3 p-5" data-testid="pay-card">
    <h2 className="app-t-h2">{say("payTitle")}</h2>
    {why && <p role="alert">{say(why)}</p>}
    {link ? <Linked link={link} say={say} locale={locale} />
      : <form action={linkStripe} className="grid gap-3">
        <p className="app-t-small">{say("payOff")}</p>
        <label className="app-t-label block min-w-0">{say("payKey")}
          <input className={BOX} dir="ltr" name="key" type="password"
            autoComplete="off" required /></label>
        <p className="app-t-small">{say("payHelp")}</p>
        <Button type="submit">{say("payConnect")}</Button>
      </form>}
  </Card>;
}
