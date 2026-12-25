// LEDGER 5dp, 5dq: what a client still has to bring before money is
// taken for a service: the one list every payment road asks, read where
// it stands now, so a line that opens again after the yes shuts the door.
import {
  marketingChatKey, type MarketingSignupService,
} from "@payroll/contract";
import type { MarketingStore } from "../ports";
import { marketingIntakeLine, marketingIntakeOpen } from "./intake-lines";
import { marketingPathWords } from "./service-order";

const RECORD: Record<string, string> = {
  references: "any examples you like (saying none is an answer)",
  assets: "which words, photos and logo you already have",
  deliverables: "your yes to the list of what you will get" };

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
  const out = marketingIntakeOpen(r.record).map((f) => {
    const q = marketingIntakeLine(service, f);
    const what = RECORD[f] ?? q?.what ?? f;
    // a line that waits for a logo says the way there, told at once
    return q?.waitsFor === undefined ? what
      : `${[what].flat().join(" ")} (with no logo yet: ${
        marketingPathWords([service], { logo: false, site: false })})`;
  });
  if (!r.record.confirmedAt) {
    out.push(`your confirmation of the ${name} answers`);
  }
  return out;
}
