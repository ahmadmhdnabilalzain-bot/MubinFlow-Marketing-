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
import { marketingPrint } from "./consent-record";
import {
  marketingClientRow, marketingClientQuote, MARKETING_ROW_ROOM,
} from "./consent-row";
import { marketingConsentNow, MARKETING_ASKING }
  from "./consent-state";
import { marketingNet, marketingPlain } from "./consent-words";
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

/** A link, a bare address, a filed file, a file's name or an upload's
 * id anywhere in the text. */
const CARRIES = new RegExp("https?://|www\\.|[\\w-]+\\.[a-z]{2,}/\\S|"
  + "[\\w-]+/[a-z]+/[0-9a-f]{8,}|upload[_-]?\\w*\\d|[\\w-]\\."
  + "(png|jpe?g|webp|gif|heic|heif|avif|tiff?|bmp|pdf|zip|mp4|mov|svg|"
  + "docx?|xlsx?|pptx?)\\b", "i");
const TEXT = ["text", "en", "ar"];

/** Whether a reply is only plain words. A link, a file, or any field but
 * text makes it work going out. */
export function marketingGoingOf(reply: unknown): MarketingGoing {
  if (typeof reply === "string") {
    return CARRIES.test(reply) ? "work" : "words";
  }
  if (!reply || typeof reply !== "object") return "work";
  return Object.entries(reply).every(([k, v]) => TEXT.includes(k)
    && marketingGoingOf(v) === "words") ? "words" : "work";
}

/** The manager's declared answer that ends a row. */
export const MARKETING_NONE_IN_IT = "none of them is in it";
const UNREAD = "the order's pictures cannot be read, so nothing goes";
const PICTURE = /\.(png|jpe?g|webp)$/i;

async function read(ops: MarketingPictureOps, client: string) {
  const [chats, jobs, marks, asked, files, looks, heard, docs] =
    await Promise.all([
      ops.list(client, "intake-chat"), ops.list(client, "job"),
      ops.list(client, "picture-marks"),
      ops.list(client, "client-consent"),
      ops.list(client, "web-material"), ops.list(client, "picture-look"),
      ops.list(client, "consent-said"), ops.list(client, "document")]);
  if (!chats.ok || !jobs.ok || !marks.ok || !asked.ok || !files.ok
    || !looks.ok || !heard.ok || !docs.ok) return null;
  const words = await marketingClientChats(ops as MarketingStore, client);
  const said = heard.records.map((r) => r.record);
  return { words, said, chats: chats.records.map((r) => r.record),
    jobs: jobs.records.map((r) => r.record),
    marks: marks.records.map((r) => r.record),
    records: asked.records.map((r) => ({ ...r.record,
      ...marketingConsentNow(r.record, words, said) }))
      .sort((a, b) => a.askedAt.localeCompare(b.askedAt)),
    material: files.records.map((r) => r.record),
    docs: docs.records.map((r) => r.record),
    looks: new Map(looks.records.map((r) => [r.record.print, r.record])) };
}
type Read = NonNullable<Awaited<ReturnType<typeof read>>>;
/** A picture that holds: its name and its bytes' print. */
type Held = { name: string; print: string; order?: string };

/** Whether a marked upload is one that made work may hold. */
function gone(r: Read, u: MarketingPictureMarks["uploads"][number]) {
  if (!u.allowed) return u.was === true;
  return !marketingMayFrom(r.records, r.words, r.said, u.page
    ? { kind: "page", subject: u.page }
    : { kind: "picture", subject: u.print },
  { needsYes: !!u.page, standing: "uploaded it", since: u.at }).ok;
}

/** The orders meant; empty when the door does not know which. */
function meantBy(r: Read, order: OrderMeant): Set<string> {
  return new Set(order === "order-unknown" ? []
    : [...order.orders ?? [], ...r.jobs
      .filter((j) => order.jobs?.includes(j.number)).map((j) => j.order)
      .filter((o) => o !== undefined)] as string[]);
}

/** The pictures that hold the order. */
function holding(r: Read, meant: Set<string>): Held[] {
  const of = (o: string) => meant.size === 0 || meant.has(o);
  const marked = r.marks.filter((m) => of(m.order)).flatMap((m) =>
    m.uploads.filter((u) => gone(r, u))
      .map((u) => ({ ...u, order: m.order })));
  // filed before there were marks: unmarked, so made work may hold it
  const older = r.chats.filter((c) => c.signedRef && of(c.order)
    && !r.marks.some((m) => m.order === c.order
      && m.service === c.service)).flatMap((c) => c.uploads
    .filter((u) => PICTURE.test(u.name))
    .map((u) => ({ name: u.name, print: u.ref, order: c.order })));
  const filed = marketingMaterialHeld(r.records, r.words, r.said,
    r.material, r.looks).held.map((h) => ({ name: h.record.name,
    print: h.record.print ?? h.record.ref }));
  const taken = r.records.filter((x) => x.answer === "no" && x.took)
    .map((x) => ({ name: x.took![0]!, print: x.subject }));
  const all: Held[] = [...marked, ...older, ...filed, ...taken];
  return all
    .sort((a, b) => a.print.localeCompare(b.print))
    .filter((x, n, all) => all[n - 1]?.print !== x.print);
}

/** The last time the client said no or was caught saying it. */
const lastNo = (r: Read) => [
  ...r.said.filter((x) => (x.says === "no" || x.says === "unclear")
    && x.subject !== MARKETING_ASKING).map((x) => x.at),
  ...Object.values(r.words).flat().filter((l) => l.from === "client"
    && marketingNet(l.text)).map((l) => l.at)].sort().at(-1) ?? "";

/** The words of their latest no, whole. */
function theirNo(r: Read): string {
  const no = r.said.filter((x) => x.says === "no")
    .sort((a, b) => a.at.localeCompare(b.at)).at(-1);
  return no ? (r.words[no.chat] ?? [])
    .filter((l) => l.at === no.at && l.from === "client")
    .map((l) => l.text).join(" ") : "";
}

/** The print of the work a declaration is said of: the order's
 * documents as they now stand. */
function workOf(r: Read, meant: Set<string>) {
  const jobs = new Set(r.jobs.filter((j) => meant.size === 0
    || meant.has(j.order ?? "")).map((j) => j.number));
  return r.docs.filter((d) => jobs.has(d.jobNumber ?? ""))
    .map((d) => `${d.envelope.artifact}@${d.envelope.version}`).sort();
}

/** What one declared answer covers: the orders that hold these very
 * pictures, this last no and this work. Anything new asks again, and
 * every door comes to the same key. */
function rowKey(r: Read, held: Held[]) {
  const orders = new Set(held.flatMap((h) => h.order ?? []));
  return `order pictures ${marketingPrint(Buffer.from(JSON.stringify([
    [...orders].sort(), held.map((h) => h.print), lastNo(r),
    workOf(r, orders)])))}`;
}

/** The row's words: the names, or past what a row holds, their number.
 * Nothing is cut. */
function figuresOf(names: string[]) {
  const ask = `Answer "${MARKETING_NONE_IN_IT}" or get the picture's yes.`;
  const named = `Check whether a made piece shows: ${names.join(", ")}. `
    + ask;
  return named.length <= MARKETING_ROW_ROOM ? named
    : `Check whether a made piece shows `
    + `any of ${names.length} pictures marked in the signed intake. ${ask}`;
}

/** The latest moment on record: when what holds it was last said. */
const lastAt = (r: Read) => [...Object.values(r.words).flat(), ...r.marks,
  ...r.material.map((m) => ({ at: m.date }))].map((x) => x.at).sort()
  .at(-1) ?? "2026-01-01T00:00:00.000Z";

/** The row for these pictures, filed once; true when a manager has
 * declared that none of them is in it. */
async function declared(ops: MarketingPictureOps, client: string,
  subject: string, names: string[], words: string, at: string) {
  const rows = await ops.list(client, "alarm",
    (a) => a.subject === subject);
  const said = rows.ok ? rows.records[0]?.record.answer?.words ?? "" : "";
  if (marketingPlain(said).replace(/\.$/, "") === MARKETING_NONE_IN_IT) {
    return true;
  }
  if (ops.create) {
    const figures = figuresOf(names);
    const whole = `${figures} ${marketingClientQuote(words)}`.trim();
    await marketingClientRow(ops as MarketingStore,
      client, subject,
      whole.length <= MARKETING_ROW_ROOM ? whole : figures, at,
      words ? { words, at } : undefined);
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
  const meant = meantBy(r, order);
  const held = holding(r, meant);
  if (held.length === 0) return null;
  const names = [...new Set(held.map((h) => h.name))].sort();
  if (await declared(ops, client, rowKey(r, held), names,
    theirNo(r), lastAt(r))) return null;
  return `pictures that may no longer be used may be in it: ${
    names.join(", ")}`;
}

/** How many of the client's pictures hold anything now. */
export async function marketingPicturesHeld(ops: MarketingPictureOps,
  client: string): Promise<number> {
  const r = await read(ops, client);
  if (!r) throw new Error(UNREAD);
  return holding(r, new Set()).length;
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
