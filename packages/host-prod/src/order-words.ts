// The order in hand for every ruling on a client's work (LEDGER 5dp):
// that order's brief and the client's own words on it, read from the
// records right before each ruling, for all five services.
import {
  marketingBriefOnFile, marketingHeldAlarm, marketingHeldOver,
} from "@payroll/marketing/marketing";
import {
  requireOrderWords, withOrderWords,
} from "../../../tools/lib/ruling-case.mjs";
import type { ProdHost } from "./build";
import { WORDS, type Kind } from "./order-words-kinds";

requireOrderWords();

type Host = Pick<ProdHost, "ports" | "time">;
async function listed<T>(h: Host, client: string, kind: string):
Promise<T[]> {
  const got = await h.ports.store.list(client, kind as never);
  if (!got.ok) throw new Error(`the client's words: ${got.message}`);
  return got.records.map((r) => r.record as T);
}

/** The brief and words of one order; `of` is its id or one of its job
 * numbers. With no word of the client there is nothing to rule on. */
async function read(h: Host, client: string, of: string) {
  const jobs = await listed<
    { number: string; order?: string; kind?: string }>(h, client, "job");
  const order = jobs.find((j) => j.number === of)?.order ?? of;
  const mine = new Set(jobs.filter((j) => j.order === order)
    .map((j) => j.number));
  const kept: Kind[] = [];
  const floors: unknown[] = [];
  for (const [kind, readKind] of Object.entries(WORDS)) {
    for (const r of await listed<Parameters<typeof readKind>[0]>(h, client,
      kind)) {
      const got = readKind(r);
      if (got.order !== order && !mine.has(got.job ?? "")) continue;
      kept.push(got);
      if (r["floor"]) floors.push(r["floor"]);
    }
  }
  // a job's chat says its service by the job
  const serviceOf = new Map(jobs.map((j) => [j.number, j.kind]));
  const turns = kept.flatMap((k) => k.said.map((t) => ({ ...t,
    service: t.service ?? serviceOf.get(k.job ?? "") })))
    .sort((a, b) => a.at.localeCompare(b.at));
  const subject = `no words for order ${order}`;
  if (!turns.some((t) => t.from === "client")) {
    await marketingHeldAlarm(h.ports.store, client, subject, "a ruling",
      `Order ${order} has no words of the client on file, so nothing on it `
      + "is ruled.", h.time.iso(), "client-words", "account-manager",
      undefined, undefined, undefined, order);
    throw new Error(`no ruling: no words of the client on order ${order}`);
  }
  await marketingHeldOver(h.ports.store, client, subject,
    "the words are on file", h.time.iso());
  const brief = await marketingBriefOnFile(h.ports.store, client, order)
    ?? "No signed brief is on file yet. The answers so far: "
    + JSON.stringify(floors);
  return { brief, words: turns.map((t) =>
    `${t.from === "client" ? "Client" : "Agency"}`
    + `${t.service ? ` (${t.service})` : ""}: ${t.text}`) };
}

/** `work()` with this order in hand. */
export const forOrder = <T>(h: Host, client: string, order: string,
  service: string, work: () => T): T =>
  withOrderWords({ client, order, service },
    () => read(h, client, order), work);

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
