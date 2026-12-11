# @payroll/marketing-ad-report

One shape for daily ad spend across Meta, Google, TikTok, Snapchat
and LinkedIn, and a join to CRM revenue by campaign and click id.

- `DailySpend`: one row per network, campaign and day. Money in major
  units of its currency. A count a network did not give is `null`.
- `fromContractRows` (TikTok, Snapchat, LinkedIn), `fromMetaSpend`,
  `fromMetaResults`, `fromGoogleDaily`: read what each connector
  returns. A row that cannot be read is listed in `notRead`, never
  dropped and never shown as 0.
- `joinRevenue`: revenue by campaign. A sale is tied by its click id
  first, then by its own network and campaign. Sales with no match,
  and sales in a currency other than the spend's, are listed apart,
  never added in.

Method after fivetran/dbt_ad_reporting (Apache-2.0); see `NOTICE`.
