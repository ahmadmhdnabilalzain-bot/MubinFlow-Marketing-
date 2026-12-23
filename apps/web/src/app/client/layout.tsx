import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Shell } from "../../components/shell";
import { Bell } from "../../components/client/bell";
import { DesktopNav, TabBar } from "../../components/client/tabs";
import { HelpWidget } from "../../components/client/help-widget";
import { requireClientPerson } from "../../server/seat";

/** Every client page sits in this frame: the shell, the tabs, and the
 * help widget (LEDGER 4np), so no client page is without it. */
export default async function ClientLayout({ children }:
  { children: React.ReactNode }) {
  const seat = await requireClientPerson();
  const t = await getTranslations("me.help");
  const lang = (await getLocale()) === "ar" ? "ar" as const : "en" as const;
  const agent = await getTranslations("me.agent");
  const refusal = await getTranslations("refusal");
  const labels = { open: t("open"), title: t("title"), stuck: t("stuck"),
    complaint: t("complaint"), words: t("words"), send: t("send"),
    sent: agent("sent"),
    assisted: t("assisted"), failed: t("failed"),
    card: refusal("card-number-refused"), lang };
  return <Shell kit seat={seat} home="/client" account="/client/account"
    nav={<DesktopNav />} bell={<Bell lang={lang} />}>
    {children}
    <TabBar />
    <Suspense><HelpWidget labels={labels} /></Suspense>
  </Shell>;
}
