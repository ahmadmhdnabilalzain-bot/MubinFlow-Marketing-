// What a client said on one order, read from the records (LEDGER 5dp).
// The host's rulings and the gate's ruler both read it here.
import type { MarketingStore } from "../ports";
import {
  MARKETING_WORD_KINDS, marketingChangeJob, type MarketingChangeAbout,
  type MarketingLinks, type MarketingSaid,
} from "./order-words-kinds";

type Read = Pick<MarketingStore, "list">;
type Job = { number: string; order?: string; kind?: string };
type Doc = { jobNumber?: string;
  envelope: { artifact: string; version: number } };

async function links(store: Read, client: string): Promise<MarketingLinks> {
  const actions = await listed<{ id: string; jobNumber?: string }>(store,
    client, "action");
  const docs = await listed<Doc>(store, client, "document");
  return {
    action: (id) => actions.find((a) => a.id === id)?.jobNumber,
    document: (artifact, version) => docs.find((d) =>
      d.envelope.artifact === artifact
      && d.envelope.version === version)?.jobNumber };
}

/** The order a change to a piece or a document is on, for its writer. */
export async function marketingChangeOrder(store: Read, client: string,
  about: MarketingChangeAbout): Promise<string | undefined> {
  const job = marketingChangeJob(about, await links(store, client));
  if (!job) return undefined;
  const jobs = await listed<Job>(store, client, "job");
  return jobs.find((j) => j.number === job)?.order;
}

async function listed<T>(store: Read, client: string, kind: string):
Promise<T[]> {
  const got = await store.list(client, kind as Parameters<Read["list"]>[1]);
  if (!got.ok) throw new Error(`the client's words: ${got.message}`);
  return got.records.map((r) => r.record as T);
}

export type MarketingOrderWords = {
  /** The order: `of` may be one of its job numbers. */
  order: string | undefined; said: MarketingSaid[]; floors: unknown[];
  /** The client's words that name no order, for every order of theirs. */
  loose: { kind: string; at: string; text: string }[] };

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
  const loose: MarketingOrderWords["loose"] = [];
  const via = await links(store, client);
  for (const [kind, readKind] of Object.entries(MARKETING_WORD_KINDS)) {
    for (const r of await listed<Parameters<typeof readKind>[0]>(store,
      client, kind)) {
      // only this client's own
      if (r["client"] !== undefined && r["client"] !== client) continue;
      const got = readKind(r, via);
      loose.push(...(got.loose ?? []).map((l) =>
        ({ kind, at: l.at, text: l.text })));
      if (got.order) orders.add(got.order);
      const own = mine.has(got.job ?? "");
      for (const t of got.said) {
        const line = { ...t,
          service: t.service ?? serviceOf.get(got.job ?? "") };
        all.push(line);
        const at = t.order ?? got.order
          ?? jobs.find((j) => j.number === got.job)?.order;
        if (own || (order !== undefined && at === order)) said.push(line);
        // tied to nothing that has an order: every order reads it
        else if (at === undefined && t.from === "client") {
          loose.push({ kind, at: t.at, text: t.text });
        }
      }
      if (r["floor"] && got.order === order) floors.push(r["floor"]);
    }
  }
  const whole = unnamed && orders.size < 2;
  const picked = whole ? all : said;
  const apart = whole ? loose.filter((l) =>
    !all.some((t) => t.at === l.at && t.text === l.text)) : loose;
  return { order, floors, loose: apart.sort((a, b) =>
    a.at.localeCompare(b.at)),
    said: picked.sort((a, b) => a.at.localeCompare(b.at)) };
}

/** One line of what was said, as a ruler reads it. */
export const marketingSaidLine = (t: MarketingSaid): string =>
  `${t.from === "client" ? "Client" : "Agency"}`
  + `${t.service ? ` (${t.service})` : ""}: ${t.text}`;

const LOOSE = "The client's words that name no order:";

/** All a ruler reads of what was said: the order's, then what names no
 * order, under its own heading. */
export const marketingWordsShown = (w: {
  said: readonly MarketingSaid[];
  loose: MarketingOrderWords["loose"] }): string[] => [
  ...w.said.map(marketingSaidLine),
  ...w.loose.length ? [LOOSE, ...w.loose.map((l) =>
    `${l.at.slice(0, 10) || "no date"}, ${l.kind}: ${l.text}`)] : []];
