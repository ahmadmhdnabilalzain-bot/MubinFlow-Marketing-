// What the owner confirms on a website order (LEDGER 4te): the brief
// waiting for the typed word, then the read-back page. The order is the
// file the production host passes the flow (MARKETING_ORDERS_DIR/<client>/
// order.json, as filesIn does); the typed word is judged by the flow's
// own commands (tools/lib/owner-sign.mjs), which log the act in the
// job's history. Only the seat's own client's owner may sign; a member
// may read. The word is never kept here.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Seat } from "../seat";
import { no, seatFor, yes, type Result } from "./common";

export type OwnerConfirm = { order: string;
  next: "sign-brief" | "confirm-readback" | "readback-pending" | "none";
  brief: { version: number; since: string } | null;
  readBack: { status: string; lang: "en" | "ar"; en: string;
    ar: string } | null };

type Tools = {
  ownerView(file: string): OwnerConfirm & { client: string };
  ownerSign(file: string, step: "brief" | "readback",
    who: { typed: string; by: string }):
    Promise<{ ok: boolean; lines: string[] }>;
};

const repo = () => process.env["MARKETING_REPO_ROOT"]
  ?? path.resolve(process.cwd(), "../..");
let tools: Promise<Tools> | undefined;
const load = () => (tools ??= import(/* webpackIgnore: true */
  pathToFileURL(path.join(repo(), "tools/lib/owner-sign.mjs")).href)
  .then((m) => m as unknown as Tools));

/** The client's order file, or null when the host names none. */
export function orderFile(client: string): string | null {
  const dir = process.env["MARKETING_ORDERS_DIR"];
  if (!dir || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(client)) return null;
  const f = path.resolve(dir, client, "order.json");
  return fs.existsSync(f) ? f : null;
}

const OWN = ["client-owner", "client-member"] as const;

/** The order's confirm card for the seat's own client. */
export async function confirmView(seat: Seat, client: string,
  order: string): Promise<Result<OwnerConfirm>> {
  const k = await seatFor(seat, client, OWN);
  if (!k.ok) return k;
  const f = orderFile(client);
  if (!f) return no("not-found", "there is no such order");
  const v = (await load()).ownerView(f);
  if (v.order !== order && v.client !== order) {
    return no("not-found", "there is no such order");
  }
  const { client: _c, ...rest } = v;
  return yes(rest);
}

/** The owner's typed word on one step. */
export async function confirmSign(seat: Seat, client: string,
  order: string, step: "brief" | "readback", word: string):
  Promise<Result<true>> {
  const k = await seatFor(seat, client, ["client-owner"]);
  if (!k.ok) return k;
  const f = orderFile(client);
  const v = f ? await confirmView(seat, client, order) : null;
  if (!f || !v?.ok) return no("not-found", "there is no such order");
  const r = await (await load()).ownerSign(f, step,
    { typed: word, by: seat.signer.name });
  if (r.ok) return yes(true as const);
  const why = r.lines.join(" ");
  return no(/confirming word/i.test(why) ? "wrong-word" : "not-ready",
    why.replace(/^REFUSED\s*/i, "").slice(0, 200));
}
