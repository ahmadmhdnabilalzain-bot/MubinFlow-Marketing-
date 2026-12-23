// Keeping the Threads and Google Ads sign-ins alive: once a day each
// linked one that is near its end (or whose end is not known) is put on
// the queue for renewal. A sign-in that can no longer be renewed is
// marked lapsed, the client is asked once to connect again, and it is
// not tried again until they do.
import {
  queueClientMessage,
} from "@payroll/marketing-worker-service";
import type { MarketingConnectorCode, MarketingStore }
  from "@payroll/marketing/marketing";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";
import { serviceHost } from "./service-host";

export const RENEWED = ["threads", "google-ads"] as const;
type Renewed = (typeof RENEWED)[number];
const AHEAD = 10 * 86_400_000;

export const isRenewed = (p: unknown): p is Renewed =>
  (RENEWED as readonly string[]).includes(String(p));

const WORDS: Record<Renewed, { en: string; ar: string }> = {
  threads: {
    en: "Your Threads connection has ended. Please open the app and "
      + "connect Threads again.",
    ar: "انتهى ربط حسابك في Threads. افتح التطبيق واربطه من جديد." },
  "google-ads": {
    en: "Your Google Ads connection has ended. Please open the app and "
      + "connect Google Ads again.",
    ar: "انتهى ربط حسابك في Google Ads. افتح التطبيق واربطه من جديد." },
};

/** Puts the day's renewals on the queue and tells each client whose
 * sign-in has lapsed, once. */
export async function renewPass(h: ProdHost, now = h.time.ms()) {
  const all = await h.ports.store.operatorViewClientIds();
  if (!all.ok) return 0;
  const records = pgRecords(h.db, h.time.iso);
  const day = new Date(now).toISOString().slice(0, 10);
  let put = 0;
  for (const client of all.clients) {
    for (const platform of RENEWED) {
      const c = await h.ports.store.get(client, "connection", platform);
      if (!c.ok) continue;
      if (c.record.state === "lapsed") {
        await queueClientMessage({ host: serviceHost(h), records }, {
          client, key: `reconnect/${platform}/${c.record.updatedAt}`,
          ...WORDS[platform] } as never);
        continue;
      }
      const end = c.record.lapsesOn;
      if (c.record.state !== "linked"
        || (end && Date.parse(`${end}T00:00:00Z`) - now > AHEAD)) continue;
      await h.queue.enqueue({ client, kind: "grant-renewal",
        key: `renew:${platform}:${day}`, payload: { platform } });
      put += 1;
    }
  }
  return put;
}

/** A renewal refused for good ends the link as `lapsed`. */
export async function lapseIfDead(store: MarketingStore, client: string,
  platform: unknown, code: MarketingConnectorCode, at: string) {
  if (!isRenewed(platform) || code !== "token-lapsed") return;
  const c = await store.get(client, "connection", platform);
  if (!c.ok || c.record.state !== "linked") return;
  await store.replace(client, "connection", { ...c.record,
    state: "lapsed", updatedAt: at }, c.version);
}
