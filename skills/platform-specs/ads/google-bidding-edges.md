# Google ads: pinning, bidding edge cases and experiments

Verified: 2026-12-14 (Google Ads Help and Google Ads API pages read today)

Map: which pinned text always shows, "Pinning"; target ROAS history
needs, "Target ROAS"; device adjustments under target CPA, "Device
adjustments"; experiment audience minimums, "Experiments". Asset
counts and character limits stay in [google-ads.md](google-ads.md).

## Pinning (responsive search ads)

Google's own help page says two things that look like a conflict. Read
them together [S30220]:

- Text pinned to Headline 1, Headline 2 or Description 1 always shows
  in that position. Text pinned to Headline 3 or Description 2 is not
  guaranteed to show.
- Separately, on the Google Display Network "Headline 2 may not show
  in some ad formats", and the page says text that must appear in every
  ad belongs in Headline 1 or Description 1.

Rule: put text that must show in every ad (a licence line, a legal
condition, a price qualifier) in Headline 1 or Description 1, pinned
there. Text pinned to Headline 2 is safe on Search only; do not rely on
it where the ad can serve on Display. Never pin must-show text to
Headline 3 or Description 2.

- Pinning one asset to a position shows only that asset there and keeps
  others out of it. Google does not recommend pinning for most
  advertisers; it can lower Ad Strength [S30220].
- Several assets may share a position: pin two or three different
  headlines or descriptions to the same slot and the position rotates
  among them, so Google can still test [S30220][S30221]. Avoid pinning
  identical or very similar text to one slot.
- Pinned to every available position: unpinned assets never show
  [S30220]. The API refuses a combination in which a position has no
  asset pinned to it and no distinct unpinned asset to fill it
  (NOT_ENOUGH_AVAILABLE_ASSET_LINKS_FOR_VALID_COMBINATION) [S30221].
- API values for `pinned_field`: HEADLINE_1, HEADLINE_2, HEADLINE_3,
  DESCRIPTION_1, DESCRIPTION_2; any other value fails with
  INVALID_PINNED_FIELD [S30221].
- Hybrid method Google names: pin one or two essential keyword
  headlines and let the rest rotate; keep a keyword whole in one
  headline, and put a keyword over 30 characters in a 90-character
  description [S30220].

## Target ROAS

Requirements to use target ROAS by campaign type (conversions must
carry a value above 0) [S30222]:

- Search and Shopping: at least 15 conversions in the past 30 days at
  the conversion tracking level.
- Display: at least 15 conversions with valid values in the past 30
  days across all campaigns combined. New Display campaigns no longer
  need a conversion history of their own to use target ROAS.
- Demand Gen: 50 conversions in 35 days in the campaign (10 of them in
  the last 7 days) or 100 in 35 days across all Demand Gen campaigns.
- Video action: 30 conversions in 30 days. App: 10 a day or 300 in 30
  days. Hotel: 50 a week per campaign. Travel: 50 in 7 days.
- If you recently began reporting conversion value or changed how it
  is reported, put the new values in the Conversions column and wait
  1 to 2 conversion cycles before adopting target ROAS.
- Budget: be ready to spend up to 2 times the average daily budget on
  a day; over a billing month charges stay within the daily average
  times 30.4 days.
- Existing bid adjustments are not used under target ROAS, except a
  device adjustment of -100%. Moving the target takes 1 to 2
  conversion cycles to settle; lower it for volume, raise it for value.
- Labels change from June 2026: "Maximize conversion value with a
  Target ROAS" becomes "Target ROAS"; behaviour is the same.

## Device adjustments

- Under target CPA a device adjustment changes the CPA target, not the
  bid. Target 10 with +40% on mobile gives a mobile target of 14; -100%
  stops the ads on that device [S30223][S30224].
- Non-device bid adjustments (schedule, location, audience) are not
  used by Smart Bidding on Search and Display; ad schedule settings are
  still obeyed [S30223][S30224]. Remove manual CPC adjustments when
  you switch to target CPA.
- The strategy's "average target CPA" is traffic-weighted and includes
  device adjustments and ad group targets. Compare achieved CPA with
  that average, not with the target you typed [S30223].
- Evaluate over the last 30 days with at least 30 conversions
  [S30223]. Combined manual adjustments cannot exceed +900% and the
  floor is -90% [S30224].

## Experiments

From the custom experiment page [S30225]:

- Available for Search, Display, Video and Hotel campaigns; not App or
  Shopping. Remove Text Ads and Expanded Text Ads from the base
  campaign first.
- Up to 5 experiments can be scheduled and only one runs at a time;
  one experiment can include up to 100 campaigns.
- Eligible campaigns are active, use Smart Bidding and include exact or
  phrase match keywords; they cannot be in another experiment, run on
  the Display Network, or use a shared budget.
- With a cookie-based split and audience lists, each list needs at
  least 10,000 users; with fewer, results may be less accurate.
- The arms split the budget evenly. Display always uses cookie splits.
  Changing the base campaign mid-test makes results hard to read.
- Winner rule: directional results, or require statistical
  significance. Pick one before launch.
- Not found on the page: a minimum run length or conversion count. Do
  not state one as Google's rule; we run at least 14 days [judgment].

## Traps

- A legal line pinned to Headline 2 on a campaign that serves on
  Display.
- Pinning three headlines to Headline 1 in a 3-headline ad (API error).
- Trusting a +40% device adjustment to raise bids; it raises the target.
- Starting target ROAS on Search with 9 valued conversions in 30 days.
