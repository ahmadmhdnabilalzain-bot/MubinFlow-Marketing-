// What the client of the ads management service is told, in English and
// in Arabic. Plain sentences: no ids, no rule numbers, no jargon (the
// outbox refuses them). The money is always the client's own, paid to
// the platforms; our fee is never named here (prices are held). The
// lines live in the gated store (group `ads-order`; LEDGER 4me).
import { marketingClientLine } from "@payroll/contract";
import { adsLine, AR_COMMA } from "./ads-lines";
import { PLATFORM_NAMES } from "./platform-names";

export type Words = { en: string; ar: string };

const L = (k: string, v: Record<string, string | number> = {}): Words =>
  adsLine(`ads-order.${k}`, v);

export const paidAndStarting = (): Words => L("paidAndStarting");

export const linkAccounts = (links: string[]): Words => adsLine(
  "ads-order.linkAccounts", { links: links.join(", ") },
  { links: links.join(AR_COMMA) });

export const payFirst = (): Words => L("payFirst");

/** A changed ad, waiting for the client again. With hours, silence may
 * approve after them; with none, only the client's own answer does. */
export function changedReady(hours: number | null): Words {
  if (hours !== null) {
    return marketingClientLine("piece.preview", { hours });
  }
  const step = adsLine("ads-core.owesCreatives");
  return adsLine("order.remind", { step: step.en }, { step: step.ar });
}

export const silenceReminder = (by: string): Words =>
  L("silenceReminder", { by });

export const moneyAsk = (total: number, daily: number): Words =>
  L("moneyAsk", { total, daily });

export const launched = (total: number): Words => L("launched", { total });

/** A platform whose share is under its own daily minimum: asked once. */
export const belowMinimum = (platform: string, daily: number,
  minimum: number): Words => {
  const n = NAME[platform] ?? { en: platform, ar: platform };
  return adsLine("ads-order.belowMinimum", { name: n.en, daily, minimum },
    { name: n.ar, daily, minimum });
};

export const held = (): Words => L("held");

/** A paid order with no form: asked once, so the hold is not silent. */
export const needForm = (): Words => L("needForm");

const NAME: Record<string, Words> = PLATFORM_NAMES;

/** A linked account that is not the client's own: told at once. */
export const notYours = (platform: string): Words => {
  const n = NAME[platform] ?? { en: platform, ar: platform };
  return adsLine("ads-order.notYours", { platform: n.en },
    { platform: n.ar });
};
