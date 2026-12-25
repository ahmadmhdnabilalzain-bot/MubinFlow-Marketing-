# UTM case: how mixed case splits rows, and the fix

Verified: 2026-12-14 on Google Analytics Help [S37010][S37011]
[S37004]. The normalisation rule is the agency's [judgment].

Read when a report lists the same source twice, campaign cost will
not join to sessions, or before any link is built. Tagging rules are
in [UTM convention](utm-convention.md).

## What GA4 does with case

- Parameter values are case sensitive: `utm_source=google` and
  `utm_source=Google` are two values [S37010]. `Meta` and `meta` are
  two sources; `SpringSale` and `Spring_Sale` are two campaigns
  (spelling and separators split rows just as case does) [S37010].
- Each distinct value is its own row in Traffic acquisition, in
  Source / medium and in Campaign. Sessions, users, key events and
  revenue are divided between the rows; no total is lost, but each
  row looks smaller than it is.
- Default channel group rules read the source and medium without
  regard to case [S66], so the channel can be right while the source
  rows are split ([default channel group](ga4-default-channel-group.md)).
- Campaign data import joins only on exact matches of `utm_source`,
  `utm_medium`, `utm_campaign` and date: "Facebook" does not match
  "facebook", so cost is left unjoined [S37011].
- Source Group (11 June 2026) maps common source spellings of
  Facebook, Instagram and TikTok to one value in reports. It does
  not repair the raw `utm_source` rows, the BigQuery export or an
  import join [S37004].
- Rows already collected cannot be merged in GA4. Fix the links;
  the old rows stay split in that period [judgment].

## Normalisation rule

1. Lowercase every `utm_*` value at the link builder, with letters,
   digits, hyphens and underscores only. A value with a capital is
   rejected by the builder, not corrected later [judgment].
2. One spelling per platform, written in the register of allowed
   sources (`facebook`, `instagram`, `google`, `tiktok`, `email`; see
   [the convention](utm-convention.md)). A new spelling needs an entry
   first [judgment].
3. Campaign names follow the [naming rules](naming-conventions.md);
   the same string goes into the ad platform, the cost import file
   and the link [judgment].
4. In SQL and dashboards compare with `LOWER()` on both sides; never
   join cost to sessions on raw strings [judgment].

## Check and worked case

List distinct `session_source` and `session_medium` for the last 28
days; flag any pair that is equal after lowercasing.

Worked case (invented figures): a Dubai dental clinic shows
`Facebook / paid_social` 400 sessions and `facebook / paid_social`
300. Together 700, one source. After the fix the new links produce
one row. Cost import for `facebook` joins the 300 only, so cost per
session looks 2.3 times too high until the old rows age out:
report the two rows added together for the affected dates and
say so.
