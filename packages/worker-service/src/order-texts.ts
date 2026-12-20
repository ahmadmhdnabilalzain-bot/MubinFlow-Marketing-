// What a client of a website order is told, in two languages. Each
// builder returns one plain pair of sentences: no ids, no rule numbers.
import { marketingClientLine } from "@payroll/contract";
import { AUTO_STEPS, CLIENT_STEPS, type Words } from "./order-steps";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/worker-service-order-texts.json";
const arIn = marketingArabicIn("worker-service-order-texts", arGroup);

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

export const finished = (): Words => marketingClientLine("order.finished");


/** The client picked; the five minutes to change it run until then. */
export const locking = (until: string): Words => ({
  en: "You picked your concept. You can change it for five minutes "
    + `(until ${until.slice(11, 16)} UTC); then we start building.`,
  ar:
    arIn("k001",
      "You picked your concept. You can change it for five minutes "
    + `(until ${until.slice(11, 16)} UTC); then we start building.`,
      { s0: until.slice(11, 16) }) });
