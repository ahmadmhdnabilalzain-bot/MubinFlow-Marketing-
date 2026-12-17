import { getTranslations } from "next-intl/server";
import { LogOut } from "lucide-react";
import Link from "next/link";
import { signOut } from "../app/auth-actions";
import type { Seat } from "../server/seat";
import { LangSwitch } from "./lang-switch";
import wmInk from "../app/brand/mubinflow-wordmark-ink.svg";
import wmPaper from "../app/brand/mubinflow-wordmark-paper.svg";

/** The frame of every signed-in page: a glass bar with the brand, the
 * places, then language, help, and the person. One row that never
 * wraps on a phone. */
export async function Shell({ seat, home, children, wide, nav, actions }: {
  seat: Seat; home: string; children: React.ReactNode; wide?: boolean;
  nav?: React.ReactNode; actions?: React.ReactNode }) {
  const t = await getTranslations("shell");
  const frame = `mx-auto px-4 sm:px-6 ${wide ? "max-w-7xl" : "max-w-6xl"}`;
  const initial = [...seat.signer.name][0] ?? "M";
  return <div className="min-h-dvh">
    <header className="sticky top-0 z-30 pt-2 sm:pt-3">
      <div className={`${frame}`}>
        <div className={"surface-glass flex items-center justify-between "
          + "gap-2 rounded-2xl px-2.5 py-1.5 sm:px-3"}>
          <Link href={home} aria-label={t("brand")}
            className="flex min-h-11 items-center">
            {/* The client's own wordmark files (LEDGER 4if): ink on
                light grounds, paper on dark; never recoloured. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={wmInk.src} alt="" data-wordmark="ink"
              className="wm-ink h-5 w-auto sm:h-6" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={wmPaper.src} alt="" data-wordmark="paper"
              className="wm-paper h-5 w-auto sm:h-6" />
          </Link>
          {nav}
          <div className="flex items-center gap-0.5 sm:gap-1">
            <LangSwitch />
            {actions}
            <form action={signOut}>
              <button type="submit" aria-label={t("signOut")}
                title={t("signOut")} className={
                  "group flex min-h-11 items-center gap-2 rounded-xl "
                  + "px-1.5 text-sm text-ink-2 hover:bg-sunk"
                }>
                <span aria-hidden className={
                  "grid size-8 place-items-center rounded-full bg-sunk "
                  + "text-xs font-semibold text-ink"
                }>{initial}</span>
                <span className="hidden lg:inline">{seat.signer.name}
                </span>
                <LogOut size={16} aria-hidden className={
                  "hidden text-ink-3 group-hover:text-ink sm:block"} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </header>
    <main className={`${frame} pb-32 pt-6 sm:pt-10 md:pb-16`}>
      {children}
    </main>
  </div>;
}
