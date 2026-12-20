"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "../../lib/cn";

/** The dashboard's tabs: one row that scrolls on a phone. */
export function OwnerNav({ items, label }: {
  items: { href: string; label: string }[]; label: string }) {
  const path = usePathname().replace(/^\/[a-z]{2}(?=\/owner)/, "");
  const on = (h: string) => h === "/owner" ? path === h
    : path === h || path.startsWith(`${h}/`);
  return <nav aria-label={label} className={
    "-mx-4 mb-6 flex gap-1 overflow-x-auto px-4 pb-1"}>
    {items.map((i) => <Link key={i.href} href={i.href}
      aria-current={on(i.href) ? "page" : undefined}
      className={cn("inline-flex min-h-10 shrink-0 items-center "
        + "rounded-full px-4 text-sm transition-colors",
      on(i.href) ? "bg-accent text-accent-ink"
        : "text-ink-2 hover:bg-wash")}>{i.label}</Link>)}
  </nav>;
}
