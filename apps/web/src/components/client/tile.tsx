import Link from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";
import { Card } from "../app";

/** One door on the client's home: an icon, a name, a count or an
 * arrow, and (optionally) a few lines under it. The whole card is the
 * link, 44 px tall at least. */
export function Tile({ href, Icon, title, badge, children, tone }: {
  href: string; Icon: LucideIcon; title: string;
  badge?: React.ReactNode; children?: React.ReactNode;
  tone?: "quiet" | "alert" }) {
  return <Link href={href} className={
    "app-focus group block rounded-app-card"}
  data-testid={`tile-${href.split("/").pop()}`}>
    <Card interactive className={tone === "alert"
      ? "bg-app-warn-wash/50" : undefined}>
      <div className="flex min-h-11 items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-3">
          <span aria-hidden className={
            "grid size-10 shrink-0 place-items-center rounded-full "
            + (tone === "alert" ? "bg-app-warn-wash text-app-warn"
              : "bg-app-sunken text-app-ink-2")
          }><Icon size={20} strokeWidth={1.75} /></span>
          <span className="app-t-h3 min-w-0">{title}</span></span>
        <span className="flex shrink-0 items-center gap-2">
          {badge}
          <ChevronRight aria-hidden size={18} className={
            "app-dir text-app-text-3 transition-transform "
            + "duration-(--app-dur-fast) group-hover:translate-x-0.5 "
            + "rtl:group-hover:-translate-x-0.5"} />
        </span>
      </div>
      {children}
    </Card></Link>;
}
