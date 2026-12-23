// The home screen's loader: it reads what the home page has always read
// (and the figures behind each standing) and fills the view's props.
import { orders as ordersRoute, reports, type Home,
  type Orders, type Reports } from "@payroll/marketing-client-api";
import { getTranslations } from "next-intl/server";
import type { Locale } from "../../i18n/config";
import { count, day } from "../../lib/format";
import { HOME_LINES, type Source } from "../../screens/home/lines";
import over from "../../screens/home/words.json";
import type { HomeProps, HomeTimeline, HomeWords }
  from "../../screens/home/props";
import { adsShownFor } from "../ads-figures";
import { answerable } from "../answerable";
import { readApi } from "../api-call";
import { siteDocsOf } from "../client-docs";
import { paymentsOn } from "../flags";
import { timelineOfClient, type ClientTimeline }
  from "../data/mine-timeline";
import type { requireClientPerson } from "../seat";

type Seat = Awaited<ReturnType<typeof requireClientPerson>>;
import { figuresOf, nextOf, orderOf } from "./home-facts";
import { homePicture } from "./home-picture";
import { timelineRows } from "./home-timeline";
import { linesOf, type Lines } from "./words";

const STAGES = ["received", "in-progress", "delivered", "closed"] as const;
const STATES = ["awaiting-payment", "payment-failed", "paid"] as const;

function wordsOf(L: Lines, pay: boolean, name: string): HomeWords {
  const many = <K extends string>(p: string, ks: readonly K[]) =>
    Object.fromEntries(ks.map((k) => [k, L(`${p}.${k}`)])) as
    Record<K, ReturnType<Lines>>;
  return { hello: L("hello", { name }), title: L("title"),
    lead: L("lead"), orderTitle: L("orderTitle"),
    stages: many("stages", STAGES), states: many("states", STATES),
    openJob: L("openJob"), noOrderTitle: L("noOrderTitle"),
    noOrderLead: L("noOrderLead"), noOrderAction: L("noOrderAction"),
    places: L("places"), waiting: L("waiting"), questions: L("questions"),
    setup: L("setup"), figures: L("figures"),
    figuresPeriod: L("figuresPeriod"), figuresTarget: L("figuresTarget"),
    adsFigures: L("adsFigures"), plan: L(pay ? "plan" : "planFree"),
    orders: L(pay ? "orders" : "ordersFree"),
    timelineNext: L("timelineNext"), timelineDone: L("timelineDone"),
    now: L("now"), open: L("open"), showAll: L("showAll") };
}

/** Lines named by the data itself: measures, platforms, standings. */
function dataTable(r: Reports | null): Record<string, Source> {
  const ids = (r?.targets ?? []).flatMap((c) => [
    `measure.${c.measure}`, `platform.${c.platform}`,
    `standing.${c.standing}`]);
  return Object.fromEntries(ids.map((id) => [id,
    { msg: `me.figures.${id}` }]));
}

async function figureLines(r: Reports | null, l: Locale) {
  const D = await linesOf(dataTable(r), {}, l);
  return figuresOf(r, l, (m) => D(`measure.${m}`),
    (p) => D(`platform.${p}`), (s) => D(`standing.${s}`));
}

async function timelines(seat: Seat, l: Locale, L: Lines) {
  const t = await timelineOfClient(seat, seat.client);
  if (!t.ok) {
    return { list: [] as HomeTimeline[],
      error: { code: t.code, message: t.message } };
  }
  const both: ClientTimeline[] = [t.value, ...t.value.also
    ? [t.value.also] : []];
  const list = await Promise.all(both.map(({ also: _, ...one }) =>
    timelineRows(one, l, one.half ? null : L("timelineTitle"))));
  return { list, error: null };
}

async function latestOrder(seat: Seat, l: Locale) {
  const os = await readApi<Orders>(ordersRoute, seat);
  const o = os.ok ? os.value.orders.at(-1) ?? null : null;
  const tier = await getTranslations("me.tier.name");
  return { o, name: (t: string) => tier.has(t as never)
    ? tier(t as never) : t,
  period: o ? `${day(l, o.period.start)} → ${day(l, o.period.end)}` : "" };
}

async function facts(seat: Seat, h: Home) {
  const open = h.openQuestions > 0
    ? await answerable(seat, h.openQuestions) : 0;
  const docs = (await siteDocsOf(seat, seat.client))?.canApprove === true;
  return { docs, waiting: h.waiting, questions: open };
}

export async function homeProps(seat: Seat, h: Home, l: Locale):
  Promise<HomeProps> {
  const pay = paymentsOn();
  const L = await linesOf(HOME_LINES, over, l);
  const [open, { o, name, period }, fig, t, picture, ads] =
    await Promise.all([facts(seat, h), latestOrder(seat, l),
      readApi<Reports>(reports, seat, { span: "30" }),
      timelines(seat, l, L), homePicture(seat),
      adsShownFor(seat, seat.client)]);
  const n = (x: number) => count(l, x);
  return { words: wordsOf(L, pay, h.firstName),
    order: orderOf(o, pay, name, period),
    next: nextOf(o, pay, seat.client, open, L),
    counts: { waiting: h.waiting, questions: open.questions,
      setupDone: h.setup.done, setupOf: h.setup.of },
    shown: { waiting: n(h.waiting), questions: n(open.questions),
      setup: `${n(h.setup.done)} / ${n(h.setup.of)}` },
    figures: await figureLines(fig.ok ? fig.value : null, l),
    adsShown: !!ads, pay, picture,
    links: { job: o?.job ? `/client/job/${o.job}` : null,
      newOrder: "/client/plan", waiting: "/client/waiting",
      chat: "/client/chat", setup: "/client/setup",
      figures: "/client/figures", adsFigures: "/client/ads-figures",
      plan: "/client/plan", orders: "/client/orders" },
    timelines: t.list, timelineError: t.error };
}

