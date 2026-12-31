// What a client said on one order, read from the records (LEDGER 5dp).
// The host's rulings and the gate's ruler both read it here.
import type { MarketingStore } from "../ports";
import {
  MARKETING_WORD_KINDS, type MarketingSaid,
} from "./order-words-kinds";

type Read = Pick<MarketingStore, "list">;
type Job = { number: string; order?: string; kind?: string };

async function listed<T>(store: Read, client: string, kind: string):
Promise<T[]> {
  const got = await store.list(client, kind as never);
  if (!got.ok) throw new Error(`the client's words: ${got.message}`);
  return got.records.map((r) => r.record as T);
}

export type MarketingOrderWords = {
  /** The order: `of` may be one of its job numbers. */
  order: string | undefined; said: MarketingSaid[]; floors: unknown[] };

/** Everything said on the order `of`, oldest first. With no order named
 * (or a job of none), all of it only where the client has at most one. */
export async function marketingOrderWords(store: Read, client: string,
  of: string | undefined): Promise<MarketingOrderWords> {
  const jobs = await listed<Job>(store, client, "job");
  const job = jobs.find((j) => j.number === of);
  const order = job?.order ?? of;
  // a job opened for no order names none: as where none is given
  const unnamed = of === undefined || (job !== undefined && !job.order);
  const mine = new Set(jobs.filter((j) => j.order === order
    || j.number === of).map((j) => j.number));
  const serviceOf = new Map(jobs.map((j) => [j.number, j.kind]));
  const said: MarketingSaid[] = [];
  const floors: unknown[] = [];
  const orders = new Set<string>(jobs.flatMap((j) => j.order ?? []));
  const all: MarketingSaid[] = [];
  for (const [kind, readKind] of Object.entries(MARKETING_WORD_KINDS)) {
    for (const r of await listed<Parameters<typeof readKind>[0]>(store,
      client, kind)) {
      // only this client's own
      if (r["client"] !== undefined && r["client"] !== client) continue;
      const got = readKind(r);
      if (got.order) orders.add(got.order);
      const own = mine.has(got.job ?? "");
      for (const t of got.said) {
        const line = { ...t,
          service: t.service ?? serviceOf.get(got.job ?? "") };
        all.push(line);
        const at = t.order ?? got.order;
        if (own || (order !== undefined && at === order)) said.push(line);
      }
      if (r["floor"] && got.order === order) floors.push(r["floor"]);
    }
  }
  const picked = unnamed && orders.size < 2 ? all : said;
  return { order, floors,
    said: picked.sort((a, b) => a.at.localeCompare(b.at)) };
}

/** One line of what was said, as a ruler reads it. */
export const marketingSaidLine = (t: MarketingSaid): string =>
  `${t.from === "client" ? "Client" : "Agency"}`
  + `${t.service ? ` (${t.service})` : ""}: ${t.text}`;
