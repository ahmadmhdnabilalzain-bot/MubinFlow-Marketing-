import Link from "next/link";
import { ArrowRight, Layers } from "lucide-react";
import { Button } from "../app";
import { cn } from "../../lib/cn";

const STAGES = ["received", "in-progress", "delivered", "closed"] as const;
export type HeroOrder = { tier: string; period: string; stage: string;
  job: string | null;
  /** The step the client must take now, with its own action. */
  action?: { href: string; label: string } | null };
export type HeroWords = { hello: string; title: string; lead: string;
  orderTitle: string; stages: Record<string, string>; open: string;
  emptyTitle: string; emptyLead: string; emptyAction: string };

/** The head of the home: whose month this is, in large type, and one
 * quiet line for where the latest order stands (four stages, the current
 * one in the brand yellow) or a warm start for a first order. */
export function HomeHero({ w, order, heading = null }: { w: HeroWords;
  order: HeroOrder | null; heading?: React.ReactNode }) {
  const at = order ? STAGES.indexOf(order.stage as never) : -1;
  return <section data-testid="home-hero" className="flex flex-col gap-4">
    <div className="min-w-0">
      <p className="m-0 text-[1rem] text-app-text-3">{w.hello}</p>
      <h1 className={"m-0 mt-1 text-[2.25rem] font-semibold "
        + "md:text-[3.25rem]"} dir="auto">{heading ?? w.title}</h1>
    </div>
    {order ? <div>
      <h2 className="sr-only">{w.orderTitle}</h2>
      <p className={"m-0 flex flex-wrap items-center gap-x-3 "
        + "text-[0.9375rem] text-app-text-2"} dir="auto">
        <span>{order.tier}<bdi className="block">{order.period}</bdi></span>
        {order.action || order.job ? <Link className={"app-focus "
          + "inline-flex min-h-11 items-center gap-1 font-medium "
          + "text-app-ink underline underline-offset-4"}
        href={order.action?.href ?? `/client/job/${order.job}`}>
          {order.action?.label ?? w.open}
          <ArrowRight size={14} aria-hidden className="app-dir" />
        </Link> : null}</p>
      <ol className="m-0 grid list-none grid-cols-4 gap-1 p-0">
        {STAGES.map((s, i) => <li key={s}
          aria-current={i === at ? "step" : undefined}>
          <span aria-hidden className={cn("block h-0.5 rounded-full",
            i < at ? "bg-app-ink" : i === at ? "bg-app-mark"
              : "bg-app-ink/15")} />
          <span className={cn("mt-1.5 block text-[0.75rem] leading-4 "
            + "ar:text-[0.875rem] ar:leading-[1.7]", i === at
            ? "font-semibold" : "text-app-text-3")}>{w.stages[s]}</span>
        </li>)}
      </ol>
    </div> : <div className="max-w-md">
      <p className="flex items-center gap-2 app-t-h3">
        <Layers size={18} aria-hidden className="text-app-mark-ink" />
        {w.emptyTitle}</p>
      <p className="app-t-small mt-1">{w.emptyLead}</p>
      <Button asChild className="mt-4 w-full sm:w-auto">
        <Link href="/client/plan">{w.emptyAction}
          <ArrowRight size={16} aria-hidden className="app-dir" /></Link>
      </Button>
    </div>}
  </section>;
}
