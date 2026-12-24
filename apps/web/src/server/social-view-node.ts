// The part of the social order's client side that touches the worker
// service: loaded as Node loads it (never bundled), by social-view.ts.
// It holds no seat and no host: the seat checks stay in social-view.ts.
import path from "node:path";
import { hostRecords } from "./host-records";
import { capacityCheck } from "./social-capacity-node";
import {
  answerOpenReadBack, confirmFact, fileComment, fileRecords, liveFacts,
  liveWishes, openOrderReadBack,
  offerFirstDay, openLessons, readBook, removeLine,
  recordSocialAct, setFirstDay, setSplit,
  socialPieces,
  type PieceState, type ServiceRecords, type SocialRecord,
} from "@payroll/marketing-worker-service";

/** The folder the job keeps its records in, or null when there is none. */
export const serviceFolder = (): string | null =>
  process.env["MARKETING_SERVICE_FOLDER"]
  ?? process.env["MARKETING_RUN_FOLDER"] ?? null;

export function serviceRecords(): ServiceRecords | null {
  const held = hostRecords();
  if (held) return held;
  const f = serviceFolder();
  return f ? fileRecords(path.join(f, "service")) : null;
}

export type ServiceMessage = { client: string; key: string; kind: string;
  at: string; en: string; ar: string; link?: string };

/** What the job queued for the client: previews, reminders, notices. */
export async function serviceMessages(client: string,
  records?: ServiceRecords): Promise<ServiceMessage[]> {
  const r = records ?? serviceRecords();
  if (!r) return [];
  return (await r.list<ServiceMessage>("client-message"))
    .map((x) => x.value).filter((m) => m.client === client);
}

/** The order whose read-back page waits for this client, or null. */
export async function waitingReadBack(client: string,
  records?: ServiceRecords): Promise<string | null> {
  const r = records ?? serviceRecords();
  return r ? (await openOrderReadBack(r, client))?.order ?? null : null;
}

/** The client's reply to the pages waiting; false when none waits. With
 * two waiting and no word of which, the client is asked. */
export async function replyReadBack(client: string,
  said: Parameters<typeof answerOpenReadBack>[2],
  ports: Parameters<typeof answerOpenReadBack>[0]["host"]["ports"],
  records?: ServiceRecords): Promise<boolean> {
  const r = records ?? serviceRecords();
  return r ? await answerOpenReadBack({ host: { ports }, records: r },
    client, said) !== null : false;
}

export type DeliveryRow = { client: string; order: string; name: string;
  ref: string; sha256: string; bytes: number; at: string };

/** The package delivered for an order of this client, or undefined. */
export async function socialDelivery(client: string, order: string) {
  return serviceRecords()?.get<DeliveryRow>("social-delivery",
    `${client}/${order}`);
}

/** The package of a logo order (its own area, `logo-delivery`) when
 * a file was kept for it. */
export async function logoDelivery(client: string, order: string) {
  const d = await serviceRecords()?.get<Partial<DeliveryRow>>(
    "logo-delivery", `${client}/${order}`);
  return d?.ref ? d as DeliveryRow : undefined;
}

export async function socialDeliveries(client: string) {
  const r = serviceRecords();
  return r ? (await r.list<DeliveryRow>("social-delivery"))
    .map((x) => x.value).filter((d) => d.client === client) : [];
}

/** The pieces of an order, or none when there is no records folder. */
export async function piecesOf(client: string, order: string):
Promise<PieceState[]> {
  const r = serviceRecords();
  return r ? socialPieces(r, client, order) : [];
}

/** Files the client's act on a piece for the job. */
export async function fileAct(client: string, order: string,
  act: Parameters<typeof recordSocialAct>[3], at: string) {
  await recordSocialAct(serviceRecords()!, client, order, act, at);
}

/** The order's record: pieces, the making window, the first day. */
export async function recordOf(client: string, order: string) {
  return serviceRecords()?.get<SocialRecord>("social-order",
    `${client}/${order}`);
}

/** The earliest first day the picker offers, and its note (4wm). */
export async function firstDayOffer(client: string, order: string,
  now: string) {
  const r = serviceRecords();
  return r ? offerFirstDay(r, client, order, now,
    await capacityCheck(r, `${client}/${order}`)) : undefined;
}

/** Keeps the first day the client chose, or the words refusing it. */
export async function chooseFirstDay(client: string, order: string,
  day: string, now: string) {
  const r = serviceRecords();
  return r ? setFirstDay(r, client, order, day, now,
    await capacityCheck(r, `${client}/${order}`)) : undefined;
}

/** Keeps the client's split of the 16 videos, or the words refusing. */
export async function chooseSplit(client: string, order: string,
  motion: number, cinematic: number) {
  const r = serviceRecords();
  return r ? setSplit(r, client, order, motion, cinematic) : undefined;
}

/** A change asked for in any service joins the comments the reading
 * agent reads (4zh); without a records folder there is none to keep. */
export async function noteComment(client: string, c: { id: string;
  words: string; at: string; piece: string; order: string;
  service: string }) {
  const r = serviceRecords();
  if (r) await fileComment(r, { client, ...c });
}

/** What the client's own list shows: live wishes and facts. */
export async function learntOf(r: ServiceRecords, client: string) {
  const book = await readBook(r, client);
  return { wishes: liveWishes(book), facts: liveFacts(book) };
}

export async function changeLearnt(r: ServiceRecords, client: string,
  id: string, act: "remove" | "confirm", at: string) {
  return act === "remove" ? removeLine(r, client, id, at)
    : confirmFact(r, client, id, at);
}

/** The app's lessons that still need code, for the operations view. */
export async function lessonsToMend() {
  const r = serviceRecords();
  return r ? openLessons(r) : [];
}

/** Every order's pieces the client has been shown, for the home. */
export async function monthWork(client: string) {
  const r = serviceRecords();
  if (!r) return [];
  const rows = await r.list<SocialRecord>("social-order", `${client}/`);
  return rows.flatMap(({ key, value }) => value.pieces
    .filter((p) => p.shownAt)
    .map((piece) => ({ order: key.slice(client.length + 1), piece })));
}
