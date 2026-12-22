// What a client of a website order is told, in two languages. Each
// builder returns one plain pair of sentences: no ids, no rule numbers.
import { marketingClientLine } from "@payroll/contract";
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

/** The website documents wait for the client's one approval. */
export const documentsWait: Words =
  marketingClientLine("order.documents-wait");

export const finished = (): Words => marketingClientLine("order.finished");


/** The client picked; the five minutes to change it run until then. */
export const locking = (until: string): Words =>
  marketingClientLine("order.pick-locked", { time: until.slice(11, 16) });
