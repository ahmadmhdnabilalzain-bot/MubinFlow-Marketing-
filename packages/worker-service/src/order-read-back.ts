// The read-back of a paid order, as recorded (LEDGER 4ty): the page the
// client was sent and what they said of it. Only the client's own reply
// confirms it; anything else they say is a correction, and the page is
// made again. The host's step writes the page; the thread writes replies.
import type { MarketingTalk } from "@payroll/engine/marketing";
import { marketingClientLine } from "@payroll/contract";
import { queueClientMessage, quoted } from "./client-messages";
import type { ServiceRecords } from "./records";

export const ORDER_READ_BACK = "order-read-back";
export type OrderReadBack = { order: string;
  status: "awaiting-client" | "corrected" | "confirmed" | "held";
  page?: { en: string; ar: string }; version: number;
  corrections: string[]; confirmedBy?: string; confirmedAt?: string;
  /** What a held page was asked from; it waits until that changes. */
  askedFor?: string;
  /** The order has been queued to start since it was confirmed. */
  started?: boolean;
  /** The talk between the page's checker and its writer, the page it is
   * about, and how often a lost call of it was taken up. */
  talks?: MarketingTalk[]; draft?: PageDraft; tries?: number };

export type PageDraft = { en: string; ar: string };

/** The first order of a client whose page waits for their answer. */
export async function openOrderReadBack(records: ServiceRecords,
  client: string): Promise<OrderReadBack | undefined> {
  const all = await records.list<OrderReadBack>(ORDER_READ_BACK,
    `${client}/`);
  return all.map((r) => r.value)
    .find((r) => r.status === "awaiting-client");
}

/** The client's reply to the page; null when none waits for one. */
export async function answerReadBack(records: ServiceRecords,
  client: string, order: string, said: { text: string; by: string;
    at: string; isWord: (t: string) => boolean }):
Promise<"confirmed" | "corrected" | null> {
  const key = `${client}/${order}`;
  const r = await records.get<OrderReadBack>(ORDER_READ_BACK, key);
  if (r?.status !== "awaiting-client") return null;
  const status = said.isWord(said.text) ? "confirmed" : "corrected";
  await records.put(ORDER_READ_BACK, key, { ...r, status,
    ...(status === "confirmed"
      ? { confirmedBy: said.by, confirmedAt: said.at }
      : { corrections: [...r.corrections, said.text] }) });
  return status;
}

/** The numbers given when the client was last asked which page. */
const ASKED = "order-read-back-asked";

const digits = (t: string) => t.replace(/[٠-٩]/g,
  (d) => String(d.charCodeAt(0) - 0x660)).trim();

/** The page a reply names by its number ("2: ..." or "confirm 2"), and
 * what it says of it; null when it names none. */
function numbered(text: string, isWord: (t: string) => boolean) {
  const first = /^([1-9])\s*[:.)\-،]\s*(.+)$/s.exec(digits(text));
  if (first) return { n: Number(first[1]), said: first[2]!.trim() };
  const last = /^(.+?)[\s:]+([1-9])[.!]?$/s.exec(digits(text));
  return last && isWord(last[1]!)
    ? { n: Number(last[2]), said: last[1]! } : null;
}

/** The client's reply to whichever page they mean. With two waiting and
 * no number that says which, they are asked: never guessed. */
export async function answerOpenReadBack(
  e: Parameters<typeof queueClientMessage>[0], client: string,
  said: Parameters<typeof answerReadBack>[3]):
Promise<"confirmed" | "corrected" | "asked" | null> {
  const waiting = (await e.records.list<OrderReadBack>(ORDER_READ_BACK,
    `${client}/`)).map((r) => r.value)
    .filter((r) => r.status === "awaiting-client");
  if (waiting.length === 0) return null;
  const given = await e.records.get<{ orders: string[] }>(ASKED, client);
  const named = given && numbered(said.text, said.isWord);
  const meant = named && waiting.find((r) =>
    r.order === given.orders[named.n - 1]);
  if (meant) {
    return answerReadBack(e.records, client, meant.order,
      { ...said, text: named.said });
  }
  if (waiting.length === 1) {
    return answerReadBack(e.records, client, waiting[0]!.order, said);
  }
  await e.records.put(ASKED, client,
    { orders: waiting.map((r) => r.order) });
  const pages = (l: "en" | "ar") => waiting.map((r, i) =>
    `${i + 1}: ${quoted(r.page?.[l] ?? "")}`)
    .join(" ");
  await queueClientMessage(e, { client, kind: "question", at: said.at,
    key: `order/which-page/${said.at}`,
    en: marketingClientLine("order.read-back-which",
      { pages: pages("en") }).en,
    ar: marketingClientLine("order.read-back-which",
      { pages: pages("ar") }).ar });
  return "asked";
}
