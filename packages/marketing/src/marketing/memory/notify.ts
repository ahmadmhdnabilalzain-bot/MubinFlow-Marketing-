// In-memory inboxes, with the contract's item record. For tests and run
// folders only: what is put here ends with the process.
import type { MarketingInboxItem } from "@payroll/contract";
import type { MarketingClock, MarketingNotify } from "../ports";
import { marketingInbox } from "./inbox";

/** Makes empty inboxes. */
export function marketingMemoryNotify(
  clock: MarketingClock, ids: () => string,
): MarketingNotify {
  const clients = new Map<string, Map<string, MarketingInboxItem>>();
  const of = (c: string) => {
    let m = clients.get(c);
    if (!m) clients.set(c, m = new Map());
    return m;
  };
  return marketingInbox(clock, ids, {
    add: async (client, key, item) => {
      const held = of(client).get(key);
      if (held) return held;
      of(client).set(key, item);
      return item;
    },
    all: async (client) => [...of(client).values()],
    replace: async (client, item) => {
      for (const [k, v] of of(client)) {
        if (v.id === item.id) of(client).set(k, item);
      }
    },
  });
}
