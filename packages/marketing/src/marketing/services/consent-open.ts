// A message being read is on file before the second seat is called, with
// what is needed to ask again. While it is open no picture is used.
import type { MarketingConsentRead } from "@payroll/contract";
import { MARKETING_ASKING, marketingConsentKey } from "./consent-state";
import type { MarketingStore } from "../ports";

const RETRY_MINUTES = [10, 60, 360];

/** Files or changes one record of what was said; null takes it back. */
export async function marketingSaidFiled(store: MarketingStore,
  m: { client: string; chat: string; at: string }, subject: string,
  says: "yes" | "no" | "unclear" | "read" | null) {
  const key = marketingConsentKey(m.chat, m.at, subject);
  const had = await store.get(m.client, "consent-said", key);
  if (!says) {
    if (had.ok) {
      await store.remove(m.client, "consent-said", key, had.version);
    }
    return;
  }
  const record = { client: m.client, id: key, chat: m.chat, at: m.at,
    subject, says };
  const w = had.ok
    ? await store.replace(m.client, "consent-said", record, had.version)
    : await store.create(m.client, "consent-said", record);
  if (!w.ok) {
    throw new Error(`what was said could not be filed: ${w.message}`);
  }
}

export async function marketingReadFiled(store: MarketingStore,
  record: MarketingConsentRead) {
  const had = await store.get(record.client, "consent-read", record.id);
  const w = had.ok
    ? await store.replace(record.client, "consent-read", record,
      had.version)
    : await store.create(record.client, "consent-read", record);
  if (!w.ok && w.code !== "exists") {
    throw new Error(`the reading could not be filed: ${w.message}`);
  }
}

/** The ask goes on file: what to ask again and when, and the hold. */
export async function marketingAskOpened(store: MarketingStore,
  open: MarketingConsentRead) {
  await marketingReadFiled(store, open);
  await marketingSaidFiled(store, open, MARKETING_ASKING, "unclear");
}

export function marketingAskDue(tries: number, from: string): string {
  const wait = RETRY_MINUTES[Math.min(tries, RETRY_MINUTES.length) - 1]!;
  return new Date(Date.parse(from) + wait * 60_000).toISOString();
}

/** The message is read: the hold of asking goes. */
export async function marketingAskClosed(store: MarketingStore,
  m: { client: string; chat: string; at: string; words?: string },
  key: string) {
  await marketingSaidFiled(store, m, MARKETING_ASKING, null);
  await marketingSaidFiled(store, m, "read", "read");
  await marketingReadFiled(store, { client: m.client, id: key,
    chat: m.chat, at: m.at, done: true,
    ...(m.words ? { of: marketingConsentKey(m.words) } : {}) });
}
