// What the logo order's client is told at each stage (LEDGER 4rs): the
// words of the order job's announcements, from the `logo` group of
// org/client-arabic, so a logo client never reads of "your website".
import { marketingClientLine } from "@payroll/contract";
import type { Words } from "./order-steps";

const line = (id: string, vars: Record<string, string> = {}): Words =>
  marketingClientLine(`logo.${id}`, vars);
const part = (id: string, fallback: string): Words => {
  try { return line(id); } catch { return line(fallback); }
};

/** The order job's words for a logo order. */
export const logoWords = {
  working: (step: string, time: string): Words => {
    const w = part(`auto.${step}`, "auto.default");
    return { en: line("msg.working-time", { what: w.en, time }).en,
      ar: line("msg.working-time", { what: w.en, time }).ar };
  },
  needsYou: (step: string, time: string): Words => {
    const a = part(`ask.${step}`, "ask.default");
    return { en: line("msg.needs-you-time", { step: a.en, time }).en,
      ar: line("msg.needs-you-time", { step: a.en, time }).ar };
  },
  finished: (): Words => line("msg.finished"),
};
