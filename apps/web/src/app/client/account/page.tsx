import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { BarChart3, Bell, BookUser, ChevronRight, Clapperboard,
  ListChecks, LogOut } from "lucide-react";
import { signOut } from "../../auth-actions";
import { Avatar, Badge, Button, Card, LanguageSwitch }
  from "../../../components/app";
import { NotifyOptIn } from "../../../components/client/notify-optin";
import { requireClientPerson } from "../../../server/seat";
import { pageTitle } from "../../../lib/page-title";
import { appLine } from "../../../lib/app-lines";

export const generateMetadata = pageTitle("clientAccount");

const PLACES = [
  { href: "/client/profile", key: "profile", Icon: BookUser },
  { href: "/client/waiting", key: "waiting", Icon: Bell },
  { href: "/client/figures", key: "figures", Icon: BarChart3 },
  { href: "/client/setup", key: "setup", Icon: ListChecks },
  { href: "/client/tiktok", key: "tiktok", Icon: Clapperboard },
] as const;

/** The fourth tab: the places that are not in the bar, the language
 * and sign-out (the header keeps sign-out off the phone's width). */
export default async function Account() {
  const seat = await requireClientPerson();
  const t = await getTranslations("me.account");
  const a = await getTranslations("app.account");
  const tabs = await getTranslations("me.tabs");
  const locale = (await getLocale()) === "ar" ? "ar" as const : "en" as const;
  const role = seat.signer.role;
  return <div className="app-rise flex flex-col gap-8">
    <header>
      <h1 className="app-t-h1">{t("title")}</h1>
      <p className="app-t-lead mt-2">{t("lead")}</p>
    </header>
    <section aria-label={a("profile")}>
      <Card className="flex items-center gap-4" data-testid="profile">
        <Avatar name={seat.signer.name} size="lg" />
        <div className="min-w-0 flex-1">
          <p className="app-t-small">{t("who", { name: "" }).trim()}</p>
          <p className="app-t-h3 break-words">{seat.signer.name}</p>
        </div>
        {a.has(`role.${role}` as never)
          ? <Badge>{a(`role.${role}` as never)}</Badge> : null}
      </Card>
    </section>
    <section aria-labelledby="places">
      <h2 id="places" className="app-t-h2 mb-3">{t("places")}</h2>
      <Card className="p-0">
        <ul className="m-0 list-none p-0">
          {PLACES.map(({ href, key, Icon }, i) => <li key={href}
            className={i > 0 ? "shadow-[0_-1px_0_var(--app-line)]" : ""}>
            <Link href={href} className={
              "app-focus group flex min-h-14 items-center gap-3 px-5 "
              + "transition-colors duration-(--app-dur-fast) "
              + "hover:bg-app-sunken"}>
              <Icon size={20} aria-hidden strokeWidth={1.75}
                className="text-app-text-2" />
              <span className="app-t-body flex-1">{key === "profile"
                ? a("profile") : key === "tiktok"
                  ? appLine("tiktok-choices", "title", locale)
                  : tabs(key)}</span>
              <ChevronRight size={18} aria-hidden
                className="text-app-text-3 rtl:rotate-180" />
            </Link></li>)}
        </ul>
      </Card>
    </section>
    <section aria-labelledby="settings">
      <h2 id="settings" className="app-t-h2 mb-3">{a("settings")}</h2>
      <Card className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="app-t-h3">{t("language")}</h3>
            <p className="app-t-small mt-0.5">{a("languageHint")}</p>
          </div>
          <LanguageSwitch locale={locale} label={t("language")} />
        </div>
      </Card>
      <div className="mt-3"><NotifyOptIn lang={locale} /></div>
    </section>
    <form action={signOut}>
      <Button type="submit" variant="secondary" block
        className="md:w-auto"><LogOut size={18} aria-hidden
          className="app-dir" />{t("signOut")}</Button>
    </form>
  </div>;
}
