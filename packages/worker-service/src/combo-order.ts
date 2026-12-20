// The combined identity-and-website order (LEDGER 4rl, 4rq, 4ro, 4sy):
// one client, one concept, two services. Each service stays an ordinary
// order of its own (the logo order and the website order, each with its
// own steps, rounds and delivery); this joins them. The one concept is
// fixed once and both services take it as their direction; a change
// after that belongs to one service and uses that service's own rounds;
// either half can stand alone, and then it is just its own order. No
// price is held or said here: the owner sets prices at launch (4ro).
// Pure over a records door and the states of the two orders, so a test
// plants every case. Its registration in the host waits.
import { MARKETING_ADJUSTMENT_ROUNDS } from "@payroll/marketing/marketing";
import { MAX_ROUNDS } from "./logo-order";
import type { ServiceRecords } from "./records";
import type { OrderState } from "./types";

export const COMBO = "logo-website";
export type Half = "logo" | "website";
export const HALVES: readonly Half[] = ["logo", "website"];
/** The service each half is, as the sign-up names it. */
export const SERVICE_OF: Readonly<Record<Half, string>> = {
  logo: "logo-identity", website: "website" };
/** Each service keeps its own rounds (4rl): the same two, counted apart. */
export const ROUNDS: Readonly<Record<Half, number>> = {
  logo: MAX_ROUNDS, website: MARKETING_ADJUSTMENT_ROUNDS };

export type ComboConcept = { id: string; headline: string; idea: string;
  said: string; by: { kind: "client"; id: string }; at: string };
export type ComboChange = { half: Half; matter: "taste" | "fact";
  change: string; said: string; by: { kind: "client"; id: string };
  at: string };
/** What is kept for one combined order (the chat files into it). */
export type ComboOrder = { id: string; client: string;
  orders: Partial<Record<Half, string>>; concept?: ComboConcept;
  changes: ComboChange[]; openedAt: string };

const KIND = "combo-order";
const key = (client: string, id: string) => `${client}/${id}`;
export type Refusal = { ok: false; code: string; message: string };
const no = (code: string, message: string): Refusal =>
  ({ ok: false, code, message });

/** The services this order holds, in order. */
export const halvesOf = (c: ComboOrder): Half[] =>
  HALVES.filter((h) => c.orders[h] !== undefined);
/** A half that stands alone is just its own order, nothing joined. */
export const standsAlone = (c: ComboOrder) => halvesOf(c).length === 1;

export async function openCombo(r: ServiceRecords, o: { client: string;
  id: string; orders: Partial<Record<Half, string>>; at: string }):
Promise<{ ok: true; combo: ComboOrder } | Refusal> {
  const held = Object.values(o.orders).filter((x) => x !== undefined);
  // keys join with "/": a client or id holding one would reach another
  // client's records (`c/x` + `k` and `c` + `x/k` are the same key)
  if ([o.client, o.id].some((x) => !x.trim() || x.includes("/"))) {
    return no("bad-id", "a client and an order id are plain names");
  }
  if (held.some((x) => !x.trim()) || new Set(held).size !== held.length) {
    return no("bad-order", "each service has an order of its own");
  }
  if (held.length === 0) return no("no-order", "a combined order holds at "
    + "least one service's order");
  if (await r.get(KIND, key(o.client, o.id))) {
    return no("exists", "this combined order is already open");
  }
  for (const m of await r.list<ComboOrder>(KIND, `${o.client}/`)) {
    const taken = Object.values(m.value.orders).find((x) =>
      held.includes(x));
    if (taken) return no("in-another", "an order belongs to one combined "
      + "order only");
  }
  const combo: ComboOrder = { id: o.id, client: o.client,
    orders: o.orders, changes: [], openedAt: o.at };
  await r.put(KIND, key(o.client, o.id), combo);
  return { ok: true, combo };
}

export const readCombo = (r: ServiceRecords, client: string, id: string) =>
  r.get<ComboOrder>(KIND, key(client, id));

/** The combined order a member order belongs to, if any. */
export async function comboOfOrder(r: ServiceRecords, client: string,
  order: string): Promise<ComboOrder | undefined> {
  const all = await r.list<ComboOrder>(KIND, `${client}/`);
  return all.map((x) => x.value).find((c) =>
    Object.values(c.orders).includes(order));
}

/** The concept a service takes as its direction: the same one for
 * both, or null while the client has not chosen (4rq). */
export const directionFor = (c: ComboOrder, half: Half) =>
  c.orders[half] === undefined ? null : c.concept ?? null;

export const roundsUsed = (c: ComboOrder, half: Half) =>
  c.changes.filter((x) => x.half === half && x.matter === "taste").length;
export const roundsLeft = (c: ComboOrder, half: Half) =>
  Math.max(0, ROUNDS[half] - roundsUsed(c, half));

/** May the client ask this change of this service now? A taste change
 * uses one of that service's rounds; a fact of the client's own never
 * does; the other service's rounds are never touched (4rl). */
export function mayChange(c: ComboOrder, half: Half,
  matter: "taste" | "fact"): { ok: true } | Refusal {
  if (c.orders[half] === undefined) {
    return no("not-held", `this order has no ${half} service`);
  }
  if (c.concept === undefined && !standsAlone(c)) {
    return no("no-concept", "choose the one concept first");
  }
  if (matter === "fact") return { ok: true };
  return roundsLeft(c, half) > 0 ? { ok: true }
    : no("rounds-used", `the ${half} rounds are used`);
}

const PRE = ["intake", "brief-confirm", "payment"];
const MAKING = ["routes", "routes-more", "adjust"];
type Lane = { half: Half; state: OrderState };
const stepOf = (l: Lane) => `${l.half}:${l.state.step}`;
const aheadOf = (l: Lane) => (l.state.ahead ?? []).map((s) =>
  `${l.half}:${s}`);
const allOf = (ls: Lane[]) => ls.flatMap((l) => [stepOf(l), ...aheadOf(l)]);

/** Where the combined order stands, from the state of each order it
 * holds. The client's own first steps come first, in each service; then
 * the one concept, once, for both; then each service runs its own
 * steps. A half that stands alone shows its own state, unchanged. */
export function comboState(c: ComboOrder,
  states: Partial<Record<Half, OrderState>>): OrderState {
  const lanes: Lane[] = halvesOf(c).flatMap((half) => {
    const state = states[half];
    return state ? [{ half, state }] : [];
  });
  if (lanes.length === 1 && standsAlone(c)) return lanes[0]!.state;
  const open = lanes.filter((l) => !l.state.done);
  if (open.length === 0) return { step: "done", done: true };
  const need = c.concept === undefined && lanes.length === 2;
  const lead = open.find((l) => PRE.includes(l.state.step))
    ?? (need ? open.find((l) => l.half === "logo"
      && MAKING.includes(l.state.step)) : undefined);
  if (lead) {
    return { step: stepOf(lead), ahead: [...(need ? ["concept"] : []),
      ...aheadOf(lead), ...allOf(open.filter((l) => l !== lead))] };
  }
  if (need) return { step: "concept", ahead: allOf(open) };
  return { step: stepOf(open[0]!), ahead: [...aheadOf(open[0]!),
    ...allOf(open.slice(1))] };
}

/** The state read from the host's two orders. */
export async function comboNext(r: ServiceRecords,
  read: (service: string, order: string) => Promise<OrderState>,
  client: string, id: string): Promise<OrderState | Refusal> {
  const c = await readCombo(r, client, id);
  if (!c) return no("no-order", "no such combined order");
  const states: Partial<Record<Half, OrderState>> = {};
  for (const h of halvesOf(c)) {
    states[h] = await read(SERVICE_OF[h], c.orders[h]!);
  }
  return comboState(c, states);
}

export type Words = { en: string; ar: string };
/** What the client is told, in English and Arabic: plain, no number of
 * a rule, no price. */
export const comboWords = {
  concept: (): Words => ({
    en: "Your logo and your website share one idea. Choose the concept "
      + "you like: it is used for both.",
    ar: "شعاركم وموقعكم يشتركان في فكرة واحدة. اختاروا المفهوم الذي "
      + "يعجبكم: سنعتمده للاثنين." }),
  fixed: (headline: string): Words => ({
    en: `Your concept is set: ${headline}. Your logo and your website `
      + "both follow it.",
    ar: `تم اعتماد مفهومكم: ${headline}. شعاركم وموقعكم يتبعانه معاً.` }),
  roundsUsed: (half: Half): Words => ({
    en: `The changes for your ${half === "logo" ? "logo" : "website"} are `
      + `used. Your ${half === "logo" ? "website" : "logo"} keeps its `
      + "own changes.",
    ar: `انتهت تعديلات ${half === "logo" ? "الشعار" : "الموقع"}. `
      + `${half === "logo" ? "الموقع" : "الشعار"} يحتفظ بتعديلاته `
      + "الخاصة." }),
};
