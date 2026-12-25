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
import { pgRecords } from "./kv";
import {
  ZERNIO_WRITERS, zernioCampaignPort, type ZernioPortDeps,
} from "./ads-zernio-port";
import { filmLookup } from "./youtube-film";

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

/** An address the platform can fetch. A logo is not stored as a public
 * file, so the copy the ad shows is kept as one (same bytes, same name). */
async function addressOf(h: ProdHost, client: string, file: string) {
  let ref = file;
  if (file.split("/")[1] === "logo") {
    const got = await h.ports.files.read(client, file);
    if (!got.ok) return undefined;
    const put = await h.ports.files.put(client, { purpose: "media",
      extension: file.split(".").pop()!, bytes: got.bytes });
    if (!put.ok) return undefined;
    ref = put.ref;
  }
  const r = await h.ports.files.publicAddress(client, ref, 24 * 3600);
  return r.ok ? r.url : undefined;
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
    address: (client, file) => addressOf(h, client, file),
    business: (client) => assets.business(client),
    film: filmLookup(http) };
  return Object.fromEntries(ZERNIO_WRITERS.map((x) =>
    [x, zernioCampaignPort(d, x)]));
}
