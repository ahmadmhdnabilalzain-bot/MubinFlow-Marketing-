// LEDGER 5dp, 5dq: what a client still has to bring before money is
// taken for a service: the one list every payment road asks, read where
// it stands now, so a line that opens again after the yes shuts the door.
import {
  marketingChatKey, type MarketingSignupService,
} from "@payroll/contract";
import { marketingColoursOwed, MARKETING_COLOURS_NEEDED }
  from "./intake-logo-colours";
import { marketingLogoLacks } from "./logo-lacks";
import type { MarketingStore } from "../ports";
import { marketingReadLines } from "./intake-chat-read";
import { marketingIntakeLine, marketingIntakeOpen,
  marketingLicenceUnheld } from "./intake-lines";
import { marketingMustRuled } from "./must-rulings";
import { marketingUnreadYet, marketingVerdictStands } from "./intake-verdict";
import { marketingOrderAsk } from "./service-order";

const RECORD: Record<string, string> = {
  references: "any examples you like (saying none is an answer)",
  assets: "which words, photos and logo you already have",
  deliverables: "your yes to the list of what you will get" };

/** The order's own record, if on file. A read that fails is thrown,
 * never taken as agreed or as missing. */
async function orderOf(s: Pick<MarketingStore, "get">, client: string,
  order: string) {
  const r = await s.get(client, "signup-order", order);
  if (!r.ok && r.code !== "not-found") throw new Error(r.message);
  return r.ok ? r.record : undefined;
}

/** The missing things in words; empty when all is in hand. With an
 * order named, a list filed for another one does not count. */
export async function marketingListMissing(
  s: Pick<MarketingStore, "get">, client: string,
  service: MarketingSignupService, order?: string): Promise<string[]> {
  const name = service.replace(/-/g, " ");
  const r = await s.get(client, "intake-chat",
    marketingChatKey(client, service));
  if (!r.ok || (order !== undefined && r.record.order !== order)) {
    return [`the ${name} questions, not yet answered`];
  }
  // paid, it is never shut or asked again: for that order alone, so a
  // new purchase never rides on it
  if (order !== undefined && r.record.confirmedAt
    && (await orderOf(s, client, order))?.state === "paid") return [];
  const record = await marketingMustRuled(s, r.record);
  // before money: a needed licence shuts a confirmed chat's door too
  const open = [...marketingIntakeOpen(record),
    ...(marketingLicenceUnheld(record) ? ["licence"] : [])];
  const out = open.map((f) => {
    const q = marketingIntakeLine(service, f);
    const what = RECORD[f] ?? q?.what ?? f;
    // a line that waits for a logo says the way there, told at once
    return q?.waitsFor === undefined ? what
      : `${[what].flat().join(" ")} (${
        marketingOrderAsk(service, { logo: false, site: false })})`;
  });
  if (service === "logo-identity") out.push(...marketingLogoLacks(r.record));
  if (marketingColoursOwed(record)) out.push(MARKETING_COLOURS_NEEDED);
  // the one yes, for this order, as they gave it: a confirmed record
  // takes no more answers, and a change of theirs reopens it
  const yes = r.record.briefYes;
  for (const name of marketingUnreadYet(record)) {
    out.push(`the reading of your file ${name}, under way`);
  }
  // taken off the order, it is gone whatever the chat still says
  const onOrder = await orderOf(s, client, r.record.order);
  if (!r.record.confirmedAt) {
    out.push(`your confirmation of the ${name} answers`);
  } else if (out.length === 0 && (yes?.order !== r.record.order
    || onOrder && !onOrder.briefYes)) {
    out.push(`your yes to the whole ${name} brief as it is now`);
  } else if (out.length === 0 && service === "paid-social"
    && order !== undefined
    && !(await orderOf(s, client, order))?.adYes) {
    out.push("your yes to the monthly ad budget");
  }
  // no money without the closing reader's yes to each value as it is
  if (out.length === 0 && (!marketingVerdictStands(record)
    || marketingReadLines(record).length > 0)) {
    out.push("your approval once more: open the chat, read your answers "
      + "and press Approve");
  }
  return out;
}
