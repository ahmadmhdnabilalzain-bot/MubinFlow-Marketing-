// A website order keeps its own read-back on the order file (the seat's
// facts are diffed against the signed brief, tools/lib/read-back.mjs).
// The runner makes that page and records the client's confirmation with
// the same two functions the team's command uses.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { REPO } from "./model-ask";
import { writeAtomic } from "./runner-orders";

export type Seat = (a: { seat: string; system: string; task: string;
  actions: string[] }) => Promise<{ text: string }>;
type Page = { en: string; ar: string };
type Added = { readBack?: { status?: string } | undefined;
  readBackTalk?: unknown;
  clientQueue?: unknown };
type Order = { intake?: { kind?: string; file?: string }; client: string;
  amendments?: Amendment[] };
type Amendment = { date: string; by: string; said: string;
  changes: object[]; from?: string };
/** Runs a write of the order file under its lock. */
export type Under = <T>(fn: () => T) => Promise<T>;
type Lib = {
  readBack: (o: Order, d: { ask: Seat;
    hold?: (talk: unknown) => unknown }) => Promise<{ problems?: string[];
    order: Order; readBack: { status: string; summary: Page } }>;
  confirmReadBack: (o: Order, typed: string, by: string,
    isWord: () => boolean) => { problems?: string[]; order: Order } };

const lib = () => import(pathToFileURL(path.join(REPO,
  "tools/lib/read-back.mjs")).href) as Promise<Lib>;

/** The order file, when this order is the one on a signed chat. */
function fileOf(dir: string, client: string): { file: string;
  order: Order } | null {
  const file = path.join(dir, client, "order.json");
  if (!fs.existsSync(file)) return null;
  const order = JSON.parse(fs.readFileSync(file, "utf8")) as Order;
  return order.intake?.kind === "chat" ? { file, order } : null;
}
const write = (file: string, order: Order) =>
  writeAtomic(file, JSON.stringify(order, null, 2));

/** The order's brief takes what its client corrected, as an amendment in
 * their own words, each one once; the seat restates every amendment. */
function amend(order: Order, client: string, said: string[], at: string):
Order {
  const had = order.amendments ?? [];
  const done = had.filter((a) => a.from === "read-back").length;
  if (said.length <= done) return order;
  return { ...order, amendments: [...had, ...said.slice(done).map((x) => ({
    date: at.slice(0, 10), by: client, said: x, changes: [],
    from: "read-back" }))] };
}

/** What the page of a website order is made from, besides what the client
 * corrected; undefined for an order with no file on a signed chat. */
export function websiteInputs(dir: string, client: string) {
  const f = fileOf(dir, client);
  return f && { intake: f.order.intake, said: f.order.amendments ?? [] };
}

/** The page of the order file's read-back; null when no seat may be
 * asked, { refused } when the one asked gave none that stands; undefined
 * for an order with no such file. */
export async function websitePage(w: { dir: string; client: string;
  seat: Seat | null; corrections: string[]; at: string; under: Under }):
Promise<Page | null | { refused: string } | undefined> {
  const order = await w.under(() => {
    const f = fileOf(w.dir, w.client);
    if (!f) return undefined;
    const next = amend(f.order, w.client, w.corrections, w.at);
    if (next !== f.order) write(f.file, next);
    return next;
  });
  if (!order) return undefined;
  if (!w.seat) return null;
  // the talk on the page is on the order file as it goes
  const hold = (readBackTalk: unknown) => w.under(() => {
    const now = fileOf(w.dir, w.client)!;
    write(now.file, { ...now.order, readBackTalk } as Order);
  });
  const r = await (await lib()).readBack(order, { ask: w.seat, hold });
  if (r.problems) return { refused: r.problems.join("; ") };
  // the seat takes long: what was put on the file meanwhile (a payment)
  // stays, and only what the read-back adds is laid over it
  await w.under(() => {
    const now = fileOf(w.dir, w.client)!;
    const { readBack, clientQueue } = r.order as Order & Added;
    const { readBackTalk: _, ...kept } = now.order as Order & Added;
    const next: Order & Added = { ...kept, readBack,
      ...(clientQueue ? { clientQueue } : {}) };
    write(now.file, next);
  });
  return r.readBack.status === "awaiting-client" ? r.readBack.summary
    : { refused: "the page disagrees with the signed brief" };
}

/** The client's own reply, already read as a confirming word. */
export function websiteConfirm(dir: string, client: string, typed: string,
  by: string, under: Under): Promise<void> {
  return lib().then((l) => under(() => {
    const f = fileOf(dir, client);
    // confirmed already: a step that failed after it comes through again
    const had = (f?.order as Order & Added | undefined)?.readBack?.status;
    if (!f || had === "confirmed") return;
    const r = l.confirmReadBack(f.order, typed, by, () => true);
    if (r.problems) throw new Error(`read-back: ${r.problems.join("; ")}`);
    write(f.file, r.order);
  }));
}
