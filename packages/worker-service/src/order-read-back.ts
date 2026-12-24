// The read-back of a paid order, as recorded (LEDGER 4ty): the page the
// client was sent and what they said of it. Only the client's own reply
// confirms it; anything else they say is a correction, and the page is
// made again. The host's step writes the page; the thread writes replies.
import type { ServiceRecords } from "./records";

export const ORDER_READ_BACK = "order-read-back";
export type OrderReadBack = { order: string;
  status: "awaiting-client" | "corrected" | "confirmed" | "held";
  page?: { en: string; ar: string }; version: number;
  corrections: string[]; confirmedBy?: string; confirmedAt?: string;
  /** What a held page was asked from; it waits until that changes. */
  askedFor?: string;
  /** The order has been queued to start since it was confirmed. */
  started?: boolean };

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
