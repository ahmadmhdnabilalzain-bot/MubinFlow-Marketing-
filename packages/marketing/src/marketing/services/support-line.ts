// The honest line about management, and the days it promises.
import { marketingClientLine } from "@payroll/contract";

/** The working days a client is told to wait for management. */
export const MARKETING_OWNER_REPLY_DAYS = 2;
/** "within 2 working days" in each language (Arabic has the dual). */
const daysWords = (n: number) => marketingClientLine(
  n === 1 ? "support-answer.daysOne" : n === 2 ? "support-answer.daysTwo"
    : n <= 10 ? "support-answer.daysFew" : "support-answer.daysMany",
  { n });
/** The honest line added to the last seat's draft (LEDGER 4td). */
export const marketingManagementLine = (days: number) => {
  const d = daysWords(days);
  return { en: marketingClientLine("support-answer.management",
    { days: d.en }).en, ar: marketingClientLine("support-answer.management",
    { days: d.ar }).ar };
};
