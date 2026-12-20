// Where the client app keeps what it needs to tell a client things:
// the devices that said yes, the in-app list the bell reads, and the
// pushes held for the morning. Every read and write names the client
// (LEDGER 4qu). Held in this process, like the sign-in tokens; a file
// (MARKETING_PUSH_FILE) keeps it across a restart when one is set.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import type { NotifyKind, NotifyLang } from "../lib/notify-words";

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
  addInbox(i: InboxItem): Promise<void>;
  inboxOf(client: string, limit?: number): Promise<InboxItem[]>;
  markRead(client: string): Promise<number>;
  hold(h: Held): Promise<void>;
  /** Takes every held push (all clients), oldest first. */
  takeHeld(): Promise<Held[]>;
  /** True the first time a key is seen, false every time after. */
  once(key: string): Promise<boolean>;
}

/** A stable id for one device: the same endpoint gives the same id. */
export const subId = (client: string, key: string) =>
  "psh_" + createHash("sha256").update(`${client}\n${key}`)
    .digest("hex").slice(0, 20);

type Data = { subs: Sub[]; inbox: InboxItem[]; held: Held[];
  seen: string[] };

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
    async hold(h) { d.held.push(h); save(); },
    async takeHeld() { const h = d.held; d.held = []; save(); return h; },
    async once(key) {
      if (d.seen.includes(key)) return false;
      d.seen.push(key);
      if (d.seen.length > 5000) d.seen = d.seen.slice(-4000);
      save();
      return true;
    },
  };
}

type Slot = { __mubinNotify?: NotifyStore };
/** The process's own store. */
export function theNotifyStore(): NotifyStore {
  const g = globalThis as unknown as Slot;
  return (g.__mubinNotify ??= notifyStore(process.env.MARKETING_PUSH_FILE));
}
