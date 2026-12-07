import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { ArrowRight, BarChart3, Bell, CircleHelp, ListChecks, Receipt,
  Tags } from "lucide-react";
import { Refusal } from "../../components/refusal";
import { Badge } from "../../components/ui/badge";
import { Card } from "../../components/ui/card";
import { marketingFigureOfMeasure } from "@payroll/engine/marketing";
import { asksOf } from "../../server/data/mine-ask";
import { figuresOf } from "../../server/data/mine-figures";
import { questionsOf } from "../../server/data/mine-questions";
import { setupOf } from "../../server/data/mine-setup";
import { requireClientPerson } from "../../server/seat";

export default async function ClientHome() {
  const seat = await requireClientPerson();
  const t = await getTranslations("me.home");
  const f = await getTranslations("me.figures");
  const [setup, asks, fig, qs] = await Promise.all([
    setupOf(seat, seat.client), asksOf(seat, seat.client),
    figuresOf(seat, seat.client, 30), questionsOf(seat, seat.client)]);
  if (!setup.ok) return <Refusal code={setup.code} message={setup.message} />;
  const done = Object.values(setup.value.steps).filter(Boolean).length;
  const waiting = asks.ok ? asks.value.length : 0;
  const row = "flex min-h-11 items-center justify-between gap-3";
  return <div className="rise">
    <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
    <p className="mt-1 text-ink-2">{t("lead")}</p>
    <div className="mt-5 grid gap-3">
      <Link href="/client/waiting" className="block"><Card>
        <div className={row}>
          <span className="flex items-center gap-3"><Bell aria-hidden
            className="text-accent" /><span className="font-medium">
              {t("waiting")}</span></span>
          <Badge tone={waiting > 0 ? "warn" : "neutral"}>{waiting}</Badge>
        </div></Card></Link>
      <Link href="/client/questions" className="block"><Card>
        <div className={row}>
          <span className="flex items-center gap-3"><CircleHelp aria-hidden
            className="text-accent" /><span className="font-medium">
              {t("questions")}</span></span>
          <Badge tone={qs.ok && qs.value && qs.value.unanswered > 0
            ? "warn" : "neutral"} data-testid="questions-count">
            {qs.ok && qs.value ? qs.value.unanswered : 0}</Badge>
        </div></Card></Link>
      <Link href="/client/setup" className="block"><Card>
        <div className={row}>
          <span className="flex items-center gap-3"><ListChecks aria-hidden
            className="text-accent" /><span className="font-medium">
              {t("setup")}</span></span>
          <Badge tone={done === 6 ? "accent" : "warn"}>{done} / 6</Badge>
        </div></Card></Link>
      <Link href="/client/figures" className="block"><Card>
        <div className={row}>
          <span className="flex items-center gap-3"><BarChart3 aria-hidden
            className="text-accent" /><span className="font-medium">
              {t("figures")}</span></span>
          <ArrowRight aria-hidden size={18} className="rtl:rotate-180" />
        </div>
        {fig.ok ? <ul className="mt-3 grid gap-1 text-sm text-ink-2">
          {fig.value.targets.map((c) => {
            const m = marketingFigureOfMeasure(c.measure);
            return <li key={c.key} className="flex justify-between">
              <span>{m && f.has(`measure.${m}`) ? f(`measure.${m}`)
                : c.measure}</span>
              <span>{f(`standing.${c.standing}`)}</span></li>;
          })}
        </ul> : null}
      </Card></Link>
      <Link href="/client/plan" className="block"><Card>
        <div className={row}>
          <span className="flex items-center gap-3"><Tags aria-hidden
            className="text-accent" /><span className="font-medium">
              {t("plan")}</span></span>
          <ArrowRight aria-hidden size={18} className="rtl:rotate-180" />
        </div></Card></Link>
      <Link href="/client/orders" className="block"><Card>
        <div className={row}>
          <span className="flex items-center gap-3"><Receipt aria-hidden
            className="text-accent" /><span className="font-medium">
              {t("orders")}</span></span>
          <ArrowRight aria-hidden size={18} className="rtl:rotate-180" />
        </div></Card></Link>
    </div>
  </div>;
}
