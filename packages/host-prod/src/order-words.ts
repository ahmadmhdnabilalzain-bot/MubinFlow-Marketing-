// The order in hand for every ruling on a client's work (LEDGER 5dp):
// that order's brief and the client's own words on it, read from the
// records right before each ruling, for all five services.
import {
  marketingBriefOnFile, marketingHeldAlarm, marketingHeldOver,
  marketingMatterOrder, MarketingOrderAsked, marketingOrderWords,
  marketingWordsShown,
} from "@payroll/marketing/marketing";
import {
  onLostRuling, requireOrderWords, withOrderWords,
} from "../../../tools/lib/order-words-held.mjs";
import { noAnswer } from "../../../tools/lib/seat-silence.mjs";
import type { ProdHost } from "./build";

requireOrderWords();

type Host = Pick<ProdHost, "ports" | "time">;
/** `work()`; where it cannot be done the ruling call is silent, never
 * failed, with one row that closes once it can. */
async function held<T>(h: Host, client: string, subject: string,
  work: () => Promise<T>): Promise<T> {
  let got: T;
  try {
    got = await work();
  } catch (e) {
    if ((e as { noAnswer?: boolean }).noAnswer) throw e;
    const why = (e as Error).message;
    // the matter's own row asks which order: no second row
    if (e instanceof MarketingOrderAsked) throw noAnswer(why);
    await marketingHeldAlarm(h.ports.store, client, subject, "a ruling",
      `${why}. Nothing on it is ruled until this is put right.`,
      h.time.iso(), "run", "operations-manager")
      .catch((x: unknown) => console.error(`[rulings] no row: ${String(x)}`));
    throw noAnswer(why);
  }
  await marketingHeldOver(h.ports.store, client, subject,
    "it can be read", h.time.iso());
  return got;
}

/** The brief and words of one order; `of` is its id or one of its job
 * numbers. With no word of the client there is nothing to rule on. */
const read = (h: Host, client: string, of: string) => held(h, client,
  `ruling held: order ${of} cannot be read`,
  () => orderCase(h, client, of));

async function orderCase(h: Host, client: string, of: string) {
  const got = await marketingOrderWords(h.ports.store, client, of);
  const { order = of, said: turns, floors } = got;
  const subject = `no words for order ${order}`;
  if (!turns.some((t) => t.from === "client")) {
    await marketingHeldAlarm(h.ports.store, client, subject, "a ruling",
      `Order ${order} has no words of the client on file, so nothing on it `
      + "is ruled.", h.time.iso(), "client-words", "account-manager",
      undefined, undefined, undefined, order);
    throw noAnswer(`no ruling: no words of the client on order ${order}`);
  }
  await marketingHeldOver(h.ports.store, client, subject,
    "the words are on file", h.time.iso());
  const brief = await marketingBriefOnFile(h.ports.store, client, order)
    ?? "No signed brief is on file yet. The answers so far: "
    + JSON.stringify(floors);
  // the order file's amendments stand in the one list, by date
  return { brief, words: marketingWordsShown(got),
    merged: (later: typeof got.said) => marketingWordsShown({ ...got,
      said: [...got.said, ...later]
        .sort((a, b) => a.at.localeCompare(b.at)) }) };
}

/** A ruling with no order is our fault, not the client's: one row for
 * the seat and step, to operations, on the operator's own file (our own
 * client where none is set: it is never only logged). */
export function watchLostRulings(h: Host, operator: string | undefined) {
  type At = { role?: string; step?: string; job?: string;
    client?: string; order?: string };
  const seat = (at: At) =>
    `${at.role ?? "a seat"} at ${at.step ?? "no step"}`;
  // with no job, whose it is keeps two clients off one row
  const subject = (at: At) => {
    const whose = at.job ? undefined : at.client ?? at.order;
    return `ruling with no order: ${seat(at)}, job ${at.job ?? "none"}`
      + (whose ? `, ${whose}` : "");
  };
  const say = (e: unknown) =>
    console.error(`[rulings] no row: ${String(e)}`);
  const own = operator ?? "operator-own";
  onLostRuling((at) => {
    const why = `The ruling of ${seat(at)} (job ${at.job ?? "none"}) had `
      + "no order in hand, so it was not made. The work waits.";
    void marketingHeldAlarm(h.ports.store, own, subject(at),
      "a ruling", why, h.time.iso(), "run", "operations-manager")
      .catch(say);
  }, (at) => {
    void marketingHeldOver(h.ports.store, own, subject(at),
      "the order is in hand", h.time.iso()).catch(say);
  });
}

/** The same watch for the app, which holds ports and no host. */
export const watchAppLostRulings = (
  ports: Pick<ProdHost["ports"], "store">, operator: string | undefined) =>
  watchLostRulings(appHost(ports), operator);

/** `work()` with this order in hand. */
export const forOrder = <T>(h: Host, client: string, order: string,
  service: string, work: () => T): T =>
  withOrderWords({ client, order, service },
    () => read(h, client, order), work);

type Chat = { client: string; order: string; service: string };
/** The order of a chat: its job's where it works on one, else that of the
 * client's one chat of the service. */
const chatOrder = (h: Host, client: string,
  of: { job?: string | undefined; service?: string | undefined }) =>
  held(h, client, "ruling held: the chat names no one order",
    () => oneChatOrder(h, client, of));

async function oneChatOrder(h: Host, client: string,
  of: { job?: string | undefined; service?: string | undefined }) {
  if (of.job && !of.job.startsWith("INT-")) return of.job;
  const l = await h.ports.store.list(client, "intake-chat", (c) =>
    !of.service || (c as Chat).service === of.service);
  if (!l.ok) throw new Error(`the client's chat: ${l.message}`);
  const orders = new Set(l.records.map((r) => (r.record as Chat).order));
  const [one, more] = orders;
  if (one && !more) return one;
  // an abandoned checkout's chat, or an ended order's, is no order
  const jobs = await h.ports.store.list(client, "job");
  if (!jobs.ok) throw new Error(`the client's jobs: ${jobs.message}`);
  const told = await marketingMatterOrder(h.ports.store, client,
    jobs.records.map((r) => r.record), orders,
    { service: of.service, on: h.time.iso() });
  if (told.of) return told.of;
  throw new Error(`no ruling: the chat of ${client} names no one order`);
}

/** `work()` inside one chat's talk session: a ruling in it shows the
 * words of that chat's own order. */
export const inChat = <T>(h: Host, client: string,
  of: { job?: string | undefined; service?: string | undefined },
  work: () => T): T => withOrderWords(
  { client, order: of.job ?? "", service: of.service ?? "" },
  async () => read(h, client, await chatOrder(h, client, of)), work);

/** The same frame for the app, which holds ports and no host. */
export const inAppChat = <T>(ports: Pick<ProdHost["ports"], "store">,
  client: string,
  of: { job?: string | undefined; service?: string | undefined },
  work: () => T): T => inChat(appHost(ports), client, of, work);

const appHost = (ports: Pick<ProdHost["ports"], "store">): Host => ({
  ports: ports as ProdHost["ports"],
  time: { iso: () => new Date().toISOString() } as ProdHost["time"] });

// ports whose calls name no order, each with why
const NO_ORDER_PORTS: Record<string, string> = {
  orders: "lists the client's orders",
  readAll: "reads the comments of the whole account",
  mediaPrint: "its second word is a file",
};

// the client and order a call names, in any of the shapes ports take
function named([a, b]: unknown[]):
[string | undefined, string | undefined] {
  const of = (v: unknown) => (v ?? {}) as Record<string, unknown>;
  const word = (...v: unknown[]) =>
    v.find((x): x is string => typeof x === "string");
  return [word(a, of(a)["client"]), word(b, of(b)["order"],
    of(b)["orderId"], of(b)["jobNumber"], of(a)["order"],
    of(a)["orderId"], of(a)["jobNumber"])];
}

/** On every call that takes its order in hand, for the wiring's test. */
export const CARRIED = Symbol.for("mf.carried");

/** `ports` with every call that names a client and an order made with
 * that order in hand; groups of ports within are carried too. */
export function carried<P extends object>(h: Host, ports: P,
  service: string): P {
  return Object.fromEntries(Object.entries(ports).map(([name, v]) => {
    if (typeof v === "function") {
      return [name, Object.assign((...a: unknown[]) => {
        const [client, order] = named(a);
        if (NO_ORDER_PORTS[name]) return v.apply(ports, a);
        if (client && order) {
          return forOrder(h, client, order, service,
            () => v.apply(ports, a));
        }
        // a new shape is found by the tests, not passed by in silence
        if (process.env["NODE_ENV"] === "test") {
          throw new Error(`port ${name}: the call names no client and order`);
        }
        return v.apply(ports, a);
      }, { [CARRIED]: service })];
    }
    const group = v && Object.getPrototypeOf(v) === Object.prototype;
    return [name, group ? carried(h, v as object, service) : v];
  })) as P;
}
