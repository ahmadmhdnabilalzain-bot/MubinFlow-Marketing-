import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Button } from "../../../../components/ui/button";
import { Card, Frame } from "../../../../components/signup/frame";
import { signupWorld } from "../../../../server/signup";
import { seatForClient } from "../../../../server/signup-seat";
import { settle } from "./actions";
import { pageTitle } from "../../../../lib/page-title";

export const generateMetadata = pageTitle("checkoutHostedSession");

/** The scripted provider's own page, standing in for the hosted
 * payment page of a real provider. It takes no card, and only the
 * client whose order it is may open it. */
export default async function Hosted({ params }:
  { params: Promise<{ session: string }> }) {
  const { session } = await params;
  const w = await signupWorld();
  const p = w.pending.get(session);
  if (!p) notFound();
  await seatForClient(p.client);
  const t = await getTranslations("signup.hosted");
  return <Frame title={t("title")} lead={t("lead")}>
    <Card><p>{t("amount")}: <b dir="ltr">{w.showAed(p.amount)}</b></p>
      <form action={settle} className="mt-3 flex gap-2">
        <input type="hidden" name="session" value={session} />
        <Button name="result" value="paid">{t("pay")}</Button>
        <Button name="result" value="failed" variant="outline">
          {t("fail")}</Button>
      </form></Card>
  </Frame>;
}
