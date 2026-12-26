import Link from "next/link";
import { ArrowRight, Layers } from "lucide-react";
import { Button } from "../app";
import { cn } from "../../lib/cn";

const STAGES = ["received", "in-progress", "delivered", "closed"] as const;
export type HeroOrder = { name: React.ReactNode; period: string;
  stage: string;
  job: string | null;
  /** The step the client must take now, with its own action. */
  action?: { href: string; label: React.ReactNode } | null };
export type HeroWords = { hello: string; title: string; lead: string;
  orderTitle: string; stages: Record<string, React.ReactNode>;
  open: string;
  emptyTitle: string; emptyLead: string; emptyAction: string };

/** The first thing on the home: a dark hero with the greeting in large
 * type, and either where the latest order is (four stages, the current
 * one in the brand yellow) or a warm start for a first order. */
export function HomeHero({ w, order }: { w: HeroWords;
  order: HeroOrder | null }) {
  const at = order ? STAGES.indexOf(order.stage as never) : -1;
  return <section data-testid="home-hero" className={cn(
    "relative overflow-hidden rounded-app-sheet bg-app-ink p-6 "
    + "text-app-on-ink shadow-app-float md:p-9")}>
    <p className="app-t-small relative !text-app-on-ink opacity-75">
      {w.hello}</p>
    <h1 className="app-t-display relative mt-1 !text-app-on-ink">
      {w.title}</h1>
    {order ? <div className="relative mt-7">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 className="app-t-label !text-app-on-ink">{w.orderTitle}</h2>
        <p className="app-t-small !text-app-on-ink opacity-75" dir="auto">
          {order.name}{order.name && order.period ? "\u00a0·\u00a0" : ""}
          <bdi>{order.period}</bdi></p>
      </div>
      <ol className="m-0 mt-3 grid list-none grid-cols-4 gap-1.5 p-0">
        {STAGES.map((s, i) => <li key={s}
          aria-current={i === at ? "step" : undefined}>
          <span aria-hidden className={cn("block h-1.5 rounded-full",
            i < at ? "bg-app-on-ink" : i === at ? "bg-app-mark"
              : "bg-app-on-ink/25")} />
          <span className={cn("mt-2 block text-[0.75rem] leading-4 "
            + "ar:text-[0.875rem] ar:leading-[1.7]", i === at
            ? "font-semibold" : "opacity-65")}>{w.stages[s]}</span></li>)}
      </ol>
      {order.action || order.job ? <Button asChild className={
        "mt-6 w-full bg-app-on-ink !text-app-ink hover:opacity-90 "
        + "sm:w-auto"}>
        <Link href={order.action?.href ?? `/client/job/${order.job}`}>
          {order.action?.label ?? w.open}
          <ArrowRight size={16} aria-hidden className="app-dir" /></Link>
      </Button> : null}
    </div> : <div className="relative mt-6 max-w-md">
      <p className="flex items-center gap-2 app-t-h3 !text-app-on-ink">
        <Layers size={18} aria-hidden className="text-app-mark" />
        {w.emptyTitle}</p>
      <p className="app-t-small mt-1 !text-app-on-ink opacity-80">
        {w.emptyLead}</p>
      <Button asChild className={
        "mt-5 w-full bg-app-mark !text-[oklch(0.2_0_0)] hover:opacity-90 "
        + "sm:w-auto"}>
        <Link href="/client/plan">{w.emptyAction}
          <ArrowRight size={16} aria-hidden className="app-dir" /></Link>
      </Button>
    </div>}
  </section>;
}
