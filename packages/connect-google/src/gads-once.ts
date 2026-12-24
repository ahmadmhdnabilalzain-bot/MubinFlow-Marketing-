// What each of the Google Ads writer's keys has done, kept in the
// store: a key is claimed in one conditional write, "sending" is noted
// before the request leaves, and a repeat sends nothing whatever host
// or restart it comes from.
import { createHash, randomUUID } from "node:crypto";
import {
  marketingStoreLedger, type MarketingStoreOps,
} from "@payroll/marketing/marketing";
import { refuse } from "./answer";
import type { Written } from "./gads-write";

/** How long a holder keeps a key before another may take it over. */
const LEASE_MS = 10 * 60_000;

export type WrittenKeys = ReturnType<typeof writtenKeys>;

export function writtenKeys(store: MarketingStoreOps, client: string,
  now: () => number) {
  const ledger = marketingStoreLedger(store,
    () => new Date(now()).toISOString());
  return {
    /** For one who has looked in the account and found nothing: the
     * next request with this key is sent. */
    async reopen(key: string) {
      const k = `gads:${key}`;
      const e = await ledger.get(client, k);
      if ((e?.steps.sent || e?.steps.doubt) && !e.outcome) {
        await ledger.put(client, k,
          { shape: e.shape, op: e.op, steps: { again: "1" } });
      }
    },
    async take(key: string, asked: object) {
      const k = `gads:${key}`, at = now();
      const shape = createHash("sha256").update(JSON.stringify(asked))
        .digest("hex");
      const e = { shape, op: "gads.create", steps: {}, owner: randomUUID(),
        until: at + LEASE_MS };
      const c = await ledger.lease(client, k, e, at);
      if (c.entry.shape !== shape) {
        // refused with nothing sent: the corrected request takes the key
        if (!c.mine || c.entry.outcome || c.entry.steps.sent) {
          return refuse("invalid-input",
            "that key was used for something else");
        }
        await ledger.put(client, k, e);
      }
      const o = c.entry.outcome;
      if (o?.ok) return { ok: true as const,
        written: o.value as unknown as Written };
      // of this same request only: a corrected one starts clean
      const kept = c.entry.shape === shape ? c.entry.steps : {};
      if (c.entry.steps.sent || kept.doubt) {
        return refuse("provider-error", "outcome unknown: the earlier "
          + "request with this key got no clear answer; check the "
          + "account before trying again");
      }
      if (!c.mine) return refuse("provider-error", "that key is in use "
        + "by another call; repeat it shortly");
      const base = { shape, op: e.op };
      // a refused second send says nothing about the first
      const again: Record<string, string> = kept.again
        ? { again: "1" } : {};
      return { ok: true as const, written: undefined,
        sending: () => ledger.put(client, k, { ...base,
          steps: { sent: "1", ...again }, owner: e.owner,
          until: e.until }),
        unclear: () => ledger.put(client, k, { ...base,
          steps: { sent: "1" } }),
        release: () => ledger.put(client, k, { ...base,
          steps: kept.again ? { doubt: "1" } : {} }),
        done: (w: Written) => ledger.put(client, k, { ...base, steps: {},
          outcome: { ok: true, value: { ...w } } }) };
    },
  };
}
