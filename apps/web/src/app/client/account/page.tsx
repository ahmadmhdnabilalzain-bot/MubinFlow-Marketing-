import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { BarChart3, Bell, ChevronRight, ListChecks, LogOut }
  from "lucide-react";
import { signOut } from "../../auth-actions";
import { LangSwitch } from "../../../components/lang-switch";
import { Card } from "../../../components/ui/card";
import { requireClientPerson } from "../../../server/seat";
import { pageTitle } from "../../../lib/page-title";

export const generateMetadata = pageTitle("clientAccount");

const PLACES = [
  { href: "/client/waiting", key: "waiting", Icon: Bell },
  { href: "/client/figures", key: "figures", Icon: BarChart3 },
  { href: "/client/setup", key: "setup", Icon: ListChecks },
] as const;

/** The fourth tab: the places that are not in the bar, the language
 * and sign-out (the header keeps sign-out off the phone's width). */
export default async function Account() {
  const seat = await requireClientPerson();
  const t = await getTranslations("me.account");
  const tabs = await getTranslations("me.tabs");
  const link = "flex min-h-14 items-center gap-3 px-4 hover:bg-wash";
  return <div className="flex flex-col gap-6">
    <header>
      <h1 className="text-2xl font-semibold">{t("title")}</h1>
      <p className="text-ink-2">{t("who", { name: seat.signer.name })}</p>
    </header>
    <section aria-label={t("places")}>
      <Card className="divide-y divide-line p-0">
        {PLACES.map(({ href, key, Icon }) => <Link key={href} href={href}
          className={link}>
          <Icon size={20} aria-hidden className="text-ink-3" />
          <span className="flex-1">{tabs(key)}</span>
          <ChevronRight size={18} aria-hidden
            className="text-ink-3 rtl:rotate-180" />
        </Link>)}
      </Card>
    </section>
    <section aria-label={t("language")} className="flex items-center
      justify-between"><span>{t("language")}</span><LangSwitch /></section>
    <form action={signOut}>
      <button type="submit" className={"inline-flex min-h-11 items-center "
        + "gap-2 rounded-xl px-3 text-ink-2 hover:bg-wash"}>
        <LogOut size={18} aria-hidden />{t("signOut")}</button>
    </form>
  </div>;
}
