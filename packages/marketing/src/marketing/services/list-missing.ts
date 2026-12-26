// LEDGER 5dp, 5dq: what a client still has to bring before money is
// taken for a service: the one list every payment road asks, read where
// it stands now, so a line that opens again after the yes shuts the door.
import {
  marketingChatKey, type MarketingSignupService,
} from "@payroll/contract";
import type { MarketingStore } from "../ports";
import { marketingIntakeLine, marketingIntakeOpen } from "./intake-lines";

const RECORD: Record<string, string> = {
  references: "example sites you like, or a style you pick",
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
  const out = marketingIntakeOpen(r.record).map((f) => RECORD[f]
    ?? marketingIntakeLine(service, f)?.what ?? f);
  if (!r.record.confirmedAt) {
    out.push(`your confirmation of the ${name} answers`);
  }
  return out;
}
