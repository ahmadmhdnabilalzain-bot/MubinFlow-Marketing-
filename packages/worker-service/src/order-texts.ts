// What a client of a website order is told, in two languages. Each
// builder returns one plain pair of sentences: no ids, no rule numbers.
import {
  MARKETING_AS_IT_WAS_LINE, MARKETING_ASK_IN_CHAT, marketingClientLine,
} from "@payroll/contract";
import { AUTO_STEPS, CLIENT_STEPS, type Words } from "./order-steps";

export type { Words };

const asked = (step: string): Words => CLIENT_STEPS[step]
  ?? marketingClientLine("order.ask-default");

/** An automatic step has begun; `time` is the minutes left, in words
 * (step-times.ts timePhrase). No date, no day count (LEDGER 4xm). */
export function working(step: string, time: string): Words {
  const w = AUTO_STEPS[step] ?? marketingClientLine("order.what-default");
  const l = (what: string) =>
    marketingClientLine("order.working-time", { what, time });
  // a held line is English in both languages (LEDGER 4wa): the whole
  // sentence stays in one language until its Arabic is written
  return { en: l(w.en).en, ar: l(w.en).ar };
}

/** The order needs the client; `time` is how long the rest then takes. */
export function needsYou(step: string, time: string): Words {
  const a = asked(step);
  const l = (s: string) =>
    marketingClientLine("order.needs-you-time", { step: s, time });
  return { en: l(a.en).en, ar: l(a.en).ar };
}

/** The order is paid and a step of ours cannot start yet. */
export const waitingOnUs: Words = marketingClientLine("order.waiting-us");

/** A change closed without being made. */
export const asItWas: Words = MARKETING_AS_IT_WAS_LINE;

/** For a picture we will not make: no person is promised (4qp). */
export const askInChat: Words = marketingClientLine(MARKETING_ASK_IN_CHAT);

/** The website documents wait for the client's one approval. */
export const documentsWait: Words =
  marketingClientLine("order.documents-wait");

export const finished = (): Words => marketingClientLine("order.finished");


