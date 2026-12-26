// The last question before anything of an order with pictures goes out:
// does it have a picture that may no longer be used and that made work
// may hold? No record says which picture went into which piece, so the
// whole order waits until a manager declares that none of them is in
// what goes, or the picture gets its yes.
import { MarketingSignedIntake, type MarketingIntakeUpload }
  from "@payroll/contract";
import { marketingClientChats } from "./consent-chats";
import { marketingMayFrom } from "./consent-door";
import { marketingUsableMaterial } from "./consent-material";
import { marketingConsentSettle, marketingPrint } from "./consent-record";
import { marketingPlain } from "./consent-words";
import { marketingHeldAlarm } from "./talks-held";
import type { MarketingPorts } from "../ports";

export type MarketingOrderPorts = Pick<MarketingPorts,
  "store" | "files" | "clock">;

/** As the talk door names an order. */
type Ids = readonly (string | undefined)[];
type OrderMeant = { jobs?: Ids; orders?: Ids; periods?: Ids }
  | "order-unknown";

/** The manager's declared answer that ends a row. */
export const MARKETING_NONE_IN_IT = "none of them is in it";
const UNREAD = "the order's pictures cannot be read, so nothing goes";
const PICTURE = /\.(png|jpe?g|webp)$/i;

/** The signed intakes of the client that belong to the order meant. */
async function signedOf(p: MarketingOrderPorts, client: string,
  order: OrderMeant) {
  const chats = await p.store.list(client, "intake-chat");
  const jobs = await p.store.list(client, "job");
  if (!chats.ok || !jobs.ok) return null;
  const meant = new Set(order === "order-unknown" ? []
    : [...order.orders ?? [], ...jobs.records.map((r) => r.record)
      .filter((j) => order.jobs?.includes(j.number))
      .map((j) => j.order)]);
  const out: MarketingSignedIntake[] = [];
  for (const { record } of chats.records) {
    if (!record.signedRef) continue;
    const file = await p.files.read(client, record.signedRef);
    if (!file.ok) return null;
    const s = MarketingSignedIntake.safeParse(JSON.parse(
      new TextDecoder().decode(file.bytes)));
    if (!s.success) return null;
    if (meant.size === 0 || meant.has(s.data.order)) out.push(s.data);
  }
  return out;
}

/** The names of the pictures that hold the order. */
async function holding(p: MarketingOrderPorts, client: string,
  order: OrderMeant): Promise<string[] | null> {
  const signed = await signedOf(p, client, order);
  const records = await marketingConsentSettle(p.store, client);
  if (!signed || !records) return null;
  const chats = await marketingClientChats(p.store, client);
  const gone = (s: MarketingSignedIntake, u: MarketingIntakeUpload) => {
    if (!u.use) return true;
    if (!u.use.allowed) return u.use.was === true;
    const page = s.materials?.find((m) => m.ref === u.ref)?.address;
    return !marketingMayFrom(records, chats, page
      ? { kind: "page", subject: page }
      : { kind: "picture", subject: u.use.print },
    { needsYes: !!page, standing: "uploaded it", since: u.at }).ok;
  };
  const uploads = signed.flatMap((s) => s.uploads
    .filter((u) => PICTURE.test(u.name) && gone(s, u)).map((u) => u.name));
  const filed = (await marketingUsableMaterial(p.store, client)).held
    .map((h) => h.record.name);
  const taken = records.filter((r) => r.answer === "no")
    .flatMap((r) => r.took?.slice(0, 1) ?? []);
  return [...new Set([...uploads, ...filed, ...taken])].sort();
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

/** Why nothing of this order that carries pictures may go, or null. The
 * one question of the outward door; a hold files one row. */
export async function marketingOrderPicturesShut(p: MarketingOrderPorts,
  client: string, order: OrderMeant): Promise<string | null> {
  const now = await p.clock.now();
  const names = await holding(p, client, order).catch(() => null);
  if (!now.ok || names === null) return UNREAD;
  if (names.length === 0) return null;
  const subject = `order pictures ${marketingPrint(Buffer.from(
    names.join("\n")))}`;
  const row = await p.store.get(client, "alarm", `talk-held/${subject}`);
  const said = row.ok ? row.record.answer?.words ?? "" : "";
  if (marketingPlain(said).replace(/\.$/, "") === MARKETING_NONE_IN_IT) {
    return null;
  }
  await marketingHeldAlarm(p.store, client, subject, subject,
    figuresOf(names), now.instant);
  return `pictures that may no longer be used may be in it: ${
    names.join(", ")}`;
}
