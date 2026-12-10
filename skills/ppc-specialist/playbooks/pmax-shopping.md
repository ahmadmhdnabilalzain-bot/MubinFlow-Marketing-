# Playbook: build Performance Max and Shopping

## Trigger

The client sells products from a feed, or the plan uses Google's
automated cross-channel campaign.

## Inputs

`paid-media-plan`, product feed or lead goals, `design-deliverable`,
`copy-deliverable`, customer list (with consent).

## Steps

1. Check readiness: conversion tracking works and the primary action
   has a value or a stable count. Without conversion tracking Google
   may limit Shopping spend [S22]. Done when a test conversion
   appears.
2. Shopping feed: create the Merchant Center account, verify the site,
   upload product data, link to Google Ads; products take hours to days
   to appear and new campaigns need 1 to 2 days for policy review
   [S22]. Done when the product status shows approved.
3. Choose the goal: sales, leads, website traffic, local store visits
   or none [S27]. Use sales or leads only with a real conversion.
4. Asset groups: one per product theme or audience, each with images,
   text, logos and video; add video yourself, since Google's own
   studies report better results with it, though those are Google's
   figures [S27].
5. Audience signals: customer list, site visitors, custom segments.
   They guide, not restrict.
6. New customer acquisition: needs a customer list and the Google tag;
   modes are New Customer Value (recommended for online sales) and New
   Customer Only [S27]. Choose by whether repeat buyers should be
   excluded.
7. Brand control: add brand exclusions at account level to keep the
   campaign off brand terms; remember exclusions reduce reach
   [S27]. Add account-level negatives (up to 1,000) which also
   apply here [S25]. Negatives reach Search and Shopping inventory only,
   not YouTube or display [S124].
8. Search themes: add as hints; exact-match Search campaigns take
   priority over this campaign [S27].
9. Final URL expansion: turn off for regulated or price-sensitive
   offers, or add URL rules; you remain responsible for the
   destinations [S27].
10. Budget and bid: no fixed minimum is published; the panel suggests
    Low, Medium and High and Low is the floor [S27]. Start at
    tCPA from break-even only after the account reaches the volume in
    [bidding](../frameworks/bidding.md).

## Decision points

- Regulated or restricted audiences: PMax can exclude age and gender, and
  household income in beta for some advertisers [unverified]; for a
  strict requirement also exclude the "Unknown" group [S125]. A sector
  rule that needs more than that means a different campaign type
  [judgment].
- Language: PMax language no longer applies on Google Search, so Arabic and
  English assets need separate asset groups with matching final URLs
  [S120] [judgment].
- Targets: a budget-limited PMax campaign now bids toward its target, and
  traffic can shift between channels [S118]. Re-read
  [AI Max playbook](ai-max-and-search-automation.md) for the review.

- Below the volume in [bidding](../frameworks/bidding.md): keep
  Shopping (standard) or Search, not this, unless Google's panel Low budget is
  affordable [judgment].
- Read channel performance to see where money went; availability
  differs by account [S28][S29].

- Amazon and noon ads are in ecommerce amazon-ads.md and noon-ads.md.

## Quality gate

Feed errors zero on top products; asset groups show good strength;
brand exclusions on; tracking verified.

## Output

`campaign-build` section for PMax and Shopping.

## Failure modes

- Brand terms stealing credit: PMax reports good ROAS because it
  harvests brand.
- Feed price and page price mismatch: disapproval.
- Too many asset groups splitting few conversions.

## Spend guardrail

Hold at the plan's daily cap; Google can spend up to twice the daily
budget in a day [S17]; cap monthly spend by checking each
morning.

## Effort

A day for the first build including the feed.
