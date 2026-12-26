// The last question before anything of an order goes out: does it have a
// picture that may no longer be used and that made work may hold? No
// record says which picture went into which piece, so the whole order
// waits until a manager declares that none of them is in what goes, or
// the picture gets its yes. Read from the store alone, so every way out
// can ask it.
import type { MarketingPictureMarks } from "@payroll/contract";
import { marketingClientChats } from "./consent-chats";
import { marketingMayFrom } from "./consent-door";
import { marketingMaterialHeld } from "./consent-material";
import { marketingConsentNow, marketingPrint } from "./consent-record";
import { marketingPlain } from "./consent-words";
import { marketingHeldAlarm } from "./talks-held";
import type { MarketingStore, MarketingStoreOps } from "../ports";

/** What the doors hand over; `create` files the one row. */
export type MarketingPictureOps = Pick<MarketingStoreOps, "list">
  & Partial<Pick<MarketingStoreOps, "create">>;

/** As the talk door names an order. */
type Ids = readonly (string | undefined)[];
type OrderMeant = { jobs?: Ids; orders?: Ids; periods?: Ids }
  | "order-unknown";

/** What is going out: money only, text only, or work, which may carry
 * the order's pictures. */
export type MarketingGoing = "charge" | "words" | "work";

/** A link, a filed file or a file's name anywhere in the text. */
const CARRIES = new RegExp("https?://|www\\.|[\\w-]+/[a-z]+/[0-9a-f]{8,}|"
  + "[\\w-]\\.(png|jpe?g|webp|gif|pdf|zip|mp4|mov|svg)\\b", "i");
const ATTACHED = ["file", "files", "attachments", "media", "assets"];

/** Whether a reply is only words, or carries or links a file: then it
 * is work going out. */
export function marketingGoingOf(reply: unknown): MarketingGoing {
  if (typeof reply === "string") {
    return CARRIES.test(reply) ? "work" : "words";
  }
  if (!reply || typeof reply !== "object") return "words";
  return Object.entries(reply).some(([k, v]) => (ATTACHED.includes(k)
    && (Array.isArray(v) ? v.length > 0 : v !== undefined && v !== null))
    || marketingGoingOf(v) === "work") ? "work" : "words";
}

/** The manager's declared answer that ends a row. */
export const MARKETING_NONE_IN_IT = "none of them is in it";
const UNREAD = "the order's pictures cannot be read, so nothing goes";
const PICTURE = /\.(png|jpe?g|webp)$/i;

async function read(ops: MarketingPictureOps, client: string) {
  const [chats, jobs, marks, asked, files, looks] = await Promise.all([
    ops.list(client, "intake-chat"), ops.list(client, "job"),
    ops.list(client, "picture-marks"), ops.list(client, "client-consent"),
    ops.list(client, "web-material"), ops.list(client, "picture-look")]);
  if (!chats.ok || !jobs.ok || !marks.ok || !asked.ok || !files.ok
    || !looks.ok) return null;
  const said = await marketingClientChats(ops as MarketingStore, client);
  return { said, chats: chats.records.map((r) => r.record),
    jobs: jobs.records.map((r) => r.record),
    marks: marks.records.map((r) => r.record),
    records: asked.records.map((r) => ({ ...r.record,
      ...marketingConsentNow(r.record, said) }))
      .sort((a, b) => a.askedAt.localeCompare(b.askedAt)),
    material: files.records.map((r) => r.record),
    looks: new Map(looks.records.map((r) => [r.record.print, r.record])) };
}
type Read = NonNullable<Awaited<ReturnType<typeof read>>>;

/** Whether a marked upload is one that made work may hold. */
function gone(r: Read, u: MarketingPictureMarks["uploads"][number]) {
  if (!u.allowed) return u.was === true;
  return !marketingMayFrom(r.records, r.said, u.page
    ? { kind: "page", subject: u.page }
    : { kind: "picture", subject: u.print },
  { needsYes: !!u.page, standing: "uploaded it", since: u.at }).ok;
}

/** The names of the pictures that hold the order. */
function holding(r: Read, order: OrderMeant): string[] {
  const meant = new Set(order === "order-unknown" ? []
    : [...order.orders ?? [], ...r.jobs
      .filter((j) => order.jobs?.includes(j.number)).map((j) => j.order)
      .filter(Boolean)]);
  const of = (o: string) => meant.size === 0 || meant.has(o);
  const marked = r.marks.filter((m) => of(m.order)).flatMap((m) =>
    m.uploads.filter((u) => gone(r, u)).map((u) => u.name));
  // filed before there were marks: unmarked, so made work may hold it
  const older = r.chats.filter((c) => c.signedRef && of(c.order)
    && !r.marks.some((m) => m.order === c.order
      && m.service === c.service)).flatMap((c) => c.uploads
    .filter((u) => PICTURE.test(u.name)).map((u) => u.name));
  const filed = marketingMaterialHeld(r.records, r.said, r.material,
    r.looks).held.map((h) => h.record.name);
  const taken = r.records.filter((x) => x.answer === "no")
    .flatMap((x) => x.took?.slice(0, 1) ?? []);
  return [...new Set([...marked, ...older, ...filed, ...taken])].sort();
}

/** The row's words: the names, or past what a row holds, their number.
 * Nothing is cut. */
function figuresOf(names: string[]) {
  const ask = `Answer "${MARKETING_NONE_IN_IT}" or get the picture's yes.`;
  const named = `Check whether a made piece shows: ${names.join(", ")}. `
    + ask;
  return named.length <= 400 ? named : `Check whether a made piece shows `
    + `any of ${names.length} pictures marked in the signed intake. ${ask}`;
}

/** The latest moment on record: when what holds it was last said. */
const lastAt = (r: Read) => [...Object.values(r.said).flat(), ...r.marks,
  ...r.material.map((m) => ({ at: m.date }))].map((x) => x.at).sort()
  .at(-1) ?? "2026-01-01T00:00:00.000Z";

/** The row for these names, filed once; true when a manager has
 * declared that none of them is in it. */
async function declared(ops: MarketingPictureOps, client: string,
  names: string[], at: string) {
  const subject = `order pictures ${marketingPrint(Buffer.from(
    names.join("\n")))}`;
  const rows = await ops.list(client, "alarm",
    (a) => a.subject === subject);
  const said = rows.ok ? rows.records[0]?.record.answer?.words ?? "" : "";
  if (marketingPlain(said).replace(/\.$/, "") === MARKETING_NONE_IN_IT) {
    return true;
  }
  if (ops.create) {
    await marketingHeldAlarm(ops as MarketingStore, client, subject,
      subject, figuresOf(names), at);
  }
  return false;
}

/** Why nothing of this order that carries pictures may go, or null. The
 * one question of every way out; unreadable is a reason, never null. */
export async function marketingOrderPicturesShut(ops: MarketingPictureOps,
  client: string, order: OrderMeant, going: MarketingGoing = "work"):
  Promise<string | null> {
  // a payment and plain words carry no picture
  if (going !== "work") return null;
  const r = await read(ops, client).catch(() => null);
  if (!r) return UNREAD;
  const names = holding(r, order);
  if (names.length === 0) return null;
  if (await declared(ops, client, names, lastAt(r))) return null;
  return `pictures that may no longer be used may be in it: ${
    names.join(", ")}`;
}

/** Files each order's row as soon as something holds it, outside any
 * door: a door that asks inside a transaction it then refuses keeps no
 * row of its own. */
export async function marketingOrderPicturesRows(ops: MarketingPictureOps,
  client: string): Promise<void> {
  const marks = await ops.list(client, "picture-marks");
  const chats = await ops.list(client, "intake-chat");
  if (!marks.ok || !chats.ok) return;
  const orders = new Set([...marks.records.map((r) => r.record.order),
    ...chats.records.filter((r) => r.record.signedRef)
      .map((r) => r.record.order)]);
  for (const o of orders) {
    await marketingOrderPicturesShut(ops, client, { orders: [o] });
  }
}
