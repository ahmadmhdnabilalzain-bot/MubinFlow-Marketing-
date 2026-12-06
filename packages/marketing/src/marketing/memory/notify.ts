// In-memory inboxes.
import {
  marketingCopy, marketingOk, marketingRefuse, type MarketingClock,
  type MarketingInboxItem, type MarketingNotify, type MarketingRecipient,
} from "../ports";

const KIND = /^[a-z][a-z0-9-]{0,39}$/;
const USER = /^.{1,80}$/;
const same = (a: MarketingRecipient, b: MarketingRecipient) =>
  a.kind === b.kind && (a.kind === "operator"
    || (b.kind === "user" && a.userId === b.userId));

function valid(to: MarketingRecipient): boolean {
  return to?.kind === "operator"
    || (to?.kind === "user" && USER.test(to.userId));
}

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
  return {
    put: async (client, input) => {
      if (!valid(input.to) || !KIND.test(input.kind)
        || !Array.isArray(input.refersTo)
        || input.refersTo.some((r) => typeof r !== "string")) {
        return marketingRefuse("invalid-input", "recipient, kind or refs");
      }
      const now = await clock.now();
      if (!now.ok) return marketingRefuse("invalid-input", "no clock");
      const item: MarketingInboxItem = { id: ids(), client,
        to: marketingCopy(input.to), kind: input.kind,
        refersTo: [...input.refersTo], at: now.instant, read: false };
      of(client).push(item);
      return marketingOk({ item: marketingCopy(item) });
    },
    list: async (client, to) => marketingOk({
      items: marketingCopy(of(client).filter((i) => same(i.to, to))),
    }),
    markRead: async (client, to, id) => {
      const item = of(client).find((i) => i.id === id);
      if (!item) return marketingRefuse("not-found", "no such item");
      if (!same(item.to, to)) {
        return marketingRefuse("not-found", "not in this inbox");
      }
      item.read = true;
      return marketingOk({ item: marketingCopy(item) });
    },
  };
}
