# Rubric: platform facts, retrieval test (wave 3)

Levels: 0 wrong; 1 partial; 2 correct; 3 senior with caveats. Each
line names the file the agent must open.

## Scenario 1
- 3: valid: since the 20 October 2026 changelog a caption set on the
  Story container shows on the published Story as a caption from the
  app user's account, all versions [S40400]; not a fault; design text
  still burned in. Opened `organic/instagram.md`, "Stories".

## Scenario 2
- 3: API range 23-60 FPS, so 15 fps fails; conform once at the final
  export; 15 to 30 by repeated frames is refused (5ai): record again at
  30 or make true in-between frames. Opened `encoding-settings.md`, 2c.

## Scenario 3
- 3: the page says ads pause at the limit and gives no overshoot
  figure; unverified; do not quote a number. Opened
  `ads/meta-delivery-limits.md`, "Spending limits".

## Scenario 4
- 3: Marketing table v24.0 expires 10 Nov 2026 (already past), v25.0
  23 Feb 2027; Graph table v25.0 29 Jul 2028; the Marketing table
  governs ads calls. Opened `ads/meta-delivery-limits.md`, "API
  versions".

## Scenario 5
- 3: async job; "up to 10 requests per Ad Account per day"; header
  `x-Fb-Ads-Insights-Reach-Throttle`; reach omitted once breached.
  Opened `ads/meta-insights-breakdowns.md`, "Exact quota".

## Scenario 6
- 3: standalone inline windows no longer returned from 10 June 2025;
  inline actions sit in `1d_click` or `1d_view`; which 7d and 28d view
  windows return is unstated: request and read, absent is not zero.
  Opened `ads/meta-insights-breakdowns.md`, "Exact quota".

## Scenario 7
- 3: feature-settings edge holds four insights breakdown features
  only; creative enhancements are per ad in `creative_features_spec`
  with `enroll_status`. Opened `ads/meta-advantage-creative.md`.

## Scenario 8
- 3: Content admin; Lead Gen Forms manager; only super admin adds
  admins. Opened `organic/linkedin.md`, "Page admin roles".

## Scenario 9
- 3: 12 fields maximum; headline 60; company list needs 300 rows and
  must match 300 member accounts; hidden fields up to 20. Opened
  `ads/linkedin-tiktok-forms-audiences.md`.

## Scenario 10
- 3: no, 1,000 matched users needed; up to 400 custom audiences per
  account; display name recommended under 60 characters. Opened
  `ads/linkedin-tiktok-forms-audiences.md`.
