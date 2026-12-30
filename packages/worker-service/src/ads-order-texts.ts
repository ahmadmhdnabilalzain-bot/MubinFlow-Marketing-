// What the client of the ads management service is told, in English and
// in Arabic. Plain sentences: no ids, no rule numbers, no jargon (the
// outbox refuses them). The money is always the client's own, paid to
// the platforms; our fee is never named here (prices are held). The
// lines live in the gated store (group `ads-order`; LEDGER 4me).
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

export const silenceReminder = (by: string): Words =>
  L("silenceReminder", { by });

export const moneyAsk = (total: number, daily: number): Words =>
  L("moneyAsk", { total, daily });

export const launched = (total: number): Words => L("launched", { total });

const named = (platforms: readonly string[]) => platforms.map((p) =>
  NAME[p] ?? { en: p, ar: p });

/** Started, but for the ads still being checked. */
export const launchedRest = (total: number, waiting: readonly string[]):
  Words => adsLine("ads-order.launchedRest",
  { total, names: named(waiting).map((n) => n.en).join(", ") },
  { total, names: named(waiting).map((n) => n.ar).join(AR_COMMA) });

/** An ad that waited, when it starts. */
export const launchedLate = (platform: string, total: number): Words => {
  const [n] = named([platform]);
  return adsLine("ads-order.launchedLate", { name: n!.en, total },
    { name: n!.ar, total });
};

/** An ad that waited, checked and now put to the client. With hours,
 * silence may approve its wording after them. */
export const lateReady = (platform: string, hours: number | null):
  Words => {
  const [n] = named([platform]);
  const id = hours === null ? "ads-order.lateReady"
    : "ads-order.lateReadySilence";
  const v = hours === null ? {} : { hours };
  return adsLine(id, { name: n!.en, ...v }, { name: n!.ar, ...v });
};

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
