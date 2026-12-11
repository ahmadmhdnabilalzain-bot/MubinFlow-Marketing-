// The free set-up check, run before any page is built: is the store
// ready to sell to this market in this language, in this money? It
// reads `shop`, `localization` and the payment settings (shopify.dev/
// docs/api/storefront/latest, Localization, Country, PaymentSettings,
// read 2026-12-11) and names, in the client's terms, each thing still
// to do. A store that is not ready is an answer, not a failure: the
// list says what the agent or the client does next.
import { marketingOk } from "@payroll/marketing/marketing";
import { gql, tidy, type Ans, type Json } from "./call";
import type { Ctx } from "./ctx";
import { contextOf, marketOf, type Market } from "./market";
import { SETUP } from "./queries";

const WANT: Record<string, string> = { AE: "AED" };

function missing(d: Json, m: Market): string[] {
  const out: string[] = [];
  const countries: Json[] = d.localization?.availableCountries ?? [];
  const here = countries.find((c) => c.isoCode === m.country);
  if (!here) {
    out.push(`The ${m.country} market is not available: in Shopify `
      + "Markets add the country to a published market.");
    return out;
  }
  const want = WANT[m.country];
  if (want && here.currency?.isoCode !== want) out.push(`The ${m.country} `
    + `market sells in ${tidy(here.currency?.isoCode, 5)}, not ${want}: `
    + "set the market's currency.");
  const langs = (here.availableLanguages ?? []).map((l: Json) => l.isoCode);
  if (!langs.includes(m.language)) out.push(`${m.language} is not offered `
    + `for ${m.country}: add the language in Markets and publish its `
    + "translations.");
  const enabled: string[] = d.shop?.paymentSettings
    ?.enabledPresentmentCurrencies ?? [];
  if (want && !enabled.includes(want)) out.push(`${want} is not an `
    + "enabled presentment currency: the client turns it on in their "
    + "payment settings.");
  return out;
}

export async function setupCheck(ctx: Ctx, client: string,
  input: Json | null | undefined): Ans<object> {
  const m = marketOf(input);
  if (!("market" in m)) return m;
  const r = await gql(ctx, client, { query: SETUP,
    variables: contextOf(m.market) });
  if (!r.ok) return r;
  const todo = missing(r.data, m.market);
  const host = r.data.shop?.primaryDomain?.host;
  return marketingOk({ market: m.market, ready: todo.length === 0, todo,
    shop: tidy(r.data.shop?.name, 100),
    /** Give this to the host as `checkoutHosts` for the client. */
    checkoutHosts: typeof host === "string" ? [host] : [] });
}
