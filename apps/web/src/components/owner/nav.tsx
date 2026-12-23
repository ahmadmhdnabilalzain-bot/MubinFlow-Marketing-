"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "../../lib/cn";

/** The dashboard's tabs: one row that scrolls on a phone. The current
 * one is ink on canvas, the rest quiet; all are 44 px tall. */
export function OwnerNav({ items, label }: {
  items: { href: string; label: string }[]; label: string }) {
  const path = usePathname().replace(/^\/[a-z]{2}(?=\/owner)/, "");
  const on = (h: string) => h === "/owner" ? path === h
    : path === h || path.startsWith(`${h}/`);
  return <nav aria-label={label} className={
    "-mx-4 mb-8 flex gap-1 overflow-x-auto px-4 pb-1 md:-mx-8 md:px-8"}>
    {items.map((i) => <Link key={i.href} href={i.href}
      aria-current={on(i.href) ? "page" : undefined}
      className={cn("app-focus app-t-label inline-flex min-h-11 shrink-0 "
        + "items-center rounded-full px-4 transition-colors "
        + "duration-(--app-dur-fast)",
      on(i.href) ? "bg-app-ink !text-app-on-ink"
        : "!text-app-text-2 hover:bg-app-sunken hover:!text-app-ink")}>
      {i.label}</Link>)}
  </nav>;
}
