// A read of the orders that failed is said as that, never as none.
import { getLocale, getTranslations } from "next-intl/server";
import { Button, Card } from "../app";
import { withBase } from "../../lib/base-path";
import { appLine } from "../../lib/app-lines";
import { shownDir, shownLang }
  from "../../../../../org/client-arabic/lines";

/** `again` is the page to load once more. A plain link, so the whole
 * page is read afresh. */
export async function OrdersUnread({ again }: { again: string }) {
  const t = await getTranslations("states.problem");
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
  const id = "app-home.orders-unread";
  return <Card role="alert" data-testid="orders-unread"
    className="mt-5 flex flex-col gap-3">
    <p className="app-t-body m-0" lang={shownLang(lang, id)}
      dir={shownDir(lang, id)}>
      {appLine("app-home", "orders-unread", lang)}</p>
    <Button asChild variant="secondary" className="w-full sm:w-fit">
      <a href={withBase(again)}>{t("again")}</a></Button>
  </Card>;
}
