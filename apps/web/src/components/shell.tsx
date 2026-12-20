import { getTranslations } from "next-intl/server";
import { LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { signOut } from "../app/auth-actions";
import type { Seat } from "../server/seat";
import { LangSwitch } from "./lang-switch";

/** The frame of every signed-in page: brand, language, who, sign out.
 * Phone first: one row that never wraps. */
export async function Shell({ seat, home, children, wide, nav, account }: {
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
