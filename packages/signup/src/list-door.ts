// LEDGER 5dp, 5dq: the payment door's list. Every must of every ordered
// service has its line with the client's own yes, read where it stands
// now, so a line that opens again after the yes shuts the door at once.
import {
  marketingChatKey, type MarketingSignupService,
} from "@payroll/contract";
import {
  marketingIntakeLine, marketingIntakeOpen, type MarketingStore,
} from "@payroll/marketing/marketing";
import type { TierLines } from "./order";

/** The services a tier sells, as the list knows them: its pieces are
 * the social content, boosting is paid social, the search line is the
 * search work. A line of any other kind leaves the tier unknown. */
export function tierServices(t: TierLines):
{ orderedServices?: MarketingSignupService[] } {
  const out = new Set<MarketingSignupService>();
  if (t.pieces.length) out.add("organic-social");
  if (Number(t.boosting) > 0) out.add("paid-social");
  for (const s of t.services) {
    if (s.service !== "search") return {};
    out.add("search-optimisation");
  }
  return out.size ? { orderedServices: [...out] } : {};
}

/** What the client still has to bring, in words; empty opens the door. */
export type ListMissing = (client: string, order: { id: string;
  service?: string | undefined },
  services: readonly MarketingSignupService[]) => Promise<string[]>;

const RECORD: Record<string, string> = {
  references: "example sites you like, or a style you pick",
  assets: "which words, photos and logo you already have",
  deliverables: "your yes to the list of what you will get" };

export function storeListMissing(s: Pick<MarketingStore, "get">):
ListMissing {
  return async (client, order, services) => {
    const out: string[] = [];
    for (const service of services) {
      const name = service.replace(/-/g, " ");
      const r = await s.get(client, "intake-chat",
        marketingChatKey(client, service));
      // a job's order has its own list; a tier's reads the client's
      if (!r.ok || (order.service !== undefined
        && r.record.order !== order.id)) {
        out.push(`the ${name} questions, not yet answered`);
        continue;
      }
      for (const f of marketingIntakeOpen(r.record)) {
        out.push(RECORD[f]
          ?? marketingIntakeLine(service, f)?.what ?? f);
      }
      if (!r.record.confirmedAt) {
        out.push(`your confirmation of the ${name} answers`);
      }
    }
    return [...new Set(out)];
  };
}
