// A client who asks again reaches the manager again: the newest is on the
// one row, what was there goes into its history, and a settled row opens.
import type { MarketingAlarm } from "@payroll/contract";
import { marketingAnswerBy } from "@payroll/engine/marketing";
import type { MarketingStore } from "../ports";

/** `words` whole, where the client wrote some; `at`: when they acted. */
export type MarketingAsked = { words?: string | undefined; at: string };

const HISTORY = 50;

function again(a: MarketingAlarm, figures: string,
  asked: MarketingAsked): MarketingAlarm {
  const { answer, closedAt, escalatedAt, escalatedTo, words, ...rest } = a;
  const earlier = { at: a.askings?.[0]?.until ?? a.raisedAt,
    until: asked.at, figures: a.figures, ...words ? { words } : {},
    ...answer ? { answer } : {} };
  return { ...rest, figures, raisedAt: asked.at,
    answerBy: marketingAnswerBy(asked.at),
    ...asked.words ? { words: asked.words } : {},
    askings: [earlier, ...a.askings ?? []].slice(0, HISTORY) };
}

/** A settled row opens for what the client did after it was settled; an
 * open one takes in what is new. */
const isNew = (a: MarketingAlarm, figures: string, asked: MarketingAsked) =>
  a.closedAt !== undefined
    ? Date.parse(asked.at) > Date.parse(a.closedAt)
    : a.words !== asked.words || a.figures !== figures;

/** False where there is no row yet: the caller files the first. */
export async function marketingRowAsked(store: MarketingStore,
  client: string, subject: string, figures: string,
  asked: MarketingAsked): Promise<boolean> {
  const got = await store.get(client, "alarm", `talk-held/${subject}`);
  if (!got.ok) return false;
  if (!isNew(got.record, figures, asked)) return true;
  const w = await store.replace(client, "alarm",
    again(got.record, figures, asked), got.version);
  if (!w.ok) throw new Error(`the row could not be filed: ${w.message}`);
  return true;
}

/** The first row keeps the client's words whole too. */
export async function marketingRowWords(store: MarketingStore,
  client: string, subject: string, words: string): Promise<void> {
  const got = await store.get(client, "alarm", `talk-held/${subject}`);
  if (!got.ok || got.record.words !== undefined) return;
  await store.replace(client, "alarm", { ...got.record, words },
    got.version);
}
