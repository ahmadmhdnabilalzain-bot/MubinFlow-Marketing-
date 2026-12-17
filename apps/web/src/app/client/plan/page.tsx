import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { Check } from "lucide-react";
import { Refusal } from "../../../components/refusal";
import { lineNamer } from "../../../lib/line-text";
import { PricedLines } from "../../../components/client/priced";
import { Backdrop } from "../../../components/ui/art";
import { Badge } from "../../../components/ui/badge";
import { Card } from "../../../components/ui/card";
import { ScreenHero } from "../../../components/ui/hero";
import { OrderViz } from "../../../components/client/order-viz";
import { Money } from "../../../components/ui/money";
import { offeredTiers, moneyOf } from "../../../server/data/mine-money";
import { requireClientPerson } from "../../../server/seat";
import { isLocale } from "../../../i18n/config";
import { day } from "../../../lib/format";
import { pageTitle } from "../../../lib/page-title";

export const generateMetadata = pageTitle("clientPlan");

export default async function Plan() {
  const seat = await requireClientPerson();
  const t = await getTranslations("me.plan");
  const n = await getTranslations("me.tier.name");
  const o = await getTranslations("me.orders");
  const tt = await getTranslations("me.tier");
  const nameLine = await lineNamer();
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const [tiers, money] = await Promise.all([
    offeredTiers(seat, seat.client), moneyOf(seat, seat.client)]);
  if (!tiers.ok) return <Refusal code={tiers.code} message={tiers.message} />;
  if (!money.ok) return <Refusal code={money.code} message={money.message} />;
  const today = new Date().toISOString().slice(0, 10);
  const mine = money.value.orders.filter((o) => o.tier !== "study");
  const order = mine.find((o) => today >= o.period.start
    && today <= o.period.end) ?? mine[0];
  const name = (x: string) => n.has(x as never) ? n(x as never) : x;
  return <div className="stagger">
    <ScreenHero art="ledger" title={t("title")} lead={t("lead")}>
      {order ? <div className="flex flex-wrap items-center gap-3">
        <Badge tone={order.state === "paid" ? "accent" : "warn"}>
          {t(`orderState.${order.state}` as never)}</Badge>
        <span className="display text-2xl">{name(order.tier)}</span>
      </div> : null}
    </ScreenHero>
    <Card deep data-testid="chosen"><Backdrop pane />
      {order ? <div className="grid grid-cols-1 gap-8 md:grid-cols-[1fr_1.2fr]
        md:items-start">
        <div className="min-w-0">
          <p className="text-deep-mute">
            {t("chosen", { period: `${day(locale, order.period.start)} → `
              + day(locale, order.period.end) })}</p>
          <div className="mt-2 text-deep-ink">
            <Money l={locale} amount={(order.grossFils
              - (order.creditFils ?? 0)) / 100} size="xxl" />
          </div>
          {order.state !== "paid" ? <Link href={`/checkout/${seat.client}`}
            className={"press mt-6 flex min-h-14 items-center "
              + "justify-center rounded-2xl bg-deep-glow px-6 text-base "
              + "font-semibold text-deep sm:inline-flex"}
            data-testid="plan-pay">{o("pay")}</Link> : null}
          <div className="mt-8"><OrderViz lines={order.lines}
            state={order.state} month={order.month} /></div>
        </div>
        <details className="min-w-0 rounded-2xl bg-card p-5 text-ink
          shadow-xl shadow-deep/40">
          <summary className={"flex min-h-11 cursor-pointer items-center "
            + "justify-between font-semibold"}>{tt("lines")}
            <span aria-hidden className="text-ink-3">+</span></summary>
          <div className="mt-3"><PricedLines s={order} /></div></details>
      </div> : <p className="text-deep-mute">{t("notChosen")}{" "}
        <Link href="/client/waiting" className="font-semibold
          text-deep-glow underline underline-offset-4">
          {t("choose")}</Link></p>}
    </Card>
    <h2 className="display mb-1 mt-12 text-2xl">{t("offered")}</h2>
    {!tiers.value || tiers.value.tiers.length === 0
      ? <Card className="mt-3 text-ink-2">{t("none")}</Card>
      : <div className="mt-3 grid gap-4">
        <p className="text-xs text-ink-3">
          {t("version", { n: tiers.value.version })}</p>
        <div className={"-mx-4 flex snap-x snap-mandatory gap-4 "
          + "overflow-x-auto px-4 pb-3 lg:mx-0 lg:grid lg:grid-cols-3 "
          + "lg:overflow-visible lg:px-0"}>
          {tiers.value.tiers.map((x) => {
            const mine = order?.tier === x.tier;
            return <Card key={x.tier} data-testid={`tier-${x.tier}`}
              deep={mine} className={"min-w-[82%] snap-center "
                + "sm:min-w-[22rem] lg:min-w-0"}>
              <div className="flex items-center justify-between gap-2">
                <h3 className="display text-xl">{name(x.tier)}</h3>
                {mine ? <Badge tone="accent"><Check size={12}
                  aria-hidden />{t("yours")}</Badge> : null}
              </div>
              <p className="mt-4 flex flex-wrap items-baseline gap-x-2">
                <Money l={locale} amount={x.grossFils / 100} size="xxl" />
              </p>
              <p className={"mb-4 text-sm " + (mine ? "text-deep-mute"
                : "text-ink-2")}>{t("perPackage")}</p>
              <ul className="mb-4 grid gap-1.5 text-sm">
                {x.lines.map((l, i) => <li key={i} className={
                  "flex items-start gap-2"}><Check size={14} aria-hidden
                  className={"mt-1 shrink-0 " + (mine ? "text-deep-glow"
                    : "text-ink-3")} />
                <span dir="auto">{nameLine(l.description)}</span></li>)}
              </ul>
              <details className={mine ? "text-deep-ink" : ""}>
                <summary className={"flex min-h-11 cursor-pointer "
                  + "items-center text-sm font-semibold"}>
                  {tt("lines")}</summary>
                <div className={mine ? "rounded-2xl bg-card p-4 text-ink"
                  : ""}><PricedLines s={x} /></div></details></Card>;
          })}
        </div></div>}
  </div>;
}
