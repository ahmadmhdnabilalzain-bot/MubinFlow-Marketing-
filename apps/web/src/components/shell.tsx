import { getTranslations } from "next-intl/server";
import { LogOut } from "lucide-react";
import Link from "next/link";
import { signOut } from "../app/auth-actions";
import type { Seat } from "../server/seat";
import { LangSwitch } from "./lang-switch";

/** The frame of every signed-in page: brand, language, who, sign out.
 * Phone first: one row that never wraps. */
export async function Shell({ seat, home, children, wide, nav }: {
  seat: Seat; home: string; children: React.ReactNode; wide?: boolean;
  nav?: React.ReactNode }) {
  const t = await getTranslations("shell");
  const frame = `mx-auto px-4 ${wide ? "max-w-7xl" : "max-w-3xl"}`;
  return <div className="min-h-dvh">
    <header className={
      "sticky top-0 z-10 border-b border-line bg-paper/90 "
      + "backdrop-blur"
    }>
      <div className={`${frame} flex items-center justify-between gap-2 py-2`}>
        <Link href={home} className={
          "flex items-center gap-2 font-semibold tracking-tight"
        }>
          <span aria-hidden className={
            "grid size-8 place-items-center rounded-lg bg-accent "
            + "text-sm font-bold text-accent-ink shadow-sm"
          }>M</span>
          <span className="hidden sm:inline">{t("brand")}</span>
        </Link>
        {nav}
        <div className="flex items-center gap-1">
          <LangSwitch />
          <form action={signOut}>
            <button type="submit" aria-label={t("signOut")} title={t("signOut")}
              className={
                "inline-flex min-h-11 items-center gap-2 rounded-xl "
                + "px-3 text-sm text-ink-2 hover:bg-wash"
              }>
              <LogOut size={18} aria-hidden />
              <span className="hidden sm:inline">{seat.signer.name}</span>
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
