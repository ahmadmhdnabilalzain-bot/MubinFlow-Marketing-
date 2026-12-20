// What a client of a website order is told, in two languages. Each
// builder returns one plain pair of sentences: no ids, no rule numbers.
import { AUTO_STEPS, CLIENT_STEPS, type Words } from "./order-steps";

export type { Words };

const asked = (step: string): Words => CLIENT_STEPS[step] ?? {
  en: "take the next step", ar: "نحتاج منك الخطوة التالية" };

/** An automatic step has begun; `by` is when to expect its result. */
export function working(step: string, by: string): Words {
  const w = AUTO_STEPS[step] ?? { en: "your website", ar: "موقعك" };
  return { en: `We are now working on ${w.en}. Expect it by ${by}.`,
    ar: `نعمل الآن على ${w.ar}. موعد التسليم المتوقع: ${by}.` };
}

/** The order needs the client; `by` is when we resume after they act. */
export function needsYou(step: string, by: string): Words {
  const a = asked(step);
  return { en: `Your turn: please ${a.en}. We carry on within a day of`
    + ` your reply, and expect to finish by ${by}.`,
  ar: `دورك الآن: ${a.ar}. نكمل خلال يوم من ردك، ونتوقع الانتهاء بحلول `
    + `${by}.` };
}

export const finished = (): Words => ({
  en: "Your website is complete. Thank you for working with us.",
  ar: "اكتمل موقعك. شكرًا لتعاونك معنا." });

