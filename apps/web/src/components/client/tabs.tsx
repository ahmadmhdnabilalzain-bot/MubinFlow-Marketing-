"use client";
import { useTranslations } from "next-intl";
import { BarChart3, Bell, ListChecks, Home } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "../../lib/cn";

const TABS = [
  { href: "/client", key: "home", Icon: Home },
  { href: "/client/waiting", key: "waiting", Icon: Bell },
  { href: "/client/figures", key: "figures", Icon: BarChart3 },
  { href: "/client/setup", key: "setup", Icon: ListChecks },
] as const;

const useOn = () => {
  const here = usePathname();
  return (h: string) => h === "/client" ? here === h
    : here.startsWith(h);
};

/** The same four places as links in the header, from tablet width. */
export function DesktopNav() {
  const t = useTranslations("me.tabs");
  const on = useOn();
  return <nav aria-label={t("label")} className="hidden md:block">
    <ul className="flex gap-1">
      {TABS.map(({ href, key }) => <li key={href}>
        <Link href={href} aria-current={on(href) ? "page" : undefined}
          className={cn("relative inline-flex min-h-11 items-center "
            + "rounded-xl px-3.5 text-sm font-medium transition-colors",
          on(href) ? "bg-ink/[.06] text-ink"
            : "text-ink-2 hover:bg-ink/[.04] hover:text-ink")}>
          {t(key)}
          {on(href) ? <span aria-hidden className={
            "absolute inset-x-3.5 -bottom-1.5 h-0.5 rounded-full "
            + "bg-accent"} /> : null}
        </Link></li>)}
    </ul></nav>;
}

/** The four places of the client's side, always one touch away: a
 * floating glass island above the bottom edge. */
export function TabBar() {
  const t = useTranslations("me.tabs");
  const on = useOn();
  return <nav aria-label={t("label")} className={
    "fixed inset-x-3 bottom-[max(.75rem,env(safe-area-inset-bottom))] "
    + "z-30 md:hidden"
  }>
    <ul className={"surface-glass surface-float mx-auto flex max-w-md "
      + "rounded-[1.6rem] p-1.5"}>
      {TABS.map(({ href, key, Icon }) => <li key={href} className="flex-1">
        <Link href={href} aria-current={on(href) ? "page" : undefined}
          className={cn("press flex min-h-14 flex-col items-center "
            + "justify-center gap-0.5 rounded-2xl text-[11px] "
            + "font-medium transition-colors",
          on(href) ? "bg-accent text-accent-ink "
            + "shadow-[inset_0_1px_0_rgba(255,255,255,.25)]"
            : "text-ink-3")}>
          <Icon size={20} aria-hidden />{t(key)}</Link>
      </li>)}
    </ul>
  </nav>;
}
