// What a client of a website order is told, in two languages. Each
// builder returns one plain pair of sentences: no ids, no rule numbers.
import { marketingClientLine } from "@payroll/contract";
import { AUTO_STEPS, CLIENT_STEPS, type Words } from "./order-steps";

export type { Words };

const asked = (step: string): Words => CLIENT_STEPS[step]
  ?? marketingClientLine("order.ask-default");

/** An automatic step has begun; `by` is when to expect its result. */
export function working(step: string, by: string): Words {
  const w = AUTO_STEPS[step] ?? marketingClientLine("order.what-default");
  return {
    en: marketingClientLine("order.working", { what: w.en, by }).en,
    ar: marketingClientLine("order.working", { what: w.ar, by }).ar };
}

/** The order needs the client; `by` is when we resume after they act. */
export function needsYou(step: string, by: string): Words {
  const a = asked(step);
  return {
    en: marketingClientLine("order.needs-you", { step: a.en, by }).en,
    ar: marketingClientLine("order.needs-you", { step: a.ar, by }).ar };
}

export const remind = (step: string, n: 1 | 2): Words => {
  const a = asked(step), k = n === 2 ? "remind-second" : "remind";
  return {
    en: marketingClientLine(`order.${k}`, { step: a.en }).en,
    ar: marketingClientLine(`order.${k}`, { step: a.ar }).ar };
};

export const parked = (): Words => marketingClientLine("order.parked");

export const finished = (): Words => marketingClientLine("order.finished");

