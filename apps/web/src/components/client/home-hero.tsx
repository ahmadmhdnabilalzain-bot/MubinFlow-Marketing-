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

/** The top of the home: the greeting and the business in large type,
 * and either where the latest order is (four stages, the current one in
 * the brand yellow) or a warm start for a first order. */
export function HomeHero({ w, order, business = null }: { w: HeroWords;
  order: HeroOrder | null; business?: string | null }) {
  const at = order ? STAGES.indexOf(order.stage as never) : -1;
  return <section data-testid="home-hero" className={
    "flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"}>
    <div className="min-w-0">
      <p className={"m-0 text-[1.0625rem] text-app-text-2 "
        + "md:text-[1.5rem]"}>{w.hello}
        {business ? <>{"\u00a0·\u00a0"}<bdi>{business}</bdi></> : null}</p>
      <h1 className={"m-0 mt-2 text-[2.25rem] font-semibold leading-none "
        + "tracking-tight md:text-[4rem] ar:leading-[1.3]"}>{w.title}</h1>
    </div>
    {order ? <div className="w-full lg:max-w-lg">
      <h2 className="sr-only">{w.orderTitle}</h2>
      <p className="m-0 text-[1.0625rem] md:text-[1.25rem]" dir="auto">
        {order.tier}{"\u00a0·\u00a0"}<bdi>{order.period}</bdi></p>
      <ol className="m-0 mt-3 grid list-none grid-cols-4 gap-1.5 p-0">
        {STAGES.map((s, i) => <li key={s}
          aria-current={i === at ? "step" : undefined}>
          <span aria-hidden className={cn("block h-2 rounded-full",
            i < at ? "bg-app-ink" : i === at ? "bg-app-mark"
              : "bg-app-ink/10")} />
          <span className={cn("mt-2 block text-[0.8125rem] leading-4 "
            + "md:text-[0.9375rem] ar:text-[0.9375rem] "
            + "ar:leading-[1.7]", i === at
            ? "font-semibold" : "text-app-text-3")}>{w.stages[s]}</span>
        </li>)}
      </ol>
      {order.action || order.job ? <Button asChild className={
        "mt-3"} variant="secondary">
        <Link href={order.action?.href ?? `/client/job/${order.job}`}>
          {order.action?.label ?? w.open}
          <ArrowRight size={16} aria-hidden className="app-dir" /></Link>
      </Button> : null}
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
