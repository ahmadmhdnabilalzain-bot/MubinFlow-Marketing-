// The one place that knows, for each of a client's orders, what has
// happened, what the checkout would take, and which step the client can
// take now and where. Every screen asks it; none works it out alone.
import { servicesOf } from "@payroll/marketing-signup";
import { chatRouteOf, serviceChat, type ServiceChat }
  from "../../lib/service-chats";
import { stepsToCome } from "../../lib/order-timeline-view";
import { owesAnswers, payMend } from "../../lib/pay-mend";
import { isClientStep, stepOffer, type StepFacts }
  from "../../lib/step-action";
import type { Ended } from "../../lib/ended";
import type { Service } from "../../lib/order-flows";
import { loadServer } from "../load";
import { paymentsOn } from "../flags";
import { clientWorld } from "../signup";
import type * as Node from "../service-timeline-node";
import type { Seat } from "../seat";
import { briefOf } from "./mine-brief";
import { motionCard } from "./mine-motion";
import { timelinesByOrder, type ClientTimeline } from "./mine-timeline";

export type NextStep = { id: string; line: "step" | "auto" | "flow";
  href: string | null };
/** What the client still owes before paying, and where to give it. */
export type Answers = { count: number; href: string };
export type OrderTruth = { ended?: Ended | undefined; payable: boolean;
  answers?: Answers | undefined;
  /** The sentence of money held for this order. */
  held?: string | undefined;
  step: NextStep | null; timeline?: ClientTimeline };

const CHAT_ID: Record<string, string> = { website: "website",
  social: "organic-social", logo: "logo-identity", ads: "paid-social" };
const chatOf = (service: string) =>
  chatRouteOf(CHAT_ID[service] ?? service) ?? "/client/chat";

const node = () => loadServer<typeof Node>("service-timeline-node.ts");

/** The services of an order, in the order they were chosen. */
export async function orderServices(client: string, order: string):
  Promise<ServiceChat[]> {
  const o = await (await clientWorld()).book.order(client, order);
  const ids = o ? servicesOf(o) : [];
  return ids.flatMap((id) => {
    const s = serviceChat(CHAT_ID[id] ?? id);
    return s ? [s] : [];
  });
}

/** Whether the checkout would take a payment for this order now. */
export async function payableNow(client: string, order: string,
  state: string): Promise<boolean> {
  if (state === "paid" || !paymentsOn()) return false;
  const w = await clientWorld();
  return (await w.flow.payState(client, order)).ok;
}

/** The sentence kept with money that is held for this order. */
export async function heldWhy(client: string, order: string):
Promise<string | undefined> {
  const w = await clientWorld();
  return (await w.book.order(client, order))?.held?.why;
}

/** Why the checkout refuses a payment now, and where the client mends
 * it; nothing when it would take one. */
<<<<<<< HEAD
export async function payNeed(seat: Seat, client: string,
  order: string): Promise<{ code: string; href: string | null;
  short?: number; why?: string } | undefined> {
  const w = await clientWorld();
||||||| merged common ancestors
export async function payNeed(seat: Seat, client: string,
  order: string): Promise<{ code: string; href: string | null } |
  undefined> {
  const w = await signupWorld();
=======
export async function payNeed(client: string, order: string):
Promise<{ code: string; href: string | null;
  /** The till's words and the service, for an order that waits. */
  words?: string; service?: string } | undefined> {
  const w = await signupWorld();
>>>>>>> origin/claude/w-fourth-join
  const r = await w.flow.payState(client, order);
  if (r.ok) return undefined;
<<<<<<< HEAD
  if (!owesAnswers(r.code)) {
    return { code: r.code, href: null,
      ...(r.code === "paid-waiting" ? { why: r.message } : {}) };
||||||| merged common ancestors
  if (r.code !== "brief-not-confirmed") {
    return { code: r.code, href: null };
=======
  const o = await w.book.order(client, order);
  const service = o?.service ?? o?.orderedServices?.[0];
  if (r.code === "order-waits" && service) {
    return { code: r.code, href: null, service,
      words: (r as { message?: string }).message ?? "" };
>>>>>>> origin/claude/w-fourth-join
  }
<<<<<<< HEAD
  const short = r.short ? { short: r.short } : {};
  // no service named: the client chat, which asks which one (4tz)
  const o = await w.book.order(client, order);
  const service = o?.service ?? o?.orderedServices?.[0] ?? "";
  const brief = service === "website" && r.code === "list-not-complete"
    ? await briefOf(seat, client) : null;
  return { code: r.code, ...short,
    href: brief?.ok && brief.value.state === "ready" ? "/client/brief"
      : payMend(r.code, service, order) };
||||||| merged common ancestors
  const brief = await briefOf(seat, client);
  return { code: r.code,
    href: brief.ok && brief.value.state === "ready" ? "/client/brief"
      : chatOf("website") };
=======
  if (r.code !== "list-not-complete") return { code: r.code, href: null };
  // the list is finished in the chat of the order's own service
  return { code: r.code, href: service ? chatOf(service) : null };
>>>>>>> origin/claude/w-fourth-join
}

async function adsFacts(client: string, order: string) {
  const s = (await (await node()).adsRaw(client, order)).state;
  const plan = (s as { plan?: { id: string } } | undefined)?.plan?.id;
  if (!s || !plan) return null;
  const all = Object.values(s.creatives) as { shownAt?: string;
    status?: string }[];
  const open = all.filter((c) => c.status !== "approved");
  const asked = (s as { moneyAsked?: unknown }).moneyAsked !== undefined;
  return { plan, creativesDue: open.some((c) => c.shownAt),
    moneyDue: asked && !s.money && open.length === 0 };
}

async function factsOf(seat: Seat, client: string, t: ClientTimeline,
  service: Service, step: string, payable: boolean): Promise<StepFacts> {
  const done = new Set(t.entries.map((e) => e.step as string));
  const brief = service === "website" ? await briefOf(seat, client) : null;
  const motion = step === "website-motion-choice" && t.job
    ? await motionCard(seat, client, t.job) : null;
  return { client, job: t.job ?? null, order: t.order, payable,
    briefReady: !!brief?.ok && brief.value.state === "ready",
    chat: chatOf(service),
    conceptsShown: done.has("concepts-shown") && !t.owed,
    motionOpen: !!motion?.ok && motion.value.open
      && motion.value.canChoose,
    approveReady: done.has("ready-for-review") && !t.owed,
    socialShown: done.has("social-shown"),
    ads: service === "ads" && t.order
      ? await adsFacts(client, t.order) : null,
    logo: service === "logo" && t.order
      ? await (await node()).logoStep(client, t.order) : undefined };
}

async function truthOfOne(seat: Seat, client: string, id: string,
  state: string, t: ClientTimeline | undefined): Promise<OrderTruth> {
  const why = await heldWhy(client, id);
  const held = why ? { held: why } : {};
  const payable = await payableNow(client, id, state);
  if (!t || t.ended || state === "refunded") {
    return { ...held, ended: t?.ended, payable, step: null,
      ...(t ? { timeline: t } : {}) };
  }
  const next = stepsToCome(t.entries, t)[0];
  if (!next || !t.service || !isClientStep(next.id)) {
    return { ...held, payable, step: null, timeline: t };
  }
  const facts = await factsOf(seat, client, t, t.service, next.id,
    payable);
  return { ...held, payable, timeline: t, step: { id: next.id, line: next.line,
    href: stepOffer(next.id, facts) } };
}

/** The answers that hold this order's payment, if any. */
export async function answersDue(seat: Seat, client: string,
  order: string, state: string): Promise<Answers | undefined> {
  if (state === "paid" || state === "refunded" || !paymentsOn()) return;
  const need = await payNeed(seat, client, order);
  return need?.href ? { count: need.short ?? 1, href: need.href }
    : undefined;
}

/** The truth of each listed order, by id. */
export async function truthOf(seat: Seat, client: string,
  orders: readonly { id: string; state: string }[]):
Promise<Map<string, OrderTruth>> {
  const lines = await timelinesByOrder(seat, client,
    orders.map((o) => o.id));
  const out = new Map<string, OrderTruth>();
  for (const o of orders) {
    const t = await truthOfOne(seat, client, o.id, o.state,
      lines.get(o.id));
    const answers = t.payable || t.ended ? undefined
      : await answersDue(seat, client, o.id, o.state);
    // the brief's yes is part of answering: no step stands before it
    out.set(o.id, answers ? { ...t, answers, step: null } : t);
  }
  return out;
}
