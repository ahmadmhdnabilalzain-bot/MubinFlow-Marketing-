# Lift studies, unique reach and Meridian calibration: the names

Verified: 2026-12-14 on Meta's lift studies guide [S31419], Google's
Conversion Lift pages [S31420], Brand Lift set-up [S31421], Unique
Reach definition [S31422] and the Meridian reference [S31417][S31418].
Pages not opened are listed at the end; do not fill them from memory.

Read when a lift result must be read or reported, a client asks what
a lift study can show, reach is quoted across campaigns, or a mix
model must take a test result as its prior. How to judge a result is
in [reading method results](reading-method-results.md) and [incre-
mentality](incrementality.md); this file holds the metric names.

## Map

- Lines 22-50: Meta lift study fields.
- Lines 51-74: Google lift and Brand Lift metric lists.
- Lines 75-95: Google Conversion Lift set-up numbers.
- Lines 96-110: unique reach and frequency.
- Lines 111-151: Meridian calibration names, an example.

## Meta lift study: what the result holds

A study has cells; each cell has a treatment and a control share (the
page's example uses 90 and 10), set by account or campaign. Facebook
randomises the audience, assigning Accounts Center accounts to test
or control. After the start you cannot change the start time or the
treatment share, or remove associated objects; you can extend the end
time while the study has not ended. A Reach and Frequency buy run with
a lift study must sit inside the study's duration [S31419].

Result fields (read with the `cell_id` breakdown) [S31419]:
- `population_reached`, `impressions`, `spend`.
- `conversions_test`, `conversions_control_scaled`,
  `conversions_incremental`, with `conversions_incremental_lower`
  and `_upper` (the interval), `conversions_confidence`,
  `conversions_raw_pValue`, `conversions_incremental_share` and
  `conversions_CPiC` (cost per incremental conversion).
- Multi-cell fields `conversions_multicell_confidence` and
  `conversions_multicell_rank`: empty (null) with one cell.
- The "buyers" fields exist only for studies started before 13 July
  2021; later studies have no buyers metrics and no gender, age or
  country breakdown [S31419].

Reading rule: the sample response on the page shows a negative
`conversions_incremental` with an interval running from about -3,471
to +3,235 and confidence about 0.69. That is "no detectable lift",
not "ads lose sales" [S31419][judgment]. Report the interval, never
the point alone.

## Google lift metric lists

- **Conversion Lift based on users** [S31420]: Incremental
  Conversions (absolute lift), Relative Conversion Lift, Incremental
  Conversion Value, incremental cost per action (spend over
  incremental conversions), incremental return on ad spend (value
  over spend; reported when conversion actions carry values).
- **Conversion Lift based on geography** [S31420]: incremental
  return on ad spend, incremental conversions, incremental
  conversion value, incremental cost. It supports offline data.
- The page says Conversion Lift is not available to every account;
  the client's Google representative must enable it [S31420].
- **Brand Lift**: pick up to 3 metrics from ad recall, awareness,
  association, consideration, favourability, purchase intent and a
  custom metric. All are multi-select answers except purchase intent
  and (optionally) the custom metric. The ad recall question picks
  its verb: "hearing" for audio-only, "viewing" for video-only,
  "encountering" for both. Surveys take up to 48 hours to approve,
  the brand name must match the preferred survey answer, and up to 3
  competitor names can be added [S31421].
- Brand Lift may not collect personal information or ask about
  sensitive topics; a survey that breaks policy can be suspended
  [S31421].

## Google Conversion Lift set-up numbers (users)

All from the set-up page [S31423]:
1. At least 1,000 observed conversions a month; conversions that
   only carry supplementary data do not count.
2. A minimum campaign budget of 5,000 US dollars; the page gives it
   in dollars only, so ask the Google contact what the dirham figure
   is for the client's account.
3. At least one conversion action that is compatible with the study.
4. Holdout up to 50 percent: bigger holdouts give more sample and a
   higher opportunity cost; smaller ones need a longer study.
5. Certainty of lift shown from 50 to 95 percent in 5 point steps;
   aim for 90 percent or more; 50 to 90 is directional. Below 90 the
   tool gives budget guidance to reach 90.
6. Length: 7 days at the least; more than 14 days recommended. A study
   with a long conversion lag that runs under 14 days can lose up to
   17 percent of absolute lift. Food ordering suits 7 to 14 days;
   expensive purchases such as travel need more than 14.
7. Conversion-based bidding (Target CPA, Maximize Conversions, Target
   ROAS) shows higher lift than click-based bidding.

## Unique reach and frequency

- Google's unique reach counts people across devices, formats, sites,
  apps and networks; one person seeing an ad on phone, desktop and
  tablet is 3 impressions and 1 unique user [S31422].
- The two metrics are unique users and average impression frequency
  per user [S31422]. Frequency = impressions / unique users, so it
  only holds for the scope the unique users were counted in.
- Never add the unique users of two campaigns: the page's definition
  is deduplicated within one scope. Whether Google deduplicates across
  campaigns in a given report view was not read [unverified]; take
  the number from a report scoped to all the campaigns, or label the
  total "not deduplicated" [judgment].
- Meta's reach help page did not load as text today [unverified].

## Meridian calibration (API names)

From the ModelSpec and CalibrationSpec reference [S31417][S31418]:
- `ModelSpec(media_prior_type=..., rf_prior_type=...)`: allowed
  values `'roi'`, `'mroi'`, `'contribution'`, `'coefficient'`;
  default `'roi'`. The matching prior parameters in `PriorDistribution`
  are `roi_m`, `mroi_m`, `contribution_m`, `beta_m` for media and
  `roi_rf`, `mroi_rf` and so on for reach and frequency channels.
- `roi_calibration` (media) and `rf_roi_calibration` (reach and
  frequency) take a `CalibrationSpec`: the subset of time the ROI
  prior applies to. Used only when the prior type is `'roi'`.
- `CalibrationSpec(spec=...)` holds either a sequence of `DateRange`
  (applies to all channels) or a sequence of `ChannelCalibrationSpec`
  (one range per channel). The two forms cannot be mixed.
- `roi_calibration_period` and `rf_roi_calibration_period` are
  deprecated; if both forms are set the deprecated one wins and a
  warning is emitted. Use the new arguments.
- The ROI in a calibrated prior: numerator is incremental outcome
  from media run in the calibration period (expected outcome with
  media at history minus with media at zero in that period only);
  denominator is spend in that period. Spend by time period is
  required. Without it, all times are used.
- Other `ModelSpec` arguments the tester meets: `knots`,
  `baseline_geo`, `holdout` (a `HoldoutSpec`), and prior types for
  organic media, organic reach and frequency, and non-media
  treatments (default `'contribution'`) [S31417].
- Meridian GeoX runs geo experiments to calibrate the model
  [S31417].

Worked use: a geo test on a UAE retailer's Meta spend ran from 1 to
28 March and gave an incremental ROAS interval of 1.6 to 2.4. Put the
test dates in a `DateRange` inside `roi_calibration` for that channel
and set the `roi_m` prior to match the interval's centre and width.
Do not apply it to the whole time span: the test says what ROI was in
March, not for the year [S31417][judgment].

## Not opened today

Meta's "About reach metrics" help page (text did not load), Meta's
lift metric glossary, the Google geography lift set-up page's
minimum numbers, any page on cross-campaign deduplicated reach.
