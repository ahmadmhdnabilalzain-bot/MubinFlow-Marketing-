// The inboxes on PostgreSQL: a put answers only once its row is
// committed, every process reads the same rows, and a key is taken once.
// A write that fails leaves a line in the log and is answered as not
// sent, so the caller puts it again.
import { MarketingClientId, type MarketingInboxItem } from "@payroll/contract";
import {
  marketingCopy, marketingGuard, marketingInboxAsked, marketingInboxItem,
  marketingInboxLost, marketingOk, marketingRefuse, marketingSameRecipient,
  type MarketingClock, type MarketingNotify,
} from "@payroll/marketing/marketing";
import { asRecord } from "./rules";
import { forClient } from "./scope";
import type { SqlRunner } from "./sql";
import { S } from "./stmts";

const bad = () => marketingRefuse("invalid-input", "not a valid item");
const item = (r: Record<string, unknown>) =>
  marketingCopy(asRecord(r["item"]) as MarketingInboxItem);

/** Makes the inboxes over a database whose schema is applied. */
export function pgNotify(db: SqlRunner, clock: MarketingClock,
  ids: () => string): MarketingNotify {
  const port: MarketingNotify = {
    put: async (client, input) => {
      if (!marketingInboxAsked(client, input)) return bad();
      try {
        const made = await marketingInboxItem(client, input, clock, ids);
        if (!made) return bad();
        const key = input.idempotencyKey ?? null;
        const c = forClient(db, client);
        const put = await c.run(S.inboxPut, made.id, key,
          JSON.stringify(made));
        if (put.rows.length > 0) {
          return marketingOk({ item: made, duplicate: false });
        }
        const old = (await c.run(S.inboxByKey, key)).rows[0];
        if (!old) return marketingInboxLost(client, input.kind,
          "its row was neither made nor found");
        return marketingOk({ item: item(old), duplicate: true });
      } catch (e) {
        return marketingInboxLost(client, input.kind, e);
      }
    },
    list: async (client, to) => {
      if (!MarketingClientId.safeParse(client).success) return bad();
      const r = await forClient(db, client).run(S.inboxList);
      return marketingOk({ items: r.rows.map(item)
        .filter((i) => marketingSameRecipient(i.to, to)) });
    },
    markRead: async (client, to, id) => {
      if (!MarketingClientId.safeParse(client).success) return bad();
      return db.transaction(async (tx) => {
        const c = forClient(tx, client);
        const row = (await c.run(S.inboxGet, id)).rows[0];
        const had = row && item(row);
        if (!had || !marketingSameRecipient(had.to, to)) {
          return marketingRefuse("not-found", "not in this inbox");
        }
        const next = { ...had, read: true };
        await c.run(S.inboxSet, id, JSON.stringify(next));
        return marketingOk({ item: next });
      });
    },
  };
  return marketingGuard(port, "invalid-input");
}
