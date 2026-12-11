import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Frame } from "../../../components/signup/frame";
import { Button } from "../../../components/ui/button";
import { Card } from "../../../components/ui/card";
import { stop } from "./actions";
import { pageTitle } from "../../../lib/page-title";

export const generateMetadata = pageTitle("unsubscribeId");
const ID = /^[a-z0-9][a-z0-9-]{1,62}$/;

/** No sign-in: the link in the message is the person's own door. A look
 * changes nothing (mail scanners open links); the button does. */
export default async function Unsubscribe({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ r?: string }> }) {
  const { id } = await params;
  if (!ID.test(id)) notFound();
  const { r } = await searchParams;
  const t = await getTranslations("unsubscribe");
  const said = r && t.has(r as never) ? r : null;
  return <Frame title={t("title")} lead={said ? "" : t("lead")}>
    <Card>{said ? <p role="status" data-testid="said">
      {t(said as never)}</p>
      : <form action={stop}><input type="hidden" name="id" value={id} />
        <Button type="submit" className="w-full">{t("button")}</Button>
      </form>}</Card>
  </Frame>;
}
