# Meta Marketing API insights: breakdowns, async jobs, headers

Verified: 2026-12-14 (Insights breakdowns page updated 5 Nov 2026 and
Limits and Best Practices page updated 5 May 2026, both read today)

Map: which breakdowns combine, "Combining breakdowns"; what a breakdown
removes, "Restrictions"; async report jobs, "Async jobs"; headers and
errors, "Headers and errors". Budgets and spend limits are in
[meta-delivery-limits.md](meta-delivery-limits.md).

## Combining breakdowns

Only these permutations are stored [S37200]. Treat any other mix as
unavailable and split it into calls.

- Alone: `age`; `gender`; `country`; `region`; `product_id`;
  `action_type`; `action_target_id`; `action_device`. The only pair
  of demographics is `age, gender`.
- Placement: `publisher_platform`; `publisher_platform,
  impression_device`; `publisher_platform, platform_position`;
  `publisher_platform, platform_position, impression_device`.
- Device and placement: `action_device, impression_device`;
  `action_device, publisher_platform`; `action_device,
  publisher_platform, impression_device`; `action_device,
  publisher_platform, platform_position`; the same with
  `impression_device` added.
- Time of day: `hourly_stats_aggregated_by_advertiser_time_zone` or
  `hourly_stats_aggregated_by_audience_time_zone`, each alone.
- Reactions: `action_reaction`; `action_type, action_reaction`.
- Carousel: `action_carousel_card_id` (or `_name`) alone, or with one of
  `impression_device`, `country`, `age`, `gender`, or `age, gender`.
- App: `app_id, skan_conversion_id`.
- The ones marked with an asterisk on the page (age, gender, country,
  region, placement, device, product, hourly, `action_type`,
  `action_target_id`) can also be joined with `action_type`,
  `action_target_id` and `action_destination`.
- `pa_creator_ig_handle` (partnership ads, per creator) must be the only
  breakdown; with `age`, `gender` or `publisher_platform` it errors.
  Data from 24 September 2026; unresolved handle shows `unknown`.
  Returns only impressions, reach, `inline_link_clicks`, the
  `video_p25_watched_actions` to `video_p100_watched_actions` fields,
  dates, ids and names [S37200].
- Dynamic Creative asset breakdowns (`image_asset`, `video_asset`,
  `body_asset`, `title_asset`, `description_asset`,
  `call_to_action_asset`, `link_url_asset`, `ad_format_asset`) support
  only `impressions`, `clicks`, `spend`, `reach`, `actions`,
  `action_values` [S37200].

## Restrictions

- Never request with any breakdown: `app_store_clicks`,
  `newsfeed_avg_position`, `newsfeed_clicks`, `relevance_score`,
  `newsfeed_impressions` [S37200].
- Hourly breakdowns: no `unique_*` fields, no `video_*` fields; `reach`
  and `frequency` return 0. Data covers the last 13 months; an older
  `start_date` returns nothing [S37200].
- Off-Meta action metrics lose `region`, `dma` and the hourly
  breakdowns (the metric is not returned). They lose `action_device`,
  `action_destination`, `action_target_id`, `product_id`, carousel and
  canvas breakdowns in part: web metrics return without the breakdown
  value and mobile metrics are not returned. On-Meta metrics such as
  impressions and link clicks keep all of them [S37200].
- Breakdown values are estimates. `dma` samples when reach is asked and
  scales small areas up to a power of 2; query impressions too [S37200].
- `video_avg_time_watched_actions` cannot be asked with `region`.
  `frequency_value` goes with `reach` only [S37200].
- Opt-in breakdowns, per ad account, through the feature-settings
  endpoint: `comscore` (`comscore_market`), `impression_device`,
  `time_of_day_viewer_tz`
  (`hourly_stats_aggregated_by_audience_time_zone`) and
  `frequency_value`. After a POST to
  `act_<ID>/insights/feature-settings` with `feature_name`, data shows
  within about 24 hours, going forward only. There is no way to switch
  one off. From 6 August 2026 `impression_device`, the audience-time
  hourly breakdown and `frequency_value` can be empty on a synchronous
  call until the account administrator opts in; an async job still
  returns them [S37200].

## Async jobs

1. `POST <AD_OBJECT>/insights` returns `report_run_id`.
2. Poll that id; the field `async_status` moves through `Job Not
   Started`, `Job Started`, `Job Running` and ends `Job Completed`
   with `async_percent_completion` 100. Other ends: `Job Failed`
   (fix the query), `Job Skipped` (expired; resubmit). From API v25.0 a
   failed run also returns `error_code`, `error_message`,
   `error_subcode`, `error_user_title`, `error_user_msg` [S37201].
3. `GET <AD_REPORT_RUN_ID>/insights` returns the rows, paged.

- A run can take up to an hour including retries. The `report_run_id`
  expires after 30 days; do not store it long term [S37201].
- Reach with a breakdown and a start date over 13 months old: only by
  async, at most 10 requests per ad account per day; watch
  `x-Fb-Ads-Insights-Reach-Throttle`. Beyond that, reach, frequency and
  `cpp` are omitted, with the message `Reach-related metric breakdowns
  are unavailable due to rate limit threshold.` [S37201].
- Export of a finished run: `https://www.facebook.com/ads/ads_insights/
  export_report/` with `report_run_id`, `name`, `format` (csv or xls).
  The page says it is outside the versioned API and its format may
  change [S37201].
- Insights refresh every 15 minutes and stop changing 28 days after
  they are reported [S37201].

## Exact quota and window rules (read 2026-12-14)

- Async reach quota, as written: "To apply breakdowns and still
  retrieve >13-month-old reach values, you can use asynchronous jobs to
  make up to 10 requests per Ad Account per day." Once breached,
  "requests will omit reach and related fields" [S39406]. The 10 a day
  is the only per-day async job quota the Limits page states; async
  jobs otherwise count with sync calls against the app and ad account
  limits and the hourly `ads_insights` quota "(190000 if your app is in
  the Ads API Full access or 600 if your app is in the Dev tier) + 400
  * Number of Active ads - 0.001 * User Errors" [S39405].
- Legacy attribution windows: from 10 June 2025 "standalone inline
  attribution window data will no longer be returned"; inline actions
  fall into `1d_click` or `1d_view` data [S39406]. The reference still
  lists `1d_view, 7d_view, 28d_view, 1d_click, 7d_click, 28d_click,
  1d_ev, dda` among the values of `action_attribution_windows`
  [S39407]. Which of the 7 and 28 day view windows a response carries
  is not stated on either page: request the window and read the
  response; an absent window is [unverified], never zero.
- Feature-settings edge: `act_<ID>/insights/feature-settings` serves
  four breakdown features only; "No metric features are available yet"
  and "The API does not support disabling a feature" [S39409]. No
  creative-enhancement setting lives on that edge; those are set per
  ad in `creative_features_spec` ([Advantage+ creative](
  meta-advantage-creative.md)).

## Headers and errors

- `x-fb-ads-insights-throttle` is JSON with `app_id_util_pct`,
  `acc_id_util_pct` and `ads_api_access_tier`. Example: `{"app_id_util_pct":
  100, "acc_id_util_pct": 10, "ads_api_access_tier": "standard_access"}`
  [S37201].
- Also read `x-ad-account-usage`. Back off before either nears 100
  percent. Sync and async calls count together, per app and per ad
  account [S37201].
- Tiers are now called Limited Access (was Standard) and Full Access
  (was Advanced); the qualification for Full Access fell from 1,500 to
  500 Marketing API calls in 15 days. The permission identifier is
  unchanged [S37201].
- Error 4 with subcode 1504022 `Too many API requests`: global
  throttle; wait and retry. Error 100 with subcode 1487534: too much
  data per call (rows, or points to compute a total); cut the date
  range, ids or fields, avoid `action_target_id` and `product_id` at
  account level [S37201].
- A `filtering` of `STARTS_WITH` or `CONTAIN` does not change the
  summary row; use `IN` [S37201].
- Defaults differ from Ads Manager: from 10 June 2025
  `use_unified_attribution_setting` and `action_report_time` are
  ignored and responses follow Ads Manager (ad set attribution; on-Meta
  actions by impression time, off-Meta by conversion time) [S37201].

## Case

A report for a Dubai retailer: age by placement. `age` and
`publisher_platform` are separate rows in the permutation list, so the
mix `age, publisher_platform` is refused. Run two calls, or pull
`age, gender` and `publisher_platform, platform_position` and join
them by ad id and date.
