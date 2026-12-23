// One ledger service for every connector. What each idempotency key
// has done lives in the Store (the collection `connector-ledger`), and
// a key is taken by one conditional write, so a connector acts once
// however many processes share the Store. The seven platform
// connectors take the generic form; email and WhatsApp keep more
// (sends by recipient, items of one send) and take their own forms on
// the same records. Every read there is a `get` by key: counts live in
// one record for each person and Gulf day, items in the record of
// their send; nothing scans a client's ledger.
import { randomUUID } from "node:crypto";
import {
  marketingStoreLedger, type MarketingStoreOps,
} from "@payroll/marketing/marketing";
import type { EmailLedger } from "@payroll/marketing-connect-email";
import type { WaLedger } from "@payroll/marketing-connect-whatsapp";
import { close, read, update } from "./cas";

type Item = Awaited<ReturnType<WaLedger["items"]>>[string];

/** What a platform connector calls its ledger: `get`, `put`, `claim`.
 * The connectors name their own entry types; they are one shape. */
export type PlatformLedger = {
  get(client: string, key: string): Promise<any>;
  put(client: string, key: string, e: any): Promise<void>;
  claim(client: string, key: string, e: any, now: number):
  Promise<{ mine: boolean; entry: any }>;
};

const DAY = 86_400_000;
const LOOKBACK_DAYS = 40;
const day = (ms: number) => new Date(ms + 4 * 3_600_000).toISOString()
  .slice(0, 10);
const CHUNK = 1800;

/** Counts of moments, one record for each person, kind and Gulf day. */
function moments(store: MarketingStoreOps, now: () => string,
  prefix: string) {
  const clock = () => Date.parse(now());
  const key = (who: string, kind: string, ms: number) =>
    `${prefix}:${who}:${kind}:${day(ms)}`;
  return {
    note: async (c: string, who: string, kind: string, at: number) => {
      await update(store, now, c, key(who, kind, at), "moment", (s) => ({
        ...s, [`t${at}-${randomUUID().slice(0, 6)}`]: "1" }));
      await update(store, now, c, `${prefix}-last:${who}:${kind}`,
        "moment", (s) => Number(s.at ?? 0) >= at ? null
          : { at: String(at) });
    },
    count: async (c: string, who: string, kind: string, since: number) => {
      let n = 0;
      const last = clock() + DAY;
      for (let t = Math.max(since, last - LOOKBACK_DAYS * DAY); t <= last;
        t += DAY) {
        n += Object.keys(await read(store, c, key(who, kind, t)))
          .filter((k) => Number(k.slice(1).split("-")[0]) >= since).length;
      }
      return n;
    },
    last: async (c: string, who: string, kind: string) => {
      const at = (await read(store, c, `${prefix}-last:${who}:${kind}`)).at;
      return at === undefined ? undefined : Number(at);
    },
  };
}

/** The ledgers of a host, over its Store. */
export function ledgerService(store: MarketingStoreOps,
  now: () => string) {
  const l = marketingStoreLedger(store, now);
  const email = moments(store, now, "em"), wa = moments(store, now, "wa");
  return {
    /** For Meta, TikTok, YouTube, Google Business Profile, LinkedIn,
     * Snapchat and X: `claim` is one conditional write. */
    connector: (): PlatformLedger => ({ get: l.get, put: l.put,
      claim: l.lease }),
    email: (): EmailLedger => ({
      get: l.get as EmailLedger["get"],
      ...recipients(store, now),
      close: (c, k, outcome) => close(store, now, c, k, outcome),
      claim: async (c, k, e) => {
        const r = await l.claim(c, k, e.shape, e.op);
        return { entry: r.entry as never, fresh: r.claimed };
      },
      count: (c, who, since) => email.count(c, who, "sent", since),
      note: (c, who, at) => email.note(c, who, "sent", at),
    }),
    whatsapp: (): WaLedger => whatsapp(store, now, l, wa),
  };
}

/** Each recipient of an email send is one step of the send's record,
 * claimed and changed by one conditional write. */
function recipients(store: MarketingStoreOps, now: () => string) {
  const set = (c: string, k: string, f: (s: Record<string, string>) =>
    Record<string, string> | null) => update(store, now, c, k, "send", f);
  return {
    claimStep: (c: string, k: string, n: string) => set(c, k, (s) =>
      n in s ? null : { ...s, [n]: "pending" }),
    setStep: async (c: string, k: string, n: string, v: string) => {
      await set(c, k, (s) => ({ ...s, [n]: v }));
    },
    releaseStep: async (c: string, k: string, n: string) => {
      await set(c, k, ({ [n]: _gone, ...rest }) => rest);
    },
  };
}

const name = (item: string) => `i:${item}`;

/** Items of one send live in the send's own record. */
function whatsapp(store: MarketingStoreOps, now: () => string,
  l: ReturnType<typeof marketingStoreLedger>,
  m: ReturnType<typeof moments>): WaLedger {
  const send = (k: string) => `wa:${k}`;
  const set = (c: string, k: string, f: (s: Record<string, string>) =>
    Record<string, string> | null) => update(store, now, c, send(k),
    "wa-send", f);
  return {
    open: async (c, k, shape) => {
      const r = await l.claim(c, send(k), shape, "wa-send");
      return { fresh: r.claimed, shape: r.entry.shape };
    },
    claimItem: (c, k, i) => set(c, k, (s) => name(i) in s ? null
      : { ...s, [name(i)]: JSON.stringify({ state: "claimed" }) }),
    setItem: async (c, k, i, v: Item) => {
      const text = JSON.stringify(v);
      const parts = text.match(new RegExp(`[^]{1,${CHUNK}}`, "g")) ?? [""];
      await set(c, k, (s) => ({ ...drop(s, i), ...(parts.length === 1
        ? { [name(i)]: text } : { [name(i)]: JSON.stringify({
          state: "parts", n: parts.length }), ...Object.fromEntries(
          parts.map((p, n) => [`${name(i)}#${n}`, p])) }) }));
    },
    releaseItem: async (c, k, i) => {
      await set(c, k, (s) => drop(s, i));
    },
    items: async (c, k) => items(await read(store, c, send(k))),
    note: (c, w, kind, at) => m.note(c, w, kind, at),
    last: (c, w, kind) => m.last(c, w, kind),
    count: (c, w, kind, since) => m.count(c, w, kind, since),
  };
}

const drop = (s: Record<string, string>, i: string) => Object.fromEntries(
  Object.entries(s).filter(([k]) => k !== name(i)
    && !k.startsWith(`${name(i)}#`)));

function items(s: Record<string, string>): Record<string, Item> {
  const out: Record<string, Item> = {};
  for (const [k, v] of Object.entries(s)) {
    if (!k.startsWith("i:") || k.includes("#")) continue;
    const first = JSON.parse(v) as { state: string; n?: number };
    out[k.slice(2)] = first.state === "parts" ? JSON.parse(Array.from(
      { length: first.n! }, (_, n) => s[`${k}#${n}`] ?? "").join(""))
      : first as Item;
  }
  return out;
}
