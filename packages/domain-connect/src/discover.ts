// Discovery (spec: "DNS Provider Discovery"): the name servers say who
// holds the zone; the TXT record `_domainconnect.<zone>` names the
// provider's Domain Connect host; `https://<host>/v2/<zone>/settings`
// says what that provider offers. Whether our own template is onboarded
// is a separate question (`/v2/domainTemplates/providers/<id>/services/
// <service>`: 200 yes, 404 no). Nothing here changes anything.
import { publicHost, type Http }
  from "@payroll/marketing-site-deploy";
import { type Lookup } from "./doh";
import { type Provider, providerOf } from "./providers";
import { MARKETING_TEMPLATE, type MarketingTemplate } from "./template";
import { marketingOffer, type MarketingOffer } from "./offer";

export type DcSettings = {
  providerId: string; providerName: string; urlAPI: string;
  urlSyncUX?: string; urlAsyncUX?: string; urlControlPanel?: string;
};
export type TemplateState = "supported" | "not-onboarded" | "unknown";
export type Discovery = {
  domain: string; zone: string; nameServers: string[];
  provider: Provider;
  /** The working methods now, and what changes after our template. */
  offer: MarketingOffer;
  domainConnect: { offered: boolean; settings?: DcSettings | undefined;
    template: TemplateState; note: string };
};

const clean = (d: string) => d.trim().toLowerCase()
  .replace(/^https?:\/\//, "").replace(/[/?#].*$/, "").replace(/\.$/, "");

/** The zone is the nearest name above the domain that has name servers. */
async function findZone(lk: Lookup, domain: string) {
  const labels = domain.split(".");
  for (let i = 0; i <= labels.length - 2; i++) {
    const zone = labels.slice(i).join(".");
    const ns = await lk.ns(zone);
    if (ns.length) return { zone, ns };
  }
  throw new Error(`no name servers found for ${domain}`);
}

/** A plain https address of a public host, no port or login. */
function publicUrl(v: string): boolean {
  if (!URL.canParse(v)) return false;
  const u = new URL(v);
  return u.protocol === "https:" && !u.port && !u.username && !u.password
    && publicHost(u.hostname);
}

async function settingsOf(http: Http, lk: Lookup, zone: string) {
  const txt = (await lk.txt(`_domainconnect.${zone}`))[0];
  if (!txt) return { why: "no _domainconnect record on the zone" };
  // The value is a URL prefix and may carry a path (Cloudflare's does).
  const prefix = txt.replace(/^https?:\/\//, "").replace(/\/$/, "");
  // the record is the client's to write: only a public host is asked
  if (!publicUrl(`https://${prefix}`)) {
    return { why: "the _domainconnect record names no public host" };
  }
  try {
    const r = await http({ method: "GET", headers: {},
      url: `https://${prefix}/v2/${zone}/settings` });
    if (r.status !== 200) return { why: `settings answered ${r.status}` };
    const s = JSON.parse(new TextDecoder().decode(r.body)) as DcSettings;
    return s.providerId && s.urlAPI && publicUrl(s.urlAPI)
      ? { settings: s }
      : { why: "settings had no providerId or urlAPI" };
  } catch (e) {
    return { why: `settings could not be read: ${(e as Error).message}` };
  }
}

async function templateState(
  http: Http, s: DcSettings, t: MarketingTemplate,
): Promise<TemplateState> {
  try {
    const r = await http({ method: "GET", headers: {}, url: `${s.urlAPI}`
      + `/v2/domainTemplates/providers/${t.providerId}/services/`
      + t.serviceId });
    return r.status === 200 ? "supported"
      : r.status === 404 ? "not-onboarded" : "unknown";
  } catch { return "unknown"; }
}

/** Who holds the zone, and whether Domain Connect can be used on it. */
export async function marketingDiscover(
  domain: string, http: Http, lk: Lookup,
  template: MarketingTemplate = MARKETING_TEMPLATE,
): Promise<Discovery> {
  const d = clean(domain);
  const { zone, ns } = await findZone(lk, d);
  const provider = providerOf(ns);
  const { settings, why } = await settingsOf(http, lk, zone);
  const tpl = settings && settings.urlSyncUX
    ? await templateState(http, settings, template) : "unknown";
  const note = settings?.urlSyncUX ? (tpl === "supported"
    ? "one link will do it"
    : "the provider offers Domain Connect, but our template is "
      + `${tpl === "not-onboarded" ? "not onboarded there" : "unchecked"}`)
    : (why ?? "the provider has no synchronous Domain Connect flow");
  return { domain: d, zone, nameServers: ns, provider,
    offer: marketingOffer(provider, ns, Boolean(settings?.urlSyncUX)),
    domainConnect: { offered: Boolean(settings?.urlSyncUX), settings,
      template: tpl, note } };
}
