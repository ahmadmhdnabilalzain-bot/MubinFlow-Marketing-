// The notification port (LEDGER 4qu): what sends a push, with the real
// one (web push, signed with our keys) and a double for the tests that
// sends nothing. `notify` is the one act: it writes the bell's list,
// then pushes to the client's devices, or holds the push for the
// morning when it is quiet hours in the Gulf and the news can wait.
import { lookup, type LookupAddress, type LookupOptions }
  from "node:dns";
import { Agent } from "node:https";
import { marketingSiteIpPrivate } from "@payroll/contract";
import webpush from "web-push";
import { notificationFor, type NotifyKind, type NotifyLang }
  from "./words";
import { subId, type NotifyStore, type Sub, type WebSub }
  from "./store";
import type { Vapid } from "./vapid";
import { judge } from "../../web-read/src/safe";

export type Payload = { title: string; body: string; url: string;
  tag: string; kind: NotifyKind; lang: NotifyLang };
export type SendResult = "sent" | "gone" | "failed";

export interface PushPort {
  /** Sends one payload to one web device. "gone": it unsubscribed. */
  send(sub: WebSub, payload: Payload): Promise<SendResult>;
}

type Found = (e: Error | null, address?: string | LookupAddress[],
  family?: number) => void;

/** The name lookup of the connection itself: the address connected to
 * is the one judged, whatever the name answered a moment earlier. */
export function publicLookup(host: string, o: LookupOptions,
  done: Found): void {
  lookup(host, { ...o, all: true }, (err, list) => {
    if (err) return done(err);
    const all = list as LookupAddress[];
    if (all.some((a) => marketingSiteIpPrivate(a.address))) {
      return done(new Error("refused: a private address"));
    }
    if (o.all) return done(null, all);
    done(null, all[0]!.address, all[0]!.family);
  });
}

/** The real port: web push over the browser's own push service. A push
 * address comes from a device, so its name is resolved and judged at
 * each send; `allowLocal` is for tests and proofs. */
export function webPushPort(v: Vapid, o: { agent?: Agent;
  allowLocal?: boolean } = {}): PushPort {
  const agent = o.agent ?? (o.allowLocal ? undefined
    : new Agent({ lookup: publicLookup as never }));
  return { async send(sub, payload) {
    try {
      await judge(sub.endpoint, o.allowLocal === true);
      await webpush.sendNotification({ endpoint: sub.endpoint,
        keys: sub.keys }, JSON.stringify(payload), { TTL: 86_400,
        ...(agent ? { agent } : {}),
        vapidDetails: { subject: v.subject, publicKey: v.publicKey,
          privateKey: v.privateKey } });
      return "sent";
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      return code === 404 || code === 410 ? "gone" : "failed";
    }
  } };
}

/** No keys, no push: nothing is sent, nothing is forgotten, and the
 * bell still fills. */
export const offPort: PushPort = { send: async () => "failed" };

/** The test double: remembers what it was asked and sends nothing. */
export function doublePort(gone: string[] = []):
PushPort & { sent: { to: string; payload: Payload }[] } {
  const sent: { to: string; payload: Payload }[] = [];
  return { sent, async send(sub, payload) {
    if (gone.includes(sub.endpoint)) return "gone";
    sent.push({ to: sub.endpoint, payload });
    return "sent";
  } };
}

const GULF_HOURS = 4;
/** The Gulf's hour (0-23) at an instant: the Gulf has no summer time. */
export const gulfHour = (at: Date) =>
  new Date(at.getTime() + GULF_HOURS * 3_600_000).getUTCHours();

/** Quiet hours: 22:00 to 08:00, Gulf time. */
export const quietAt = (at: Date) => {
  const h = gulfHour(at);
  return h >= 22 || h < 8;
};

export type NotifyDeps = { store: NotifyStore; port: PushPort;
  base?: string; now?: () => Date };
export type NotifyAsk = { client: string; kind: NotifyKind; ref?: string;
  /** What this is about: a repeat with it adds and sends nothing new. */
  key?: string };
export type NotifyOut = { id: string; pushed: number; held: boolean;
  /** Another sender has a device now: ask again later. */
  busy?: boolean };

const webSubs = (s: Sub[]) => s.filter((x): x is WebSub =>
  x.kind === "web");

/** Sends to each device once for `id`: claimed before it is sent, so
 * two senders push once, and marked after. */
async function pushTo(d: NotifyDeps, id: string, client: string,
  kind: NotifyKind, ref: string | undefined, at: number):
  Promise<{ n: number; busy: boolean }> {
  const out = { n: 0, busy: false };
  for (const s of webSubs(await d.store.subsOf(client))) {
    const key = `push|${id}|${s.id}`;
    if (await d.store.seen(key)) continue;
    if (!(await d.store.claim(key, at))) {
      out.busy ||= !(await d.store.seen(key));
      continue;
    }
    let r: SendResult | "had" = "failed";
    try {
      // another may have sent and let go since the look above
      r = await d.store.seen(key) ? "had"
        : await sendTo(d, s, kind, ref);
      if (r === "sent") { out.n++; await d.store.once(key); }
      if (r === "gone") await d.store.removeSub(client, s.id);
    } finally {
      if (r !== "sent") await d.store.release(key);
    }
  }
  return out;
}

function sendTo(d: NotifyDeps, s: WebSub, kind: NotifyKind,
  ref: string | undefined) {
  const w = notificationFor(kind, s.lang,
    { ...(d.base ? { base: d.base } : {}), ...(ref ? { ref } : {}) });
  return d.port.send(s, { title: w.title, body: w.body, url: w.url,
    tag: w.tag, kind, lang: s.lang });
}

/** Tells one client: the bell now, the devices now or at 08:00. */
export async function notify(d: NotifyDeps, a: NotifyAsk):
Promise<NotifyOut> {
  const at = (d.now ?? (() => new Date()))();
  const en = notificationFor(a.kind, "en",
    { ...(d.base ? { base: d.base } : {}),
      ...(a.ref ? { ref: a.ref } : {}) });
  const id = subId(a.client,
    a.key ?? `${a.kind}|${a.ref ?? ""}|${at.getTime()}`);
  await d.store.addInbox({ id, client: a.client, kind: a.kind,
    ...(a.ref ? { ref: a.ref } : {}), title: en.title, body: en.body,
    url: en.url, at: at.toISOString(), read: false });
  if (!en.urgent && quietAt(at)) {
    await d.store.hold({ id, client: a.client, kind: a.kind,
      ...(a.ref ? { ref: a.ref } : {}), at: at.toISOString() });
    return { id, pushed: 0, held: true };
  }
  const p = await pushTo(d, id, a.client, a.kind, a.ref, at.getTime());
  return { id, pushed: p.n, held: false, ...(p.busy ? { busy: true } : {}) };
}

/** Sends what was held, once the quiet hours are over; the caller
 * runs it on a timer. A push leaves the held list only once sent.
 * Returns how many pushes went out. */
export async function releaseHeld(d: NotifyDeps): Promise<number> {
  const at = (d.now ?? (() => new Date()))();
  if (quietAt(at)) return 0;
  let n = 0;
  const failed: unknown[] = [];
  for (const h of await d.store.takeHeld(at.getTime())) {
    try {
      const p = await pushTo(d, h.id, h.client, h.kind, h.ref,
        at.getTime());
      n += p.n;
      if (!p.busy) await d.store.doneHeld(h.id);
    } catch (e) { failed.push(e); } // it stays held for a later run
  }
  if (failed.length > 0) throw failed[0];
  return n;
}
