// The writers over the host's own parts: the connect service's key from
// the vault, the client's files, business name and website. None is
// joined unless the connector is on and live.
import {
  auth, fetchHttp, ZERNIO_API, type Http,
} from "@payroll/marketing-connect-zernio";
import type { AdsCampaignPort, AdsPlatform, ServiceRecords }
  from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { adsFormStore } from "./ads-form";
import { clientAssets } from "./ads-assets";
import { mediaPrintOf } from "./ads-print";
import { pgRecords } from "./kv";
import {
  ZERNIO_WRITERS, zernioCampaignPort, type ZernioPortDeps,
} from "./ads-zernio-port";

const HOUR = 36e5;

async function accountOf(key: string, http: Http, profile: string,
  ref: string) {
  const r = await http({ method: "GET", headers: auth(key), url:
    `${ZERNIO_API}/ad-accounts?${new URLSearchParams({ include: "details",
      profileId: profile, limit: "100" })}` });
  const rows = (r.body as { data?: Record<string, any>[] } | null)?.data;
  const a = r.status === 200 ? rows?.find((x) => x.id === ref) : undefined;
  return a && { currency: typeof a.currency === "string" ? a.currency
    : null, timeZone: a.details?.timezone_name ?? a.details?.timezone
    ?? a.timezone ?? null };
}

export async function zernioWriters(h: ProdHost, o: { http?: Http;
  records?: ServiceRecords } = {}):
Promise<Partial<Record<AdsPlatform, AdsCampaignPort>>> {
  const z = h.config.vendors.zernio;
  if (!z.on || !z.live || !z.keySecret) return {};
  const key = await h.vault.open(z.keySecret);
  if (!key) return {};
  const http = o.http ?? fetchHttp;
  const rec = o.records ?? pgRecords(h.db, h.time.iso);
  const forms = adsFormStore(h.db, h.time.iso);
  const assets = clientAssets(h);
  const d: ZernioPortDeps = { key, http, records: rec,
    ms: () => h.time.ms(),
    today: () => new Date(h.time.ms() + 4 * HOUR).toISOString()
      .slice(0, 10),
    form: (order) => forms.read(order),
    identity: async (client, order, x) => (await rec.get<
      Partial<Record<AdsPlatform, string>>>("ads-identity",
      `${client}/${order}`))?.[x],
    account: async (client, _x, ref) => {
      const profile = await rec.get<string>("ads-profile", client);
      return profile ? accountOf(key, http, profile, ref) : undefined;
    },
    address: async (client, file, print) => {
      // a file is kept under its own bytes' name, and the address is
      // refused unless it still holds them
      if (print !== undefined
        && await mediaPrintOf(h)(client, file) !== print) return undefined;
      const r = await h.ports.files.publicAddress(client, file, 24 * 3600);
      return r.ok ? r.url : undefined;
    },
    business: (client) => assets.business(client) };
  return Object.fromEntries(ZERNIO_WRITERS.map((x) =>
    [x, zernioCampaignPort(d, x)]));
}
