import { getLocale, getTranslations } from "next-intl/server";
import { LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { signOut } from "../app/auth-actions";
import type { Seat } from "../server/seat";
import { LangSwitch } from "./lang-switch";
import { Avatar, Button, LanguageSwitch } from "./app";

/** The frame of every signed-in page: brand, language, who, sign out.
 * Phone first: one row that never wraps. `kit` is the client's app
 * look (docs/standards/app-design.md); without it, the older frame
 * the operator's pages still use. */
export async function Shell(p: {
  seat: Seat; home: string; children: React.ReactNode; wide?: boolean;
  nav?: React.ReactNode; account?: string; kit?: boolean;
  obsidian?: boolean; bell?: React.ReactNode }) {
  return p.kit ? <KitShell {...p} /> : <PlainShell {...p} />;
}

async function KitShell({ seat, home, children, nav, account, wide,
  obsidian, bell }: {
  seat: Seat; home: string; children: React.ReactNode;
  nav?: React.ReactNode; account?: string; wide?: boolean;
  obsidian?: boolean; bell?: React.ReactNode }) {
  const t = await getTranslations("shell");
  const a = await getTranslations("app");
  const locale = (await getLocale()) === "ar" ? "ar" as const : "en" as const;
  const frame = `mx-auto w-full ${wide ? "max-w-7xl" : "max-w-4xl"} `
    + "px-4 md:px-8";
  return <div className={`app-scope min-h-dvh bg-app-canvas text-app-ink${
    obsidian ? " owner-scope" : ""}`}>
    <a href="#main" className={
      "app-focus fixed start-3 top-3 z-30 inline-flex min-h-11 "
      + "-translate-y-20 items-center rounded-app-control bg-app-ink px-4 "
      + "text-app-on-ink focus:translate-y-0"}>{a("skip")}</a>
    <header className={
      "sticky top-0 z-20 bg-app-canvas/85 shadow-[0_1px_0_var(--app-line)] "
      + "backdrop-blur-md"}>
      <div className={`${frame} flex h-14 items-center gap-3`}>
        <Link href={home} className={
          "app-focus -ms-1 flex min-h-11 min-w-11 shrink-0 items-center "
          + "justify-center gap-2.5 rounded-app-control px-1"}>
          <span aria-hidden className={
            "grid size-8 place-items-center rounded-app-sm bg-app-ink "
            + "text-[0.9375rem] font-semibold text-app-on-ink"}>M</span>
          <span className={
            "app-t-label hidden whitespace-nowrap min-[400px]:inline "
            + "lg:text-[0.9375rem]"}>{t("brand")}</span>
        </Link>
        {nav ? <div className="ms-2 flex-1">{nav}</div>
          : <span className="flex-1" />}
        <LanguageSwitch locale={locale} label={t("language")} />
        {bell}
        {account ? <Link href={account} aria-label={t("account")}
          title={t("account")} className={
            "app-focus grid size-11 shrink-0 place-items-center "
            + "rounded-full"}>
          <Avatar name={seat.signer.name} size="sm" />
        </Link> : null}
        <form action={signOut} className="hidden md:block">
          <Button type="submit" variant="quiet" size="sm"
            aria-label={t("signOut")} title={t("signOut")}>
            <LogOut size={18} aria-hidden className="app-dir" />
          </Button>
        </form>
      </div>
    </header>
    <main id="main" tabIndex={-1} className={
      `${frame} pt-6 outline-none focus-visible:shadow-app-focus `
      + "md:pb-20 md:pt-10 "
      + "pb-[calc(3.5rem+env(safe-area-inset-bottom)+2.5rem)]"}>
      {children}
    </main>
  </div>;
}

async function PlainShell({ seat, home, children, wide, nav, account }: {
  seat: Seat; home: string; children: React.ReactNode; wide?: boolean;
  nav?: React.ReactNode; account?: string }) {
  const t = await getTranslations("shell");
  const frame = `mx-auto px-4 ${wide ? "max-w-7xl" : "max-w-3xl"}`;
  return <div className="min-h-dvh">
    <header className={
      "sticky top-0 z-10 border-b border-line bg-paper/90 "
      + "backdrop-blur"
    }>
      <div className={`${frame} flex items-center justify-between gap-2 py-2`}>
        <Link href={home} className={
          "flex min-w-0 items-center gap-2 font-semibold tracking-tight "
          + "sm:shrink-0"
        }>
          <span aria-hidden className={
            "grid size-8 place-items-center rounded-lg bg-accent "
            + "text-sm font-bold text-accent-ink shadow-sm"
          }>M</span>
          <span className="truncate text-sm sm:overflow-visible sm:text-base
            sm:whitespace-nowrap">
            {t("brand")}</span>
        </Link>
        {nav}
        <div className="flex items-center gap-1">
          <LangSwitch />
          {account ? <Link href={account} aria-label={t("account")}
            title={t("account")} className={
              "inline-flex min-h-11 min-w-11 items-center justify-center "
              + "rounded-xl text-ink-2 hover:bg-wash"
            }><UserRound size={18} aria-hidden /></Link> : null}
          <form action={signOut} className={account ? "hidden sm:block" : ""}>
            <button type="submit" aria-label={t("signOut")} title={t("signOut")}
              className={
                "inline-flex min-h-11 items-center gap-2 rounded-xl "
                + "px-3 text-sm text-ink-2 hover:bg-wash"
              }>
              <LogOut size={18} aria-hidden />
              <span className="hidden whitespace-nowrap lg:inline">
                {seat.signer.name}</span>
            </button>
          </form>
        </div>
      </div>
    </header>
    <main className={`${frame} pb-24 pt-6`}>
      {children}
    </main>
  </div>;
}
