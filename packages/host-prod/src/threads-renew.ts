// Keeping the clients' sign-ins alive: once a day each linked one
// that is near its end (or whose end is not known) is put on
// the queue for renewal. A sign-in that can no longer be renewed is
// marked lapsed, the client is asked once to connect again, and it is
// not tried again until they do.
import {
  queueClientMessage,
} from "@payroll/marketing-worker-service";
import type { MarketingConnectorCode, MarketingStore }
  from "@payroll/marketing/marketing";
import type { ProdHost } from "./build";
import { OWNER } from "./registry";
import { pgRecords } from "./kv";
import { serviceHost } from "./service-host";

/** Every platform a client signs in to on this host can be renewed. */
export const RENEWED = Object.keys(OWNER);
const AHEAD = 10 * 86_400_000;

export const isRenewed = (p: unknown): p is string =>
  RENEWED.includes(String(p));

const NAMES: Record<string, string> = { instagram: "Instagram",
  facebook: "Facebook", "meta-ads": "Meta ads", tiktok: "TikTok",
  "tiktok-ads": "TikTok ads", youtube: "YouTube", linkedin: "LinkedIn",
  "linkedin-ads": "LinkedIn ads", x: "X", snapchat: "Snapchat",
  "snapchat-ads": "Snapchat ads", threads: "Threads",
  "google-ads": "Google Ads",
  "google-business-profile": "Google Business Profile" };

/** Held in English until the Arabic passes the gate (4wa). */
const words = (p: string) => {
  const name = NAMES[p] ?? p;
  const en = `Your ${name} connection has ended. Please open the app and `
    + `connect ${name} again.`;
  return { en, ar: p === "threads" || p === "google-ads"
    ? `انتهى ربط حسابك في ${name}. افتح التطبيق واربطه من جديد.` : en };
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
          ...words(platform) } as never);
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
