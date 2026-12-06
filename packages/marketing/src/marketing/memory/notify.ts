// In-memory inboxes, with the contract's item record.
import { MarketingClientId, MarketingInboxItem } from "@payroll/contract";
import {
  marketingCopy, marketingGuard, marketingOk, marketingRefuse,
  type MarketingClock, type MarketingNotify, type MarketingRecipient,
} from "../ports";

const same = (a: MarketingRecipient, b: MarketingRecipient) =>
  a.kind === b.kind && (a.kind === "operator"
    || (b.kind === "user" && a.userId === b.userId));

const bad = () => marketingRefuse("invalid-input", "not a valid item");

/** Makes empty inboxes. */
export function marketingMemoryNotify(
  clock: MarketingClock, ids: () => string,
): MarketingNotify {
  const items = new Map<string, MarketingInboxItem[]>();
  const of = (c: string) => {
    let l = items.get(c);
    if (!l) items.set(c, l = []);
    return l;
  };
  const port: MarketingNotify = {
    put: async (client, input) => {
      if (!MarketingClientId.safeParse(client).success) return bad();
      const now = await clock.now();
      if (!now.ok) return bad();
      const item = MarketingInboxItem.safeParse({ id: ids(), client,
        to: input?.to, kind: input?.kind, refersTo: input?.refersTo,
        at: now.instant, read: false });
      if (!item.success) return bad();
      of(client).push(item.data);
      return marketingOk({ item: marketingCopy(item.data) });
    },
    list: async (client, to) => {
      if (!MarketingClientId.safeParse(client).success) return bad();
      return marketingOk({ items: marketingCopy(
        of(client).filter((i) => same(i.to, to))) });
    },
    markRead: async (client, to, id) => {
      if (!MarketingClientId.safeParse(client).success) return bad();
      const item = of(client).find((i) => i.id === id);
      if (!item || !same(item.to, to)) {
        return marketingRefuse("not-found", "not in this inbox");
      }
      item.read = true;
      return marketingOk({ item: marketingCopy(item) });
    },
  };
  return marketingGuard(port, "invalid-input");
}
