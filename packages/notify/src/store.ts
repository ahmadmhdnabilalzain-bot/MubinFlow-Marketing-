// Where the client app keeps what it needs to tell a client things:
// the devices that said yes, the in-app list the bell reads, and the
// pushes held for the morning. Every read and write names the client
// (LEDGER 4qu). Held in this process, like the sign-in tokens; a file
// (MARKETING_PUSH_FILE) keeps it across a restart when one is set.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import type { NotifyKind, NotifyLang } from "./words";

type Base = { id: string; client: string; user: string;
  lang: NotifyLang; createdAt: string };
export type WebSub = Base & { kind: "web"; endpoint: string;
  keys: { p256dh: string; auth: string } };
export type MobileSub = Base & { kind: "mobile";
  platform: "ios" | "android"; token: string };
export type Sub = WebSub | MobileSub;

export type InboxItem = { id: string; client: string;
  kind: NotifyKind; ref?: string; title: string; body: string;
  url: string; at: string; read: boolean };
export type Held = { id: string; client: string; kind: NotifyKind;
  ref?: string; at: string };

export interface NotifyStore {
  /** Keeps a device; the same endpoint or token again replaces it. */
  addSub(s: Sub): Promise<void>;
  /** Removes one of this client's devices; false if it is not theirs. */
  removeSub(client: string, id: string): Promise<boolean>;
  subsOf(client: string): Promise<Sub[]>;
  /** Adds a line to the bell; the same id again adds nothing. */
  addInbox(i: InboxItem): Promise<void>;
  inboxOf(client: string, limit?: number): Promise<InboxItem[]>;
  markRead(client: string): Promise<number>;
  /** Holds a push; the same id again adds nothing. */
  hold(h: Held): Promise<void>;
  /** Takes the held pushes nobody else holds (all clients), oldest
   * first, for `LEASE_MS`: one not marked done comes back after it. */
  takeHeld(now?: number): Promise<Held[]>;
  /** Forgets a held push that has been sent. */
  doneHeld(id: string): Promise<void>;
  /** Whether a key has been marked. */
  seen(key: string): Promise<boolean>;
  /** True the first time a key is seen, false every time after. */
  once(key: string): Promise<boolean>;
  /** Takes a key for `LEASE_MS` by one conditional write: true for one
   * taker only, until it releases it or the time passes. */
  claim(key: string, now: number): Promise<boolean>;
  /** Lets a claimed key go, for another try. */
  release(key: string): Promise<void>;
}

/** How long a taker keeps a held push before another may. */
export const LEASE_MS = 10 * 60_000;
export type Leased = Held & { until?: number };

/** A stable id for one device: the same endpoint gives the same id. */
export const subId = (client: string, key: string) =>
  "psh_" + createHash("sha256").update(`${client}\n${key}`)
    .digest("hex").slice(0, 20);

type Data = { subs: Sub[]; inbox: InboxItem[]; held: Leased[];
  seen: string[]; claims?: Record<string, number> };

/** The store in memory; with `file`, loaded from it and saved to it. */
export function notifyStore(file?: string): NotifyStore {
  const d: Data = { subs: [], inbox: [], held: [], seen: [] };
  if (file && existsSync(file)) {
    try { Object.assign(d, JSON.parse(readFileSync(file, "utf8"))); }
    catch { /* an unreadable file starts empty */ }
  }
  const save = () => { if (file) writeFileSync(file, JSON.stringify(d)); };
  return {
    async addSub(s) {
      d.subs = d.subs.filter((x) => x.id !== s.id); d.subs.push(s);
      save();
    },
    async removeSub(client, id) {
      const n = d.subs.length;
      d.subs = d.subs.filter((x) => !(x.id === id && x.client === client));
      save();
      return d.subs.length < n;
    },
    async subsOf(client) { return d.subs.filter((x) => x.client === client); },
    async addInbox(i) {
      if (d.inbox.some((x) => x.client === i.client && x.id === i.id)) {
        return;
      }
      d.inbox.push(i);
      // a client's list is kept to its last hundred
      const mine = d.inbox.filter((x) => x.client === i.client);
      if (mine.length > 100) {
        const drop = new Set(mine.slice(0, mine.length - 100)
          .map((x) => x.id));
        d.inbox = d.inbox.filter((x) => !drop.has(x.id));
      }
      save();
    },
    async inboxOf(client, limit = 30) {
      return d.inbox.filter((x) => x.client === client).reverse()
        .slice(0, limit);
    },
    async markRead(client) {
      let n = 0;
      for (const i of d.inbox) if (i.client === client && !i.read) {
        i.read = true; n++;
      }
      save();
      return n;
    },
    async hold(h) {
      if (!d.held.some((x) => x.id === h.id)) d.held.push(h);
      save();
    },
    async takeHeld(now = Date.now()) {
      const free = d.held.filter((h) => (h.until ?? 0) <= now);
      for (const h of free) h.until = now + LEASE_MS;
      save();
      return free.map(({ until: _u, ...h }) => h);
    },
    async doneHeld(id) {
      d.held = d.held.filter((h) => h.id !== id); save();
    },
    async claim(key, now) {
      const claims = (d.claims ??= {});
      if ((claims[key] ?? 0) > now) return false;
      claims[key] = now + LEASE_MS;
      save();
      return true;
    },
    async release(key) { delete d.claims?.[key]; save(); },
    async seen(key) { return d.seen.includes(key); },
    async once(key) {
      if (d.seen.includes(key)) return false;
      d.seen.push(key);
      if (d.seen.length > 5000) d.seen = d.seen.slice(-4000);
      save();
      return true;
    },
  };
}

/** A store that finds its real one on first use (the host may open
 * after the process starts); every call goes to what it found. */
export function lazyStore(open: () => Promise<NotifyStore>):
NotifyStore {
  let got: Promise<NotifyStore> | undefined;
  const s = () => (got ??= open());
  return {
    addSub: async (x) => (await s()).addSub(x),
    removeSub: async (c, i) => (await s()).removeSub(c, i),
    subsOf: async (c) => (await s()).subsOf(c),
    addInbox: async (x) => (await s()).addInbox(x),
    inboxOf: async (c, l) => (await s()).inboxOf(c, l),
    markRead: async (c) => (await s()).markRead(c),
    hold: async (h) => (await s()).hold(h),
    takeHeld: async (n) => (await s()).takeHeld(n),
    doneHeld: async (i) => (await s()).doneHeld(i),
    seen: async (k) => (await s()).seen(k),
    once: async (k) => (await s()).once(k),
    claim: async (k, n) => (await s()).claim(k, n),
    release: async (k) => (await s()).release(k),
  };
}
