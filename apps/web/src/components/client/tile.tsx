import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { Card } from "../ui/card";

/** One door on the client's home: an icon, a name, a count or an
 * arrow, and (optionally) a few lines under it. The whole card is the
 * link, 44 px tall at least. */
export function Tile({ href, Icon, title, badge, children, tone }: {
  href: string; Icon: LucideIcon; title: string;
  badge?: React.ReactNode; children?: React.ReactNode;
  tone?: "quiet" | "alert" }) {
  return <Link href={href} className="group block rounded-[1.25rem] "
    data-testid={`tile-${href.split("/").pop()}`}>
    <Card lift className={tone === "alert"
      ? "border-warn/30 bg-warn-wash/40" : undefined}>
      <div className="flex min-h-11 items-center justify-between gap-3">
        <span className="flex items-center gap-3">
          <span aria-hidden className={
            "grid size-10 shrink-0 place-items-center rounded-xl "
            + (tone === "alert" ? "bg-warn-wash text-warn"
              : "bg-accent-wash text-accent")
          }><Icon size={20} strokeWidth={1.75} /></span>
          <span className="font-medium">{title}</span></span>
        {badge ?? <ArrowRight aria-hidden size={18} className={
          "text-ink-3 transition-transform group-hover:translate-x-0.5 "
          + "rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
        } />}
      </div>
      {children}
    </Card></Link>;
}
