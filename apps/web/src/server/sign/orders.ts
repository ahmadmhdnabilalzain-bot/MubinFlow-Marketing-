// The owner signs what we will build (LEDGER 4te, 4tm): the file orders
// under the jobs root (MF_JOBS_ROOT, else the repository's jobs/), the
// brief waiting for the typed word, then the read-back page. Only the
// owner's seat (MARKETING_OWNER_EMAILS) is asked; the word is judged by
// the flow's own commands (tools/lib/owner-sign.mjs), which log the act
// in the job's history. This file stays out of the dashboard's folders:
// the dashboard changes nothing (4ra); this is a separate page.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { appLine } from "../../lib/app-lines";
import { isOwnerSeat } from "../owner/access";
import type { Seat } from "../seat";

export type OwnerOrder = { order: string; client: string;
  next: "sign-brief" | "confirm-readback" | "readback-pending" | "none";
  brief: { version: number; since: string;
    changes: { n: number; said: string }[]; open: string[];
    text: string; ar: { status: string; text: string } | null } | null;
  readBack: { status: string; lang: "en" | "ar"; en: string;
    ar: string } | null };
type Out<T> = { ok: true; value: T } | { ok: false; code: string;
  message: string };
type Tools = {
  ownerView(file: string): OwnerOrder;
  maySign(order: unknown, client: string | null): boolean;
  ownerSign(file: string, step: "brief" | "readback",
    who: { typed: string; by: string; client: string | null }):
    Promise<{ ok: boolean; lines: string[] }>;
};

const repo = () => process.env["MARKETING_REPO_ROOT"]
  ?? path.resolve(process.cwd(), "../..");
let tools: Promise<Tools> | undefined;
const load = () => (tools ??= import(/* webpackIgnore: true */
  pathToFileURL(path.join(repo(), "tools/lib/owner-sign.mjs")).href)
  .then((m) => m as unknown as Tools));
const no = (code: string, message: string) =>
  ({ ok: false as const, code, message });

/** Every order file under the jobs root: <root>/<id>/order.json, or the
 * root's own order.json when the root is one order's folder. */
export function orderFiles(): string[] {
  const root = process.env["MF_JOBS_ROOT"] ?? path.join(repo(), "jobs");
  const own = path.join(root, "order.json");
  const kids = fs.existsSync(root) ? fs.readdirSync(root).map((n) =>
    path.join(root, n, "order.json")) : [];
  return [own, ...kids].filter((f) => fs.existsSync(f));
}

const orderAt = (file: string) =>
  JSON.parse(fs.readFileSync(file, "utf8")) as object;

/** The sentence for an order that is a client's own. */
const notYours = () => no("not-yours",
  appLine("app-setup", "orderNotOurs", "en"));

/** The owner's orders, our own alone: those that wait for a word first. */
export async function ownerOrders(seat: Seat):
Promise<Out<OwnerOrder[]>> {
  if (!isOwnerSeat(seat)) return no("not-found", "there is nothing here");
  const t = await load();
  const all = orderFiles().filter((f) => t.maySign(orderAt(f), null))
    .map((f) => t.ownerView(f));
  const rank = (o: OwnerOrder) => o.next === "none" ? 1 : 0;
  return { ok: true, value: all.sort((a, b) => rank(a) - rank(b)) };
}

const fileOf = (id: string) => orderFiles().find((f) => {
  try {
    const o = JSON.parse(fs.readFileSync(f, "utf8")) as { orderId?: string;
      client?: string };
    return o.orderId === id || o.client === id;
  } catch { return false; }
});

/** One order, for the owner only. */
export async function ownerOrder(seat: Seat, id: string):
Promise<Out<OwnerOrder>> {
  if (!isOwnerSeat(seat)) return no("not-found", "there is nothing here");
  const f = fileOf(id);
  if (!f) return no("not-found", "there is no such order");
  const t = await load();
  if (!t.maySign(orderAt(f), null)) return notYours();
  return { ok: true, value: t.ownerView(f) };
}

/** The typed word on one step: the owner's on our own order, or the
 * order's own client's from their seat. */
export async function signOrder(seat: Seat, id: string,
  step: "brief" | "readback", word: string): Promise<Out<true>> {
  const f = fileOf(id);
  const theirs = f !== undefined && seat.client !== null
    && seat.client === (orderAt(f) as { client?: string }).client;
  if (!theirs && !isOwnerSeat(seat)) {
    return no("not-found", "there is nothing here");
  }
  if (!f) return no("not-found", "there is no such order");
  const t = await load();
  const client = theirs ? seat.client : null;
  if (!t.maySign(orderAt(f), client)) return notYours();
  if (word.trim() === "") return no("wrong-word", "type the word");
  const r = await t.ownerSign(f, step,
    { typed: word, by: seat.signer.name, client });
  if (r.ok) return { ok: true, value: true };
  const why = r.lines.join(" ");
  return no(/confirming word/i.test(why) ? "wrong-word" : "not-ready",
    why.replace(/^REFUSED\s*/i, "").slice(0, 200));
}
