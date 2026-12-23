// The campaign a create with no clear answer may have made, looked for
// by its own name. One create is one transaction, so what is there is
// whole. Only a clear "no such campaign" lets it be sent again.
import { createAdsReader, type AdsOptions } from "./gads-auth";
import { GAQL } from "./gads-query";
import type { Written } from "./gads-write";

export type FoundCampaign = { kind: "found"; written: Written }
  | { kind: "none" } | { kind: "unclear" };

const UNCLEAR: FoundCampaign = { kind: "unclear" };

export async function findCampaign(o: AdsOptions, customer: string,
  name: string): Promise<FoundCampaign> {
  const op = createAdsReader(o).begin();
  const rows = async (query: string): Promise<any[] | null> => {
    const r = await op.search(customer, query);
    // a further page means more than we can judge
    if (!r.ok || r.json.nextPageToken) return null;
    return Array.isArray(r.json.results) ? r.json.results : [];
  };
  const found = await rows(GAQL.campaignNamed(name));
  if (!found) return UNCLEAR;
  if (found.length === 0) return { kind: "none" };
  const c = found[0]?.campaign;
  // two of one name, or one that is not paused as we made it
  if (found.length > 1 || c?.status !== "PAUSED") return UNCLEAR;
  const id = String(c.id);
  const ads = (await rows(GAQL.adsOfCampaign(id)))?.map((x) =>
    x.adGroupAd?.resourceName).filter((x) => typeof x === "string");
  if (!ads?.length) return UNCLEAR;
  const campaign = `customers/${customer}/campaigns/${id}`;
  return { kind: "found", written: { applied: true,
    validatedOnly: false, campaign, resources: [campaign, ...ads] } };
}
