import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { Card } from "../ui/card";

/** One door on the client's home: an icon chip, a name, a count or an
 * arrow, and (optionally) more under it. The whole card is the link,
 * 44 px tall at least. */
export function Tile({ href, Icon, title, badge, children, tone, lead,
  className }: {
  href: string; Icon: LucideIcon; title: string; lead?: string;
  badge?: React.ReactNode; children?: React.ReactNode;
  tone?: "quiet" | "alert"; className?: string }) {
  return <Link href={href} className={`group block rounded-[1.25rem] ${
    className ?? ""}`} data-testid={`tile-${href.split("/").pop()}`}>
    <Card lift className="h-full">
      <div className="flex min-h-11 items-start justify-between gap-3">
        <span className="flex items-center gap-3.5">
          <span aria-hidden className={`chip size-11 rounded-2xl ${
            tone === "alert" ? "chip-warn" : ""}`}>
            <Icon size={21} strokeWidth={1.6} /></span>
          <span className="min-w-0">
            <span className="display block text-lg">{title}</span>
            {lead ? <span className="block text-sm text-ink-2">{lead}
            </span> : null}
          </span></span>
        {badge ?? <ArrowRight aria-hidden size={18} className={
          "mt-3 text-ink-3 transition-transform group-hover:translate-x-1 "
          + "rtl:rotate-180 rtl:group-hover:-translate-x-1"
        } />}
      </div>
      {children}
    </Card></Link>;
}
