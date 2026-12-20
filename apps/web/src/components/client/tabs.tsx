"use client";
import { useTranslations } from "next-intl";
import { Home, MessageSquare, ReceiptText, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "../../lib/cn";

const TABS = [
  { href: "/client", key: "home", Icon: Home, also: [] },
  { href: "/client/orders", key: "orders", Icon: ReceiptText, also: [] },
  { href: "/client/chat", key: "messages", Icon: MessageSquare, also: [] },
  { href: "/client/account", key: "account", Icon: UserRound,
    also: ["/client/waiting", "/client/figures", "/client/setup"] },
] as const;

/** Whether `here` is inside the tab (Home only on its own address). */
export function tabOn(here: string, href: string,
  also: readonly string[] = []): boolean {
  if (href === "/client") return here === href;
  return [href, ...also].some((h) => here === h
    || here.startsWith(`${h}/`));
}

/** The same four places as links in the header, from tablet width. */
export function DesktopNav() {
  const t = useTranslations("me.tabs");
  const here = usePathname();
  const on = (h: string, also: readonly string[]) =>
    tabOn(here, h, also);
  return <nav aria-label={t("label")} className="hidden md:block">
    <ul className="flex gap-1">
      {TABS.map(({ href, key, also }) => <li key={href}>
        <Link href={href} aria-current={on(href, also) ? "page" : undefined}
          className={cn("inline-flex min-h-11 items-center rounded-xl px-3 "
            + "text-sm font-medium transition-colors",
          on(href, also) ? "bg-accent-wash text-accent"
            : "text-ink-2 hover:bg-wash")}>{t(key)}</Link></li>)}
    </ul></nav>;
}

/** The four places of the client's side, always one touch away. */
export function TabBar() {
  const t = useTranslations("me.tabs");
  const here = usePathname();
  const on = (h: string, also: readonly string[]) =>
    tabOn(here, h, also);
  return <nav aria-label={t("label")} className={
    "fixed inset-x-0 bottom-0 z-10 md:hidden border-t border-line bg-paper/95 "
    + "backdrop-blur pb-[env(safe-area-inset-bottom)]"
  }>
    <ul className="mx-auto flex max-w-3xl">
      {TABS.map(({ href, key, Icon, also }) => <li key={href}
        className="flex-1">
        <Link href={href} aria-current={on(href, also) ? "page" : undefined}
          className={cn("flex min-h-14 flex-col items-center "
            + "justify-center gap-0.5 text-[11px] font-medium",
          on(href, also) ? "text-accent" : "text-ink-3")}>
          <span className={cn("grid h-7 w-12 place-items-center "
            + "rounded-full transition-colors",
          on(href, also) && "bg-accent-wash")}>
            <Icon size={20} aria-hidden /></span>{t(key)}</Link>
      </li>)}
    </ul>
  </nav>;
}
