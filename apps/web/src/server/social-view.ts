// The client's side of a social content order (LEDGER 4re, 4ry): the
// pieces waiting for them, the pictures, their approve or comment, and
// the messages the order's job queued. The job and this process meet
// in the service's records folder (MARKETING_SERVICE_FOLDER, or the run
// folder); each read and act is for the seat's own client only.
import { readFileSync } from "node:fs";
import path from "node:path";
import {
  fileRecords, recordSocialAct, socialPieces, type PieceState,
  type ServiceRecords,
} from "@payroll/marketing-worker-service";
import type { Seat } from "./seat";
import { no, seatFor, yes, type Result } from "./data/common";

const OWN = ["client-owner", "client-member"] as const;
const FILE = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,79}$/;

/** The folder the job keeps its records in, or null when there is none. */
export const serviceFolder = (): string | null =>
  process.env["MARKETING_SERVICE_FOLDER"]
  ?? process.env["MARKETING_RUN_FOLDER"] ?? null;

export function serviceRecords(): ServiceRecords | null {
  const f = serviceFolder();
  return f ? fileRecords(path.join(f, "service")) : null;
}

export type ServiceMessage = { client: string; key: string; kind: string;
  at: string; en: string; ar: string; link?: string };

/** What the job queued for the client: previews, reminders, notices. */
export async function serviceMessages(client: string):
Promise<ServiceMessage[]> {
  const r = serviceRecords();
  if (!r) return [];
  return (await r.list<ServiceMessage>("client-message"))
    .map((x) => x.value).filter((m) => m.client === client);
}

export type DeliveryRow = { client: string; order: string; name: string;
  ref: string; sha256: string; bytes: number; at: string };

/** The package delivered for an order of this client, or undefined. */
export async function socialDelivery(client: string, order: string) {
  return serviceRecords()?.get<DeliveryRow>("social-delivery",
    `${client}/${order}`);
}

export async function socialDeliveries(client: string) {
  const r = serviceRecords();
  return r ? (await r.list<DeliveryRow>("social-delivery"))
    .map((x) => x.value).filter((d) => d.client === client) : [];
}

/** One piece of an order of the seat's own client. */
export async function pieceOf(seat: Seat, client: string, order: string,
  piece: string): Promise<Result<PieceState>> {
  const s = await seatFor(seat, client, OWN);
  if (!s.ok) return s;
  const r = serviceRecords();
  const p = r ? (await socialPieces(r, client, order)).find((x) =>
    x.id === piece) : undefined;
  return p ? yes(p) : no("not-found", "there is no such post");
}

/** The picture of a piece, for the client it was made for. */
export async function pictureOf(seat: Seat, client: string, order: string,
  piece: string): Promise<Result<Uint8Array>> {
  const p = await pieceOf(seat, client, order, piece);
  if (!p.ok) return p;
  const f = p.value.files[0];
  if (!f || !FILE.test(f) || !FILE.test(order) || !FILE.test(client)) {
    return no("not-found", "there is no picture");
  }
  try {
    return yes(new Uint8Array(readFileSync(path.join(serviceFolder()!,
      "pieces", client, order, f))));
  } catch { return no("not-found", "there is no picture"); }
}

/** The client's answer on a waiting piece: approve, or one comment. */
export async function actOn(seat: Seat, client: string, order: string,
  piece: string, a: { kind: "approve" } | { kind: "comment";
    text: string }): Promise<Result<true>> {
  const s = await seatFor(seat, client, ["client-owner"]);
  if (!s.ok) return s;
  const p = await pieceOf(seat, client, order, piece);
  if (!p.ok) return p;
  if (p.value.status !== "waiting") return no("not-waiting",
    "this post is not waiting for you now");
  if (a.kind === "comment" && a.text.trim().length === 0) {
    return no("empty", "say what to change");
  }
  await recordSocialAct(serviceRecords()!, client, order,
    a.kind === "approve" ? { piece, kind: "approve" }
      : { piece, kind: "comment", text: a.text.trim().slice(0, 600) },
    new Date().toISOString());
  return yes(true);
}
