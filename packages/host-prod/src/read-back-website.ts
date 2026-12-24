// A website order keeps its own read-back on the order file (the seat's
// facts are diffed against the signed brief, tools/lib/read-back.mjs).
// The runner makes that page and records the client's confirmation with
// the same two functions the team's command uses.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { REPO } from "./model-ask";

export type Seat = (a: { seat: string; system: string; task: string;
  actions: string[] }) => Promise<{ text: string }>;
type Page = { en: string; ar: string };
type Added = { readBack?: { status?: string } | undefined;
  clientQueue?: unknown };
type Order = { intake?: { kind?: string }; client: string };
type Lib = {
  readBack: (o: Order, d: { ask: Seat }) => Promise<{ problems?: string[];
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
  fs.writeFileSync(file, JSON.stringify(order, null, 2));

/** The page of the order file's read-back; null when the seat gives
 * none or the diff holds it; undefined for an order with no such file. */
export async function websitePage(dir: string, client: string,
  seat: Seat | null): Promise<Page | null | undefined> {
  const f = fileOf(dir, client);
  if (!f) return undefined;
  if (!seat) return null;
  const r = await (await lib()).readBack(f.order, { ask: seat });
  if (r.problems) return null;
  // the seat takes long: what was put on the file meanwhile (a payment)
  // stays, and only what the read-back adds is laid over it
  const now = fileOf(dir, client)!.order;
  const { readBack, clientQueue } = r.order as Order & Added;
  const next: Order & Added = { ...now, readBack,
    ...(clientQueue ? { clientQueue } : {}) };
  write(f.file, next);
  return r.readBack.status === "awaiting-client" ? r.readBack.summary
    : null;
}

/** The client's own reply, already read as a confirming word. */
export async function websiteConfirm(dir: string, client: string,
  typed: string, by: string): Promise<void> {
  const f = fileOf(dir, client);
  // confirmed already: a step that failed after it comes through again
  const had = (f?.order as Order & Added | undefined)?.readBack?.status;
  if (!f || had === "confirmed") return;
  const r = (await lib()).confirmReadBack(f.order, typed, by, () => true);
  if (r.problems) throw new Error(`read-back: ${r.problems.join("; ")}`);
  write(f.file, r.order);
}
