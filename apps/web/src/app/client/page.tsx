import { getLocale, getTranslations } from "next-intl/server";
import { BarChart3, Bell, CircleHelp, ListChecks, Receipt, Tags }
  from "lucide-react";
import { Refusal } from "../../components/refusal";
import { Badge, Status, type Tone } from "../../components/app";
import { Tile } from "../../components/client/tile";
import { marketingFigureOfMeasure } from "@payroll/engine/marketing";
import { home as homeOf, orderNow, orders as ordersRoute, type Home,
  type Orders } from "@payroll/marketing-client-api";
import { owedOrders } from "../../lib/home-waits";
import { FigureLine, figureRow } from
  "../../components/client/figure-line";
import { marketingClientLine } from "@payroll/contract";
import { truthOf } from "../../server/data/order-truth";
import { oneThing } from "../../components/client/one-thing";
import { HomeHero } from "../../components/client/home-hero";
import { HomeStatus } from "../../components/client/home-status";
import { OrderTimeline } from "../../components/client/order-timeline";
import { timelineOfClient } from "../../server/data/mine-timeline";
import { range } from "../../lib/format";
import { answerable } from "../../server/answerable";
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
  const { waiting, targets } = r.value;
  const open = r.value.openQuestions > 0
    ? await answerable(seat, r.value.openQuestions) : 0;
  const done = r.value.setup.done;
  const n = (x: number) => count(locale, x);
  const first = r.value.firstName;
  const lang = locale === "ar" ? "ar" : "en";
  const docs = (await siteDocsOf(seat, seat.client))?.canApprove === true
    ? { title: docLine("banner", lang).text,
      action: docLine("banner-action", lang).text } : null;
  const adsShown = await adsShownFor(seat, seat.client);
  const timeline = await timelineOfClient(seat, seat.client);
  const os = await readApi<Orders>(ordersRoute, seat);
  // the API lists the newest order first
  const latest = os.ok ? os.value.orders[0] : null;
  const truth = await truthOf(seat, seat.client,
    os.ok ? os.value.orders : []);
  const payable = (id: string) => truth.get(id)?.payable ?? false;
  const owed = os.ok ? owedOrders(os.value.orders, pay, payable) : [];
  const mine = latest ? truth.get(latest.id) : undefined;
  const at = mine?.step;
  const step = at ? { href: at.href, title: marketingClientLine(
    at.line === "flow" ? `timeline.flow-${at.id}`
      : `order.${at.line}.${at.id}`)[lang] } : null;
  const waitingUs = !!latest && latest.state !== "paid" && !mine?.ended
    && !payable(latest.id);
  const onTiles = waiting + owed.length + (docs ? 1 : 0);
  const one = onTiles === 1 && waiting === 1 ? await oneThing(seat) : null;
  const ps = await getTranslations("me.plan.orderState");
  const now = latest ? orderNow({ payment: latest.state, job: latest.job,
    kinds: [latest.stage], paymentsOn: pay,
    payable: payable(latest.id) }) : null;
  const ao = await getTranslations("app.orders");
  const ord = await getTranslations("me.tier.name");
  const stages = Object.fromEntries(["received", "in-progress",
    "delivered", "closed"].map((k) => [k, ao(`stage.${k}` as never)]));
  if (now?.next === "pay") {
    stages[now.stage] = ps(now.code === "payment-failed"
      ? "payment-failed" : "awaiting-payment");
  }
  const order = latest && now ? { tier: ord.has(latest.tier as never)
    ? ord(latest.tier as never) : latest.tier, stage: now.stage,
  job: latest.job, action: now.next === "pay" ? { label: tOrders("pay"),
    href: `/checkout/${seat.client}?order=${latest.id}` } : null,
  period: range(locale, latest.period.start, latest.period.end) } : null;
  return <div className="app-rise">
    <HomeHero order={order} w={{ hello: t("hello", { name: first }),
      title: t("title"), lead: a("heroLead"), orderTitle: a("orderTitle"),
      stages, open: ao("openJob"), emptyTitle: a("noOrderTitle"),
      emptyLead: a("noOrderLead"), emptyAction: tOrders("seePlan") }} />
    <HomeStatus waiting={waiting} openQuestions={open} docs={docs}
      owed={owed} one={one} client={seat.client} step={step}
      waitingUs={waitingUs} />
    <h2 className="app-t-h2 mb-3 mt-8">{a("places")}</h2>
    <div className="grid items-start gap-3 md:grid-cols-2">
      <Tile href="/client/waiting" Icon={Bell} title={t("waiting")}
        tone={onTiles > 0 ? "alert" : "quiet"}
        badge={<Badge tone={onTiles > 0 ? "warn" : "neutral"}
          className="figure">{n(onTiles)}</Badge>} />
      <Tile href="/client/chat" Icon={CircleHelp}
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
              const read = figureRow(c, locale).read;
              return <li key={c.key}>
                <span className="flex items-center justify-between gap-2">
                  <span className="app-t-small">{m
                    && f.has(`measure.${m}`) ? f(`measure.${m}`)
                    : c.measure}</span>
                  {read ? <Status tone={TONE[c.standing] ?? "neutral"}>
                    {f(`standing.${c.standing}` as never)}</Status>
                    : null}</span>
                <FigureLine facts={c} locale={locale} /></li>;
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
      timeline.value.also] : []].map(({ also: _, order: id, job: _j,
      ended: _e, ...one }) => <OrderTimeline key={one.half ?? "one"}
        {...one} locale={locale} offer={truth.get(id ?? "")?.step
          ?? undefined} payWord={tOrders("pay")} />)
      : <Refusal code={timeline.code} message={timeline.message} />}
  </div>;
}
