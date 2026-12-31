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

requireOrderWords();

type Host = Pick<ProdHost, "ports" | "time">;
type Said = { from: string; text: string; at: string };
type Chat = { order?: string; jobNumber?: string; turns: Said[];
  floor?: unknown };
const CHATS = ["intake-chat", "adjust-chat", "concept-chat", "scene-chat"];

async function listed<T>(h: Host, client: string, kind: string):
Promise<T[]> {
  const got = await h.ports.store.list(client, kind as never);
  if (!got.ok) throw new Error(`the client's words: ${got.message}`);
  return got.records.map((r) => r.record as T);
}

/** The brief and words of one order; `of` is its id or one of its job
 * numbers. With no word of the client there is nothing to rule on. */
async function read(h: Host, client: string, of: string) {
  const jobs = await listed<{ number: string; order?: string }>(h, client,
    "job");
  const order = jobs.find((j) => j.number === of)?.order ?? of;
  const mine = new Set(jobs.filter((j) => j.order === order)
    .map((j) => j.number));
  const chats: Chat[] = [];
  for (const kind of CHATS) {
    chats.push(...(await listed<Chat>(h, client, kind)).filter((c) =>
      c.order === order || mine.has(c.jobNumber ?? "")));
  }
  const turns = chats.flatMap((c) => c.turns)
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
    + JSON.stringify(chats.flatMap((c) => c.floor ? [c.floor] : []));
  return { brief, words: turns.map((t) =>
    `${t.from === "client" ? "Client" : "Agency"}: ${t.text}`) };
}

/** `work()` with this order in hand. */
export const forOrder = <T>(h: Host, client: string, order: string,
  service: string, work: () => T): T =>
  withOrderWords({ client, order, service },
    () => read(h, client, order), work);

// the client and order a call names: two words, or one record holding both
function named([a, b]: unknown[]): [string?, string?] {
  if (typeof a === "string" && typeof b === "string") return [a, b];
  const r = a as { client?: unknown; order?: unknown } | null;
  return typeof r?.client === "string" && typeof r.order === "string"
    ? [r.client, r.order] : [];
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
        return client && order
          ? forOrder(h, client, order, service, () => v.apply(ports, a))
          : v.apply(ports, a);
      }, { [CARRIED]: service })];
    }
    const group = v && Object.getPrototypeOf(v) === Object.prototype;
    return [name, group ? carried(h, v as object, service) : v];
  })) as P;
}
