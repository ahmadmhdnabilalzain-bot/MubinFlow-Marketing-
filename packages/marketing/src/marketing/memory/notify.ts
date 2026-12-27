// Inboxes held in memory, with the contract's item record; and the rules
// of an item, which the kept forms share. A host that keeps them writes
// each change before it is answered.
import {
  MarketingClientId, MarketingInboxItem, marketingIsId,
  marketingLowerIdsOnly,
} from "@payroll/contract";
import {
  marketingCopy, marketingGuard, marketingIsKey, marketingOk,
  marketingRefuse,
  type MarketingClock, type MarketingNotify, type MarketingRecipient,
} from "../ports";

export const marketingSameRecipient = (a: MarketingRecipient,
  b: MarketingRecipient) => a.kind === b.kind && (a.kind === "operator"
  || (b.kind === "user" && a.userId === b.userId));

const bad = () => marketingRefuse("invalid-input", "not a valid item");

type Put = Parameters<MarketingNotify["put"]>[1];

/** Whether this may be put at all. */
export function marketingInboxAsked(client: string, input: Put): boolean {
  if (!MarketingClientId.safeParse(client).success) return false;
  const refs = input?.refersTo;
  if (Array.isArray(refs) && !refs.every((r) =>
    typeof r !== "string" || marketingLowerIdsOnly(r))) return false;
  const key = input?.idempotencyKey;
  return key === undefined || marketingIsKey(key);
}

/** The item a put makes, or null where it cannot be one. */
export async function marketingInboxItem(client: string, input: Put,
  clock: MarketingClock, ids: () => string):
  Promise<MarketingInboxItem | null> {
  const now = await clock.now();
  if (!now.ok) return null;
  const item = MarketingInboxItem.safeParse({ id: ids(), client,
    to: input?.to, kind: input?.kind, refersTo: input?.refersTo,
    at: now.instant, read: false });
  return item.success ? item.data : null;
}

/** A write that failed: a line in the log, and "not sent". */
export function marketingInboxLost(client: string, kind: string,
  why: unknown) {
  console.error(JSON.stringify({ level: "error", client, kind,
    msg: "a notice could not be stored",
    why: why instanceof Error ? why.message : String(why) }));
  return marketingRefuse("store-failed", "the notice was not stored");
}

/** One change of the inboxes, as a host keeps it. */
export type MarketingInboxLine =
  | { client: string; item: MarketingInboxItem; key?: string | undefined }
  | { client: string; read: string };

export type MarketingInboxKeeper = {
  /** What was written before, oldest first. */
  had: readonly MarketingInboxLine[];
  /** Writes one change; throws if it cannot. */
  keep(line: MarketingInboxLine): Promise<void>;
};

/** Makes the inboxes: empty, or as `kept` left them. */
export function marketingMemoryNotify(clock: MarketingClock,
  ids: () => string, kept?: MarketingInboxKeeper): MarketingNotify {
  const items = new Map<string, MarketingInboxItem[]>();
  const of = (c: string) => {
    let l = items.get(c);
    if (!l) items.set(c, l = []);
    return l;
  };
  // A key is claimed before the item is made, so puts made at the same
  // moment with one key make one item.
  const keyed = new Map<string, Promise<MarketingInboxItem | null>>();
  for (const line of kept?.had ?? []) {
    if ("read" in line) {
      const it = of(line.client).find((i) => i.id === line.read);
      if (it) it.read = true;
      continue;
    }
    of(line.client).push(marketingCopy(line.item));
    if (line.key !== undefined) keyed.set(`${line.client}|${line.key}`,
      Promise.resolve(of(line.client).at(-1)!));
  }
  const make = async (client: string, input: Put) => {
    const item = await marketingInboxItem(client, input, clock, ids);
    if (!item) return null;
    // written before anyone is told it was sent
    await kept?.keep({ client, item,
      ...input.idempotencyKey ? { key: input.idempotencyKey } : {} });
    of(client).push(item);
    return item;
  };
  const port: MarketingNotify = {
    put: async (client, input) => {
      if (!marketingInboxAsked(client, input)) return bad();
      const key = input?.idempotencyKey;
      const slot = `${client}|${key}`;
      const first = key === undefined ? undefined : keyed.get(slot);
      if (first) {
        const old = await first;
        return old ? marketingOk({ item: marketingCopy(old),
          duplicate: true }) : bad();
      }
      const made = make(client, input);
      if (key !== undefined) keyed.set(slot, made.catch(() => null));
      try {
        const item = await made;
        if (!item) {
          if (key !== undefined) keyed.delete(slot);
          return bad();
        }
        return marketingOk({ item: marketingCopy(item), duplicate: false });
      } catch (e) {
        if (key !== undefined) keyed.delete(slot);
        return marketingInboxLost(client, input.kind, e);
      }
    },
    list: async (client, to) => {
      if (!MarketingClientId.safeParse(client).success) return bad();
      return marketingOk({ items: marketingCopy(of(client)
        .filter((i) => marketingSameRecipient(i.to, to))) });
    },
    markRead: async (client, to, id) => {
      if (!MarketingClientId.safeParse(client).success) return bad();
      if (!marketingIsId(id)) return bad();
      const item = of(client).find((i) => i.id === id);
      if (!item || !marketingSameRecipient(item.to, to)) {
        return marketingRefuse("not-found", "not in this inbox");
      }
      await kept?.keep({ client, read: id });
      item.read = true;
      return marketingOk({ item: marketingCopy(item) });
    },
  };
  return marketingGuard(port, "invalid-input");
}
