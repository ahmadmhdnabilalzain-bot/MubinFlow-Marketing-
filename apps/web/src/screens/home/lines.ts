// Every line of the home screen and the approved line it stands on: an
// app message (`msg`) or a client line (`client`). A copywriter may
// give a line new English in words.json; its Arabic then waits for an
// approved line, and the English is held (LEDGER 4me, 4wa).
export type Source = { msg: string } | { client: string };

const msg = (k: string): Source => ({ msg: k });
const client = (k: string): Source => ({ client: k });

const stages = ["received", "in-progress", "delivered", "closed"];
const states = ["awaiting-payment", "payment-failed", "paid"];
const three = (kind: string, title: Source, lead: Source,
  action: Source) => ({ [`next.${kind}.title`]: title,
  [`next.${kind}.lead`]: lead, [`next.${kind}.action`]: action });

export const HOME_LINES: Record<string, Source> = {
  hello: msg("me.home.hello"), title: msg("me.home.title"),
  lead: msg("app.home.heroLead"), orderTitle: msg("app.home.orderTitle"),
  ...Object.fromEntries(stages.map((s) =>
    [`stages.${s}`, msg(`app.orders.stage.${s}`)])),
  ...Object.fromEntries(states.map((s) =>
    [`states.${s}`, msg(`me.plan.orderState.${s}`)])),
  openJob: msg("app.orders.openJob"),
  noOrderTitle: msg("app.home.noOrderTitle"),
  noOrderLead: msg("app.home.noOrderLead"),
  noOrderAction: msg("me.orders.seePlan"), places: msg("app.home.places"),
  waiting: msg("me.home.waiting"), questions: msg("me.home.questions"),
  setup: msg("me.home.setup"), figures: msg("me.home.figures"),
  figuresPeriod: msg("me.figures.span30"),
  figuresTarget: msg("me.figures.target"),
  adsFigures: msg("me.home.adsFigures"), plan: msg("me.home.plan"),
  planFree: msg("me.home.planFree"), orders: msg("me.home.orders"),
  ordersFree: msg("me.home.ordersFree"),
  timelineTitle: client("timeline.title"),
  timelineNext: client("timeline.next"),
  timelineDone: client("timeline.done"), now: client("timeline.now"),
  open: client("timeline.open"), showAll: client("timeline.show-all"),
  ...three("pay", msg("me.plan.orderState.awaiting-payment"),
    client("order.step.payment"), msg("me.orders.pay")),
  ...three("pay-failed", msg("me.plan.orderState.payment-failed"),
    client("order.step.payment"), msg("me.orders.pay")),
  ...three("docs", client("documents.banner"), msg("app.home.needsLead"),
    client("documents.banner-action")),
  ...three("waiting", msg("app.home.needsTitle"),
    msg("app.home.needsLead"), msg("app.home.needsAction")),
  ...three("questions", msg("me.questions.title"),
    msg("me.questions.lead"), msg("me.questions.open")),
  "next.clear.title": msg("app.home.clearTitle"),
  "next.clear.lead": msg("app.home.clearLead"),
};
