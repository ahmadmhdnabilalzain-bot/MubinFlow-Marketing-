// The part of the social order's client side that touches the worker
// service: loaded as Node loads it (never bundled), by social-view.ts.
// It holds no seat and no host: the seat checks stay in social-view.ts.
import path from "node:path";
import {
  DEFAULT_PER_HOUR, fileRecords, offerFirstDay, queueLoad,
  recordSocialAct, setFirstDay, setSplit,
  socialPieces,
  type PieceState, type ServiceRecords, type SocialRecord,
} from "@payroll/marketing-worker-service";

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

/** The making load of the other paid months (4wm): what the makers
 * finish in an hour is a named input, MARKETING_MAKING_UNITS_PER_HOUR,
 * until W-CAPACITY's measured throughput replaces the default. */
const loadNow = (r: ServiceRecords, client: string, order: string) =>
  queueLoad(r, `${client}/${order}`, Number(
    process.env["MARKETING_MAKING_UNITS_PER_HOUR"]) || DEFAULT_PER_HOUR);

/** The earliest first day the picker offers, and its note (4wm). */
export async function firstDayOffer(client: string, order: string,
  now: string) {
  const r = serviceRecords();
  return r ? offerFirstDay(r, client, order, now,
    await loadNow(r, client, order)) : undefined;
}

/** Keeps the first day the client chose, or the words refusing it. */
export async function chooseFirstDay(client: string, order: string,
  day: string, now: string) {
  const r = serviceRecords();
  return r ? setFirstDay(r, client, order, day, now,
    await loadNow(r, client, order)) : undefined;
}

/** Keeps the client's split of the 16 videos, or the words refusing. */
export async function chooseSplit(client: string, order: string,
  motion: number, cinematic: number) {
  const r = serviceRecords();
  return r ? setSplit(r, client, order, motion, cinematic) : undefined;
}
