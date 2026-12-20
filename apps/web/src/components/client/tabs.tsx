"use client";
import { useTranslations } from "next-intl";
import {
  Home, Mail, MessageSquare, ReceiptText, UserRound,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "../../lib/cn";

const TABS = [
  { href: "/client", key: "home", Icon: Home, also: [] },
  { href: "/client/orders", key: "orders", Icon: ReceiptText, also: [] },
  { href: "/client/chat", key: "chat", Icon: MessageSquare, also: [] },
  { href: "/client/messages", key: "messages", Icon: Mail, also: [] },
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

/** The same five places as links in the header, from tablet width. */
export function DesktopNav() {
  const t = useTranslations("me.tabs");
  const here = usePathname();
  const on = (h: string, also: readonly string[]) =>
    tabOn(here, h, also);
  return <nav aria-label={t("label")} className="hidden md:block">
    <ul className="m-0 flex list-none gap-1 p-0">
      {TABS.map(({ href, key, also }) => <li key={href}>
        <Link href={href} aria-current={on(href, also) ? "page" : undefined}
          className={cn("app-focus inline-flex min-h-9 items-center "
            + "rounded-app-control px-3 text-[0.875rem] font-medium "
            + "transition-colors duration-(--app-dur-fast) ar:text-[1rem]",
          on(href, also) ? "bg-app-sunken text-app-ink"
            : "text-app-text-2 hover:bg-app-sunken hover:text-app-ink")}>
          {t(key)}</Link></li>)}
    </ul></nav>;
}

/** The five places of the client's side, always one touch away. */
export function TabBar() {
  const t = useTranslations("me.tabs");
  const here = usePathname();
  const on = (h: string, also: readonly string[]) =>
    tabOn(here, h, also);
  return <nav aria-label={t("label")} className={
    "fixed inset-x-0 bottom-0 z-20 bg-app-surface "
    + "shadow-[0_-1px_0_var(--app-line)] md:hidden "
    + "pb-[env(safe-area-inset-bottom)]"
  }>
    <ul className="m-0 mx-auto flex max-w-xl list-none gap-1 p-0 px-2">
      {TABS.map(({ href, key, Icon, also }) => <li key={href}
        className="min-w-0 flex-1">
        <Link href={href} aria-current={on(href, also) ? "page" : undefined}
          className={cn("app-focus flex min-h-14 flex-col items-center "
            + "justify-center gap-0.5 rounded-app-control text-[0.75rem] "
            + "font-medium ar:text-[0.875rem]",
          on(href, also) ? "text-app-ink" : "text-app-text-3")}>
          <span className={cn("grid h-7 w-14 place-items-center "
            + "rounded-full transition-colors "
            + "duration-(--app-dur-base)",
          on(href, also) && "bg-app-sunken")}>
            <Icon size={20} aria-hidden strokeWidth={on(href, also)
              ? 2.25 : 1.75} /></span>
          <span className="max-w-full truncate px-1">{t(key)}</span></Link>
      </li>)}
    </ul>
  </nav>;
}
