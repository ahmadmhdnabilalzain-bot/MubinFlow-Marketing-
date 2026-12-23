// The only queries the connector sends, written here as fixed text:
// a caller passes numbers and days, never query text, so what goes to
// Google Ads is always a SELECT of these fields (Google Ads Query
// Language, https://developers.google.com/google-ads/api/docs/query/
// overview, read 2026-12-10). A day range is a BETWEEN of two
// validated calendar days; a removed item is left out.
export type Range = { startDate: string; endDate: string };

const M = "metrics.cost_micros, metrics.impressions, metrics.clicks, "
  + "metrics.conversions, metrics.conversions_value";
const between = (r: Range) => `segments.date BETWEEN '${r.startDate}' `
  + `AND '${r.endDate}'`;

export const GAQL = {
  structure: () => "SELECT customer_client.id, "
    + "customer_client.descriptive_name, customer_client.level, "
    + "customer_client.manager, customer_client.status, "
    + "customer_client.currency_code, customer_client.time_zone "
    + "FROM customer_client",
  campaigns: (r: Range) => "SELECT campaign.id, campaign.name, "
    + "campaign.status, campaign.advertising_channel_type, "
    + "campaign.bidding_strategy_type, campaign_budget.amount_micros, "
    + `customer.currency_code, ${M} FROM campaign WHERE ${between(r)} `
    + "AND campaign.status != 'REMOVED' ORDER BY campaign.id",
  adGroups: (r: Range) => "SELECT ad_group.id, ad_group.name, "
    + "ad_group.status, ad_group.type, ad_group.cpc_bid_micros, "
    + `campaign.id, customer.currency_code, ${M} FROM ad_group `
    + `WHERE ${between(r)} AND ad_group.status != 'REMOVED' `
    + "ORDER BY ad_group.id",
  keywords: (r: Range) => "SELECT ad_group_criterion.criterion_id, "
    + "ad_group_criterion.keyword.text, "
    + "ad_group_criterion.keyword.match_type, "
    + "ad_group_criterion.status, ad_group_criterion.negative, "
    + "ad_group.id, campaign.id, customer.currency_code, "
    + `${M} FROM keyword_view WHERE ${between(r)} `
    + "AND ad_group_criterion.status != 'REMOVED' "
    + "ORDER BY ad_group_criterion.criterion_id",
  searchTerms: (r: Range) => "SELECT search_term_view.search_term, "
    + "search_term_view.status, campaign.id, ad_group.id, "
    + `customer.currency_code, ${M} FROM search_term_view `
    + `WHERE ${between(r)} ORDER BY metrics.cost_micros DESC`,
  /** One campaign's status, a removed one included. */
  campaignStatus: (id: string) => "SELECT campaign.id, campaign.status "
    + `FROM campaign WHERE campaign.id = ${Number(id)}`,
  campaignNamed: (name: string) => "SELECT campaign.id, campaign.name, "
    + "campaign.status FROM campaign WHERE campaign.name = '"
    + `${name.replace(/[\\']/g, "\\$&")}' `
    + "AND campaign.status != 'REMOVED'",
  adsOfCampaign: (id: string) => "SELECT ad_group_ad.resource_name "
    + `FROM ad_group_ad WHERE campaign.id = ${Number(id)} `
    + "AND ad_group_ad.status != 'REMOVED'",
  daily: (r: Range) => "SELECT segments.date, campaign.id, "
    + `campaign.name, customer.currency_code, ${M} FROM campaign `
    + `WHERE ${between(r)} ORDER BY segments.date, campaign.id`,
} as const;
