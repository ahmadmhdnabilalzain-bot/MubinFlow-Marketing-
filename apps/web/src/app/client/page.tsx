import { getLocale, getTranslations } from "next-intl/server";
import { BarChart3, Bell, CircleHelp, ListChecks, Receipt, Tags }
  from "lucide-react";
import { Refusal } from "../../components/refusal";
import { Badge, Status, type Tone } from "../../components/app";
import { Tile } from "../../components/client/tile";
import { marketingFigureOfMeasure } from "@payroll/engine/marketing";
import { home as homeOf, orders as ordersRoute, type Home,
  type Orders } from "@payroll/marketing-client-api";
import { HomeHero } from "../../components/client/home-hero";
import { HomeStatus } from "../../components/client/home-status";
import { OrderTimeline } from "../../components/client/order-timeline";
import { timelineOfClient } from "../../server/data/mine-timeline";
import { day } from "../../lib/format";
import { readApi } from "../../server/api-call";
import { requireClientPerson } from "../../server/seat";
import { paymentsOn } from "../../server/flags";
import { count } from "../../lib/format";
import { isLocale } from "../../i18n/config";
import { adsShownFor } from "../../server/ads-figures";
import { siteDocsOf } from "../../server/client-docs";
import { docLine } from "../../components/client/doc-words";

const TONE: Record<string, Tone> = { ahead: "ok", "on-the-path": "ok",
  behind: "warn", "not-read": "neutral" };

export default async function ClientHome() {
  const seat = await requireClientPerson();
  const t = await getTranslations("me.home");
  const a = await getTranslations("app.home");
  const tOrders = await getTranslations("me.orders");
  const pay = paymentsOn();
  const f = await getTranslations("me.figures");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const r = await readApi<Home>(homeOf, seat);
  if (!r.ok) return <Refusal code={r.code} message={r.message} />;
  const { waiting, openQuestions: open, targets } = r.value;
  const done = r.value.setup.done;
  const n = (x: number) => count(locale, x);
  const first = r.value.firstName;
<<<<<<< HEAD
=======
  const docs = (await siteDocsOf(seat, seat.client))?.canApprove === true;
  const needs = docs || waiting + open > 0;
>>>>>>> origin/claude/w-client-approve-docs
  const adsShown = await adsShownFor(seat, seat.client);
  const timeline = await timelineOfClient(seat, seat.client);
  const os = await readApi<Orders>(ordersRoute, seat);
  const latest = os.ok ? os.value.orders[os.value.orders.length - 1] : null;
  const ao = await getTranslations("app.orders");
  const ord = await getTranslations("me.tier.name");
  const stages = Object.fromEntries(["received", "in-progress",
    "delivered", "closed"].map((k) => [k, ao(`stage.${k}` as never)]));
  const order = latest ? { tier: ord.has(latest.tier as never)
    ? ord(latest.tier as never) : latest.tier, stage: latest.stage,
  job: latest.job, period: `${day(locale, latest.period.start)} → `
    + day(locale, latest.period.end) } : null;
  return <div className="app-rise">
    <HomeHero order={order} w={{ hello: t("hello", { name: first }),
      title: t("title"), lead: a("heroLead"), orderTitle: a("orderTitle"),
      stages, open: ao("openJob"), emptyTitle: a("noOrderTitle"),
      emptyLead: a("noOrderLead"), emptyAction: tOrders("seePlan") }} />
<<<<<<< HEAD
    <HomeStatus waiting={waiting} openQuestions={open} />
=======
    <Card className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center
      sm:justify-between" data-testid="home-status"
    data-state={needs ? "needs" : "clear"}>
      <div className="flex min-w-0 items-start gap-3.5">
        <span aria-hidden className={"grid size-10 shrink-0 place-items-center "
          + "rounded-full " + (needs ? "bg-app-warn-wash text-app-warn"
            : "bg-app-ok-wash text-app-ok")}>
          {needs ? <Bell size={20} strokeWidth={1.75} />
            : <CheckCircle2 size={20} strokeWidth={1.75} />}</span>
        <div className="min-w-0">
          <h2 className="app-t-h3">{docs
            ? docLine("banner", locale === "ar" ? "ar" : "en").text
            : needs ? a("needsTitle") : a("clearTitle")}</h2>
          <p className="app-t-small mt-0.5">{needs ? a("needsLead")
            : a("clearLead")}</p>
        </div>
      </div>
      {needs ? <Button asChild className="w-full shrink-0 sm:w-auto">
        <Link href={docs ? "/client/documents"
          : waiting > 0 ? "/client/waiting" : "/client/setup"}>
          {docs ? docLine("banner-action",
            locale === "ar" ? "ar" : "en").text : a("needsAction")}
          <ArrowRight size={16} aria-hidden className="app-dir" /></Link>
      </Button> : null}
    </Card>
>>>>>>> origin/claude/w-client-approve-docs
    <h2 className="app-t-h2 mb-3 mt-8">{a("places")}</h2>
    <div className="grid items-start gap-3 md:grid-cols-2">
      <Tile href="/client/waiting" Icon={Bell} title={t("waiting")}
        tone={waiting > 0 ? "alert" : "quiet"}
        badge={<Badge tone={waiting > 0 ? "warn" : "neutral"}
          className="figure">{n(waiting)}</Badge>} />
      <Tile href="/client/questions" Icon={CircleHelp}
        title={t("questions")} tone={open > 0 ? "alert" : "quiet"}
        badge={<Badge tone={open > 0 ? "warn" : "neutral"}
          data-testid="questions-count" className="figure">{n(open)}</Badge>}
      />
      <Tile href="/client/setup" Icon={ListChecks} title={t("setup")}
        badge={<Badge tone={done === 6 ? "ok" : "warn"}
          className="figure" dir="ltr">{`${n(done)} / ${n(6)}`}</Badge>} />
      <Tile href="/client/figures" Icon={BarChart3} title={t("figures")}>
        {targets.length > 0
          ? <ul className="m-0 mt-3 grid list-none gap-2.5 p-0 pt-3
            shadow-[0_-1px_0_var(--app-line)]">
            {targets.map((c) => {
              const m = marketingFigureOfMeasure(c.measure);
              return <li key={c.key}
                className="flex items-center justify-between gap-2">
                <span className="app-t-small">{m && f.has(`measure.${m}`)
                  ? f(`measure.${m}`) : c.measure}</span>
                <Status tone={TONE[c.standing] ?? "neutral"}>
                  {f(`standing.${c.standing}` as never)}</Status></li>;
            })}</ul> : null}
      </Tile>
      {adsShown ? <Tile href="/client/ads-figures" Icon={BarChart3}
        title={t("adsFigures")} /> : null}
      <Tile href="/client/plan" Icon={Tags}
        title={t(pay ? "plan" : "planFree")} />
      <Tile href="/client/orders" Icon={Receipt}
        title={t(pay ? "orders" : "ordersFree")} />
    </div>
    {timeline.ok ? [timeline.value, ...timeline.value.also ? [
      timeline.value.also] : []].map(({ also: _, ...one }) =>
      <OrderTimeline key={one.half ?? "one"} {...one} locale={locale} />)
      : <Refusal code={timeline.code} message={timeline.message} />}
  </div>;
}
