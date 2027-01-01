// What a client said on one order, read from the records (LEDGER 5dp).
// The host's rulings and the gate's ruler both read it here.
import type { MarketingStore } from "../ports";
import {
  MARKETING_WORD_KINDS, marketingChangeJob, type MarketingChangeAbout,
  type MarketingLinks, type MarketingSaid, type MarketingSaidState,
} from "./order-words-kinds";
import {
  marketingMatterOrder, type MarketingMatterAbout,
} from "./matter-order";

type Read = Pick<MarketingStore, "list">;
type Job = { number: string; order?: string; kind?: string };
type Doc = { jobNumber?: string;
  envelope: { artifact: string; version: number } };

async function links(store: Read, client: string): Promise<MarketingLinks> {
  const actions = await listed<{ id: string; jobNumber?: string }>(store,
    client, "action");
  const docs = await listed<Doc>(store, client, "document");
  const answers = await listed<{ id: string; givenBack?: boolean;
    asItWas?: object }>(store, client, "post-answer");
  type Ref = { artifact: string; version: number };
  const newer = (r: Ref) => docs.some((d) =>
    d.envelope.artifact === r.artifact && d.envelope.version > r.version);
  return {
    changed: (r): MarketingSaidState => {
      const a = answers.find((x) => x.id === r["id"]);
      if (a?.asItWas || a?.givenBack) return "refused";
      const about = (r["about"] ?? {}) as Ref & { returned?: Ref[] };
      const sent = about.returned ?? (about.artifact ? [about] : []);
      return sent.length && sent.every(newer) ? "done" : "open";
    },
    action: (id) => actions.find((a) => a.id === id)?.jobNumber,
    document: (artifact, version) => docs.find((d) =>
      d.envelope.artifact === artifact
      && d.envelope.version === version)?.jobNumber };
}

/** The order a change to a piece or a document is on, for its writer. */
export async function marketingOrderOfChange(store: Read, client: string,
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
  /** The client has more than one order. */
  several: boolean;
  /** The orders over before the matter's date. */
  ended: ReadonlySet<string>;
  /** Something was said on an earlier order of the same chat. */
  rebought: boolean;
  /** The client's words that name no order, for every order of theirs. */
  loose: Loose[] };
type Loose = { kind: string; at: string; text: string;
  state?: MarketingSaidState | undefined };

// a day with no time stands after that (UAE) day's words
const placed = (at: string) =>
  at.length === 10 ? `${at}T19:59:59.999Z` : at;
const byTime = <T extends { at: string }>(all: T[]) =>
  all.sort((a, b) => placed(a.at).localeCompare(placed(b.at)));

async function everything(store: Read, client: string,
  of: string | undefined) {
  const jobs = await listed<Job>(store, client, "job");
  const order = jobs.find((j) => j.number === of)?.order ?? of;
  const mine = new Set(jobs.filter((j) => j.order === order
    || j.number === of).map((j) => j.number));
  const serviceOf = new Map(jobs.map((j) => [j.number, j.kind]));
  const said: MarketingSaid[] = [];
  const all: MarketingSaid[] = [];
  const floors: unknown[] = [];
  const orders = new Set<string>(jobs.flatMap((j) => j.order ?? []));
  const loose: Loose[] = [];
  let older = false;
  const via = await links(store, client);
  for (const [kind, readKind] of Object.entries(MARKETING_WORD_KINDS)) {
    for (const r of await listed<Parameters<typeof readKind>[0]>(store,
      client, kind)) {
      // only this client's own
      if (r["client"] !== undefined && r["client"] !== client) continue;
      const got = readKind(r, via);
      loose.push(...(got.loose ?? []).map((l) =>
        ({ kind, at: l.at, text: l.text, state: l.state })));
      if (got.order) orders.add(got.order);
      const own = mine.has(got.job ?? "");
      for (const t of got.said) {
        const at = t.order ?? got.order
          ?? jobs.find((j) => j.number === got.job)?.order;
        // an earlier order with no id on file: nobody's to be shown
        if (at === "") {
          older = true;
          continue;
        }
        const line = { ...t, order: at,
          service: t.service ?? serviceOf.get(got.job ?? "") };
        if (own || (order !== undefined && at === order)) said.push(line);
        // tied to nothing that has an order: every order reads it
        else if (at === undefined && t.from === "client") {
          loose.push({ kind, at: t.at, text: t.text, state: t.state });
          continue;
        }
        all.push(line);
      }
      if (r["floor"] && got.order === order) floors.push(r["floor"]);
    }
  }
  return { jobs, order, said, all, floors, orders, loose, older };
}

/** Everything said on the order `of`, oldest first. With none named (or
 * a job of none): that of the order `about` tells; of a matter that is the
 * client's `whole`, or of no one order, all of it. */
export async function marketingOrderWords(store: MarketingStore,
  client: string, of: string | undefined, whole = false,
  about: MarketingMatterAbout = {}): Promise<MarketingOrderWords> {
  let got = await everything(store, client, of);
  const job = got.jobs.find((j) => j.number === of);
  // a job opened for no order names none: as where none is given
  let unnamed = of === undefined || (job !== undefined && !job.order);
  let orders = got.orders.size;
  let ended: ReadonlySet<string> = new Set<string>();
  if (unnamed && !whole && orders > 1) {
    const told = await marketingMatterOrder(store, client, got.jobs,
      got.orders, about);
    orders = told.count;
    ended = told.ended;
    if (told.of !== undefined) {
      got = await everything(store, client, told.of);
      unnamed = false;
    }
  }
  const several = orders > 1;
  const rebought = got.older || got.all.some((t) =>
    t.order !== undefined && t.order !== got.order);
  return { order: got.order, floors: got.floors, several, rebought, ended,
    loose: byTime(got.loose),
    said: byTime(unnamed ? got.all : got.said) };
}

const day = (at: string) => at.slice(0, 10) || "no date";

/** One line of what was said, as a ruler reads it. */
export const marketingSaidLine = (t: MarketingSaid): string =>
  `${day(t.at)}, ${t.from === "client" ? "Client" : "Agency"}`
  + `${t.service ? ` (${t.service})` : ""}: ${t.text}`
  + `${t.state ? ` [${t.state}]` : ""}`;

const LOOSE = "The client's words that name no order:";

/** One order's lines, then the newest of the client's that still stands,
 * and every other ask of theirs still open. */
function block(said: readonly MarketingSaid[]): string[] {
  const theirs = said.filter((t) => t.from === "client"
    && t.state !== "refused");
  const last = theirs.at(-1);
  return [...said.map(marketingSaidLine), ...last
    ? [`What stands now: ${marketingSaidLine(last)}`] : [],
  ...theirs.filter((t) => t !== last && t.state === "open")
    .map((t) => `Still open: ${marketingSaidLine(t)}`)];
}

/** All a ruler reads of what was said. Words that name no order stand
 * under their own heading where the client has more than one; `headed`:
 * each order's words under its own. */
export function marketingWordsShown(w: {
  said: readonly MarketingSaid[]; loose: Loose[];
  several: boolean; order?: string | undefined;
  ended?: ReadonlySet<string> }, headed = false): string[] {
  const over = !headed && w.order !== undefined && w.ended?.has(w.order)
    ? ["This order has ended."] : [];
  const said = byTime([...w.said]);
  if (!w.several) {
    return [...over, ...block(byTime([...said, ...w.loose.map((l) =>
      ({ from: "client", text: l.text, at: l.at, state: l.state }))]))];
  }
  const orders = headed ? [...new Set(said.map((t) => t.order!))] : [];
  return [...over, ...headed ? orders.flatMap((o) => [
    `Order ${o}${w.ended?.has(o) ? " (ended)" : ""}:`,
    ...block(said.filter((t) => t.order === o))]) : block(said),
  ...w.loose.length ? [LOOSE, ...w.loose.map((l) =>
    `${day(l.at)}, ${l.kind}: ${l.text}`
    + `${l.state ? ` [${l.state}]` : ""}`)] : []];
}
