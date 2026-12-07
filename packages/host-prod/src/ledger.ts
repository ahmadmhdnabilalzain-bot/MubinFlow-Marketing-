// One ledger service for every connector. What each idempotency key
// has done lives in the Store (the collection `connector-ledger`), and
// a key is taken by one conditional write, so a connector acts once
// however many processes share the Store. The seven platform
// connectors take the generic form; email and WhatsApp keep more
// (sends by recipient, items of one send) and take their own forms,
// built on the same records.
import { randomUUID } from "node:crypto";
import {
  marketingLedgerId, marketingStoreLedger, type MarketingStoreOps,
} from "@payroll/marketing/marketing";
import type { EmailLedger } from "@payroll/marketing-connect-email";
import type { WaLedger } from "@payroll/marketing-connect-whatsapp";

type Item = Awaited<ReturnType<WaLedger["items"]>>[string];
type Moment = Parameters<WaLedger["note"]>[2];

/** What a platform connector calls its ledger: `get`, `put`, `claim`.
 * The connectors name their own entry types; they are one shape. */
export type PlatformLedger = {
  get(client: string, key: string): Promise<any>;
  put(client: string, key: string, e: any): Promise<void>;
  claim(client: string, key: string, e: any, now: number):
  Promise<{ mine: boolean; entry: any }>;
};

const CHUNK = 1800;
const chunks = (text: string): Record<string, string> => Object.fromEntries(
  (text.match(new RegExp(`[^]{1,${CHUNK}}`, "g")) ?? [""])
    .map((c, i) => [`v${i}`, c]));
const unchunk = (steps: Record<string, string>): string => Object.keys(steps)
  .filter((k) => /^v\d+$/.test(k))
  .sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))
  .map((k) => steps[k]).join("");

/** The ledgers of a host, over its Store. */
export function ledgerService(store: MarketingStoreOps,
  now: () => string = () => new Date().toISOString()) {
  const l = marketingStoreLedger(store, now);
  const moments = (prefix: string) => ({
    note: async (client: string, who: string, kind: string, at: number) => {
      await l.claim(client, `${prefix}:${who}:${kind}:${at}:${
        randomUUID().slice(0, 8)}`, "moment", "moment");
    },
    times: async (client: string, who: string, kind: string) => {
      const head = `${prefix}:${who}:${kind}:`;
      const r = await store.list(client, "connector-ledger",
        (x) => x.key.startsWith(head));
      return r.ok ? r.records.map((x) =>
        Number(x.record.key.slice(head.length).split(":")[0])) : [];
    },
  });
  const email = moments("em-m"), wa = moments("wa-m");
  return {
    /** For Meta, TikTok, YouTube, Google Business Profile, LinkedIn,
     * Snapchat and X: `claim` is one conditional write. */
    connector: (): PlatformLedger => ({ get: l.get, put: l.put,
      claim: l.lease }),
    email: (): EmailLedger => ({
      get: l.get as EmailLedger["get"], put: l.put as EmailLedger["put"],
      claim: async (c, k, e) => {
        const r = await l.claim(c, k, e.shape, e.op);
        return { entry: r.entry as never, fresh: r.claimed };
      },
      count: async (c, who, since) =>
        (await email.times(c, who, "sent")).filter((t) => t >= since).length,
      note: (c, who, at) => email.note(c, who, "sent", at),
    }),
    whatsapp: (): WaLedger => whatsapp(store, l, wa),
  };
}

type L = ReturnType<typeof marketingStoreLedger>;
type M = {
  note(c: string, w: string, k: string, at: number): Promise<void>;
  times(c: string, w: string, k: string): Promise<number[]>;
};

function whatsapp(store: MarketingStoreOps, l: L, m: M): WaLedger {
  const sendKey = (k: string) => `wa:${k}`;
  const itemKey = (k: string, i: string) => `wa:${k}~i~${i}`;
  return {
    open: async (c, k, shape) => {
      const r = await l.claim(c, sendKey(k), shape, "wa-send");
      return { fresh: r.claimed, shape: r.entry.shape };
    },
    claimItem: async (c, k, i) =>
      (await l.claim(c, itemKey(k, i), "item", "wa-item")).claimed,
    setItem: async (c, k, i, v: Item) => {
      await l.put(c, itemKey(k, i), { shape: "item", op: "wa-item",
        steps: chunks(JSON.stringify(v)) });
    },
    releaseItem: async (c, k, i) => {
      const id = marketingLedgerId(itemKey(k, i));
      const r = await store.get(c, "connector-ledger", id);
      if (r.ok) await store.remove(c, "connector-ledger", id, r.version);
    },
    items: async (c, k) => {
      const head = `wa:${k}~i~`;
      const r = await store.list(c, "connector-ledger",
        (x) => x.key.startsWith(head));
      return Object.fromEntries((r.ok ? r.records : []).map((x) => {
        const text = unchunk(x.record.steps);
        return [x.record.key.slice(head.length), text
          ? JSON.parse(text) as Item : { state: "claimed" as const }];
      }));
    },
    note: (c, w, kind: Moment, at) => m.note(c, w, kind, at),
    last: async (c, w, kind) => {
      const t = await m.times(c, w, kind);
      return t.length ? Math.max(...t) : undefined;
    },
    count: async (c, w, kind, since) =>
      (await m.times(c, w, kind)).filter((t) => t >= since).length,
  };
}
