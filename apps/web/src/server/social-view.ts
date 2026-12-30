// The client's side of a social content order (LEDGER 4re, 4ry): the
// pieces waiting for them, the pictures, their approve or comment, and
// the messages the order's job queued. The job and this process meet
// in the service's records folder (MARKETING_SERVICE_FOLDER, or the run
// folder); each read and act is for the seat's own client only.
//
// What touches the worker service is in social-view-node.ts, loaded as
// Node loads it (never bundled): the service reaches queue and database
// folders the bundler cannot follow, and a page that imported it would
// fail to build. The seat checks stay here, in the bundle's own host.
import { orderHeld } from "./made-work";
import { jobTalkShut, orderWaits } from "./talk-shut";
import { marketingCardRefusal } from "@payroll/marketing/marketing";
import { tooLong } from "@payroll/marketing-client-api/limits";

import { readFileSync } from "node:fs";
import path from "node:path";
import type {
  Making, PieceState, ServiceRecords, SocialRecord,
} from "@payroll/marketing-worker-service";
import { loadServer } from "./load";
import type * as Node from "./social-view-node";
import type { Seat } from "./seat";
import { no, seatFor, yes, type Result } from "./data/common";
import { SCRIPT_TEXT_MAX } from "../lib/script-limits";
import { profileStoreForSeat } from "./profile-view";

export type { DeliveryRow, ServiceMessage } from "./social-view-node";

const OWN = ["client-owner", "client-member"] as const;
const FILE = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,79}$/;
const node = () => loadServer<typeof Node>("social-view-node.ts");

export const serviceMessages = async (client: string,
  records?: ServiceRecords) =>
  (await node()).serviceMessages(client, records);
export const waitingReadBack = async (client: string,
  records?: ServiceRecords) =>
  (await node()).waitingReadBack(client, records);
export const replyReadBack = async (...a: Parameters<
  typeof Node.replyReadBack>) => (await node()).replyReadBack(...a);
export const socialDelivery = async (client: string, order: string) =>
  (await node()).socialDelivery(client, order);
export const logoDelivery = async (client: string, order: string) =>
  (await node()).logoDelivery(client, order);
export const socialDeliveries = async (client: string) =>
  (await node()).socialDeliveries(client);

/** One piece of an order of the seat's own client. */
export async function pieceOf(seat: Seat, client: string, order: string,
  piece: string): Promise<Result<PieceState>> {
  const s = await seatFor(seat, client, OWN);
  if (!s.ok) return s;
  if (await orderWaits(s.value.ports.store, client, order)) {
    return no("not-found", "there is no such post");
  }
  const p = (await (await node()).piecesOf(client, order))
    .find((x) => x.id === piece);
  return p ? yes(p) : no("not-found", "there is no such post");
}

const FINISHING = "your team is still finishing this";

const TYPES: Record<string, string> = { png: "image/png",
  jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp",
  mp4: "video/mp4", webm: "video/webm" };

/** The picture of a piece, for the client it was made for. */
export const pictureOf = async (seat: Seat, client: string, order: string,
  piece: string, n = 0): Promise<Result<Uint8Array>> => {
  const r = await fileOf(seat, client, order, piece, n);
  return r.ok ? yes(r.value.bytes) : r;
};

/** One file of a piece (picture `n`, or its film), with its type. */
export async function fileOf(seat: Seat, client: string, order: string,
  piece: string, n = 0): Promise<Result<{ bytes: Uint8Array;
    type: string }>> {
  const p = await pieceOf(seat, client, order, piece);
  if (!p.ok) return p;
  const f = p.value.files[n];
  if (!f || !FILE.test(f) || !FILE.test(order) || !FILE.test(client)) {
    return no("not-found", "there is no picture");
  }
  try {
    return yes({ type: TYPES[f.split(".").pop()!.toLowerCase()]
      ?? "application/octet-stream", bytes: new Uint8Array(readFileSync(
      path.join((await node()).serviceFolder()!, "pieces", client, order,
        f))) });
  } catch { return no("not-found", "there is no picture"); }
}

export type Month = { pieces: PieceState[]; firstDay?: string;
  making?: Making; scripts?: SocialRecord["scripts"];
  direction?: SocialRecord["direction"];
  /** Hours a shown post waits; null: nothing without an answer. */
  answerHours?: number | null;
  /** A talk holds the posts. */
  finishing?: true };

/** The month of an order of the seat's own client (4wm). */
export async function monthOf(seat: Seat, client: string, order: string):
Promise<Result<Month>> {
  const s = await seatFor(seat, client, OWN);
  if (!s.ok) return s;
  if (!FILE.test(order)) return no("not-found", "there is no such order");
  const r = await (await node()).recordOf(client, order);
  const talk = r !== undefined && r !== null
    && await jobTalkShut(s.value.ports.store, client, order);
  if (r && (talk || await orderHeld(s.value.ports.store, client, order))) {
    return yes({ pieces: [], ...(talk ? { finishing: true as const } : {}),
      ...(r.firstDay ? { firstDay: r.firstDay } : {}) });
  }
  return r ? yes({ pieces: r.pieces, ...(r.firstDay
    ? { firstDay: r.firstDay } : {}), ...(r.making
    ? { making: r.making } : {}), ...(r.direction
    ? { direction: r.direction } : {}), ...(r.scripts
    ? { scripts: r.scripts } : {}), ...(r.answerHours !== undefined
    ? { answerHours: r.answerHours } : {}) })
    : no("not-found", "there is no such order");
}

/** The first day the picker offers, for the seat's own order. */
export async function firstDayOffer(seat: Seat, client: string,
  order: string) {
  const s = await seatFor(seat, client, OWN);
  return s.ok ? (await node()).firstDayOffer(client, order,
    new Date().toISOString()) : undefined;
}

/** The first day the client chose; refused in words when too soon. */
export async function chooseFirstDay(seat: Seat, client: string,
  order: string, day: string) {
  const s = await seatFor(seat, client, ["client-owner"]);
  if (!s.ok || !FILE.test(order)) return undefined;
  return (await node()).chooseFirstDay(client, order, day,
    new Date().toISOString());
}

export const noteComment = async (client: string, c: { id: string;
  words: string; at: string; piece: string; order: string;
  service: string }) => (await node()).noteComment(client, c);

/** The seat's own list of what we learnt about them (4zh). */
export async function learntFor(seat: Seat, client: string) {
  const s = await seatFor(seat, client, OWN);
  return s.ok ? yes(await (await node()).learntOf(
    await profileStoreForSeat(), client)) : s;
}

export async function changeLearntFor(seat: Seat, client: string,
  id: string, act: "remove" | "confirm") {
  const s = await seatFor(seat, client, ["client-owner"]);
  if (!s.ok) return false;
  return (await node()).changeLearnt(await profileStoreForSeat(), client,
    id, act, new Date().toISOString());
}

/** Lessons still needing code: the page itself asks for the owner. */
export const lessonsToMend = async () => (await node()).lessonsToMend();

/** The campaign ideas of an order, and the one chosen. */
export async function chooseDirection(seat: Seat, client: string,
  order: string, text: string): Promise<Result<true>> {
  const s = await seatFor(seat, client, ["client-owner"]);
  if (!s.ok) return s;
  if (!FILE.test(order)) return no("not-found", "there is no such order");
  if (await jobTalkShut(s.value.ports.store, client, order)) {
    return no("finishing", FINISHING);
  }
  const card = marketingCardRefusal(text);
  if (card) return no(card.code, card.message);
  const r = await (await node()).recordOf(client, order);
  if (!r?.direction || r.direction.chosen) return no("not-waiting",
    "there is no idea waiting for you");
  if (!text.trim()) return no("empty", "say what you would rather");
  await (await node()).fileAct(client, order, { piece: "direction",
    kind: "direction", text: text.trim().slice(0, 300) },
  new Date().toISOString());
  return yes(true);
}

type Act = { kind: "approve" } | { kind: "comment"; text: string }
  | { kind: "script-approve" } | { kind: "script-edit"; text: string };

/** The client's answer on a waiting piece: approve, or one comment;
 * on a video's open script (4xa): approve it, or edit it. */
export async function actOn(seat: Seat, client: string, order: string,
  piece: string, a: Act): Promise<Result<true>> {
  const s = await seatFor(seat, client, ["client-owner"]);
  if (!s.ok) return s;
  if ((a.kind === "approve" || a.kind === "script-approve")
    && await jobTalkShut(s.value.ports.store, client, order)) {
    return no("finishing", FINISHING);
  }
  const p = await pieceOf(seat, client, order, piece);
  if (!p.ok) return p;
  const script = a.kind === "script-approve" || a.kind === "script-edit";
  if (script ? p.value.scripting?.status !== "open"
    : p.value.status !== "waiting") return no("not-waiting",
    script ? "this script is no longer open"
      : "this post is not waiting for you now");
  const card = "text" in a ? marketingCardRefusal(a.text) : null;
  if (card) return no(card.code, card.message);
  if ("text" in a && a.text.trim().length === 0) {
    return no("empty", "say what to change");
  }
  if (a.kind === "script-edit" && a.text.trim().length > SCRIPT_TEXT_MAX) {
    return no("too-long", "the script is too long: shorten it and send it "
      + "again");
  }
  if (a.kind !== "script-edit" && "text" in a && tooLong(a.text, "other")) {
    return no("too-long", "the words are too long: shorten them and send "
      + "them again");
  }
  const text = !("text" in a) ? ""
    : a.kind === "script-edit" ? a.text.trim()
      : a.text.trim();
  await (await node()).fileAct(client, order, "text" in a
    ? { piece, kind: a.kind, text } : { piece, kind: a.kind },
  new Date().toISOString());
  return yes(true);
}

/** The split of the 12 videos the client chose; refused in words. */
export async function chooseSplit(seat: Seat, client: string,
  order: string, motion: number, cinematic: number) {
  const s = await seatFor(seat, client, ["client-owner"]);
  if (!s.ok || !FILE.test(order)
    || await jobTalkShut(s.value.ports.store, client, order)) {
    return undefined;
  }
  return (await node()).chooseSplit(client, order, motion, cinematic);
}
