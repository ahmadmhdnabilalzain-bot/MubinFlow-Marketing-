// The inbox's rules, over wherever its items are kept: the memory form and
// the database form differ only in the slots.
import {
  MarketingClientId, MarketingInboxItem, marketingIsId,
  marketingLowerIdsOnly,
} from "@payroll/contract";
import {
  marketingCopy, marketingGuard, marketingIsKey, marketingOk,
  marketingRefuse,
  type MarketingClock, type MarketingNotify, type MarketingRecipient,
} from "../ports";

/** Where a client's items are kept. */
export type MarketingInboxSlots = {
  /** Keeps `item` under `key`, unless one is there; answers the one now
   * under it, whatever process put it. */
  add(client: string, key: string, item: MarketingInboxItem):
  Promise<MarketingInboxItem>;
  /** Oldest first. */
  all(client: string): Promise<MarketingInboxItem[]>;
  replace(client: string, item: MarketingInboxItem): Promise<void>;
};

const same = (a: MarketingRecipient, b: MarketingRecipient) =>
  a.kind === b.kind && (a.kind === "operator"
    || (b.kind === "user" && a.userId === b.userId));

const bad = () => marketingRefuse("invalid-input", "not a valid item");

export function marketingInbox(clock: MarketingClock, ids: () => string,
  slots: MarketingInboxSlots): MarketingNotify {
  const port: MarketingNotify = {
    put: async (client, input) => {
      if (!MarketingClientId.safeParse(client).success) return bad();
      const refs = input?.refersTo;
      if (Array.isArray(refs) && !refs.every((r) =>
        typeof r !== "string" || marketingLowerIdsOnly(r))) return bad();
      const key = input?.idempotencyKey;
      if (key !== undefined && !marketingIsKey(key)) return bad();
      const now = await clock.now();
      if (!now.ok) return bad();
      const made = MarketingInboxItem.safeParse({ id: ids(), client,
        to: input.to, kind: input.kind, refersTo: input.refersTo,
        at: now.instant, read: false });
      if (!made.success) return bad();
      const held = await slots.add(client, key ?? made.data.id, made.data);
      return marketingOk({ item: marketingCopy(held),
        duplicate: held.id !== made.data.id });
    },
    list: async (client, to) => {
      if (!MarketingClientId.safeParse(client).success) return bad();
      return marketingOk({ items: marketingCopy(
        (await slots.all(client)).filter((i) => same(i.to, to))) });
    },
    markRead: async (client, to, id) => {
      if (!MarketingClientId.safeParse(client).success) return bad();
      if (!marketingIsId(id)) return bad();
      const item = (await slots.all(client)).find((i) => i.id === id);
      if (!item || !same(item.to, to)) {
        return marketingRefuse("not-found", "not in this inbox");
      }
      const read = { ...item, read: true };
      await slots.replace(client, read);
      return marketingOk({ item: marketingCopy(read) });
    },
  };
  return marketingGuard(port, "invalid-input");
}
