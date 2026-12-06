// In-memory inboxes, with the contract's item record.
import {
  MarketingClientId, MarketingInboxItem, marketingIsId,
  marketingLowerIdsOnly,
} from "@payroll/contract";
import {
  marketingCopy, marketingGuard, marketingIsKey, marketingOk,
  marketingRefuse,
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
  // A key is claimed before the item is made, so puts made at the same
  // moment with one key make one item.
  const keyed = new Map<string, Promise<MarketingInboxItem | null>>();
  const make = async (client: string, input: any) => {
    const now = await clock.now();
    if (!now.ok) return null;
    const item = MarketingInboxItem.safeParse({ id: ids(), client,
      to: input.to, kind: input.kind, refersTo: input.refersTo,
      at: now.instant, read: false });
    if (!item.success) return null;
    of(client).push(item.data);
    return item.data;
  };
  const port: MarketingNotify = {
    put: async (client, input) => {
      if (!MarketingClientId.safeParse(client).success) return bad();
      const refs = input?.refersTo;
      if (Array.isArray(refs) && !refs.every((r) =>
        typeof r !== "string" || marketingLowerIdsOnly(r))) return bad();
      const key = input?.idempotencyKey;
      if (key !== undefined && !marketingIsKey(key)) return bad();
      const slot = `${client}|${key}`;
      const first = key === undefined ? undefined : keyed.get(slot);
      if (first) {
        const old = await first;
        return old ? marketingOk({ item: marketingCopy(old),
          duplicate: true }) : bad();
      }
      const made = make(client, input);
      if (key !== undefined) keyed.set(slot, made);
      const item = await made;
      if (!item) {
        if (key !== undefined) keyed.delete(slot);
        return bad();
      }
      return marketingOk({ item: marketingCopy(item), duplicate: false });
    },
    list: async (client, to) => {
      if (!MarketingClientId.safeParse(client).success) return bad();
      return marketingOk({ items: marketingCopy(
        of(client).filter((i) => same(i.to, to))) });
    },
    markRead: async (client, to, id) => {
      if (!MarketingClientId.safeParse(client).success) return bad();
      if (!marketingIsId(id)) return bad();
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
