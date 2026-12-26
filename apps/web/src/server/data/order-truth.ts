// The one place that knows, for each of a client's orders, what has
// happened, what the checkout would take, and which step the client can
// take now and where. Every screen asks it; none works it out alone.
import { chatRouteOf } from "../../lib/service-chats";
import { stepsToCome } from "../../lib/order-timeline-view";
import { isClientStep, stepOffer, type StepFacts }
  from "../../lib/step-action";
import type { Ended } from "../../lib/ended";
import type { Service } from "../../lib/order-flows";
import { loadServer } from "../load";
import { paymentsOn } from "../flags";
import { signupWorld } from "../signup";
import type * as Node from "../service-timeline-node";
import type { Seat } from "../seat";
import { briefOf } from "./mine-brief";
import { motionCard } from "./mine-motion";
import { timelinesByOrder, type ClientTimeline } from "./mine-timeline";

export type NextStep = { id: string; line: "step" | "auto" | "flow";
  href: string | null };
export type OrderTruth = { ended?: Ended | undefined; payable: boolean;
  step: NextStep | null; timeline?: ClientTimeline };

const CHAT_ID: Record<string, string> = { website: "website",
  social: "organic-social", logo: "logo-identity", ads: "paid-social" };
const chatOf = (service: string) =>
  chatRouteOf(CHAT_ID[service] ?? service) ?? "/client/chat";

const node = () => loadServer<typeof Node>("service-timeline-node.ts");

/** Whether the checkout would take a payment for this order now. */
export async function payableNow(client: string, order: string,
  state: string): Promise<boolean> {
  if (state === "paid" || !paymentsOn()) return false;
  const w = await signupWorld();
  return (await w.flow.payState(client, order)).ok;
}

/** Why the checkout refuses a payment now, and where the client mends
 * it; nothing when it would take one. */
export async function payNeed(seat: Seat, client: string,
  order: string): Promise<{ code: string; href: string | null;
  /** The till's words and the service, for an order that waits. */
  words?: string; service?: string } | undefined> {
  const w = await signupWorld();
  const r = await w.flow.payState(client, order);
  if (r.ok) return undefined;
  const service = (await w.book.order(client, order))?.service;
  if (r.code === "order-waits" && service) {
    return { code: r.code, href: null, service,
      words: (r as { message?: string }).message ?? "" };
  }
  if (r.code !== "list-not-complete") {
    return { code: r.code, href: null };
  }
  const brief = service === "website" ? await briefOf(seat, client) : null;
  return { code: r.code,
    href: brief?.ok && brief.value.state === "ready" ? "/client/brief"
      : chatOf(service ?? "website") };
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
  const payable = await payableNow(client, id, state);
  if (!t || t.ended || state === "refunded") {
    return { ended: t?.ended, payable, step: null,
      ...(t ? { timeline: t } : {}) };
  }
  const next = stepsToCome(t.entries, t)[0];
  if (!next || !t.service || !isClientStep(next.id)) {
    return { payable, step: null, timeline: t };
  }
  const facts = await factsOf(seat, client, t, t.service, next.id,
    payable);
  return { payable, timeline: t, step: { id: next.id, line: next.line,
    href: stepOffer(next.id, facts) } };
}

/** The truth of each listed order, by id. */
export async function truthOf(seat: Seat, client: string,
  orders: readonly { id: string; state: string }[]):
Promise<Map<string, OrderTruth>> {
  const lines = await timelinesByOrder(seat, client,
    orders.map((o) => o.id));
  const out = new Map<string, OrderTruth>();
  for (const o of orders) {
    out.set(o.id, await truthOfOne(seat, client, o.id, o.state,
      lines.get(o.id)));
  }
  return out;
}
