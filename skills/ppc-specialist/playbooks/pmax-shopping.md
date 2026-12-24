# Playbook: build Performance Max and Shopping

Verified: 2026-12-10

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
2. Shopping feed: use the client's Merchant Center account reached by
   Connect and upload product data; opening one or verifying the site
   is advice to the client, and with none we run no Shopping; products take
   hours to days to appear and new campaigns need 1 to 2 days for policy review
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
7. Brand control: use brand exclusions to keep the campaign off brand
   terms. They apply to Search, Shopping and YouTube search inventory,
   and Shopping ads can be allowed on excluded brands [S803]. Exclusions
   reduce reach, so audit them each quarter [S27]. Negative keywords are
   the second tool: account-level (up to 1,000) apply to every
   campaign [S25]; campaign-level lists apply to PMax Search and
   Shopping inventory only, never YouTube or display [S124][S805].
   Exclusions are the tool for brand names; negatives are for other
   unwanted terms such as "free" or "jobs" [judgment]. Done when each
   campaign shows its exclusion lists and one named owner for them.
8. Search themes: add as hints, now up to 50 an asset group; exact-match
   Search campaigns take priority over this campaign [S27][S805]. Read
   the search terms report, now open for all PMax campaigns, in week 2
   and week 4 [S805]. Done when irrelevant terms are on a list.
9. Final URL expansion: turn off for regulated or price-sensitive
   offers, or add URL rules; you remain responsible for the
   destinations [S27].
10. Budget and bid: no fixed minimum is published; the panel suggests
    Low, Medium and High and Low is the floor [S27]. Start at
    tCPA from break-even only after the account reaches the volume in
    [bidding](../frameworks/bidding.md).

## Decision points

- Lead-gen PMax (no feed): bid on one funnel stage, value-based only
  with a goal at 15 or more conversions in 30 days, and wait 1 to 2 weeks
  (up to 6 when volume is low) before major changes [S804]. Import the
  qualified lead, not the form fill
  ([lead signals](../frameworks/google-lead-signals.md)).
- Lead-gen with a new-customer aim: the new-customer-only mode suits
  non-purchase goals; give repeat contacts their own campaign [S806].
- Controls shipped in 2025: age and device targeting are fully
  available, gender in beta, campaign-level negative lists, and a channel
  performance report; reporting of final URL expansion assets is added
  [S805][S809]. Use them before moving a client to another campaign type.
- Consolidate: one campaign per distinct budget, target or goal; split
  themes into asset groups, not campaigns [S806]. Change rules are in
  [Google scaling rules](../frameworks/google-scaling-rules.md).
- Auto-generated video: if you supply no video, PMax may generate one
  under the client's name; upload your own, or ask Google in
  writing to opt out for feed-only campaigns [S804]. Check
  generated assets weekly against the claims file.
- Ad Strength: Google reports 6% more conversions on average at
  Excellent, and 12% with at least one video [S804][S806]; these are
  Google's figures, so treat them as a reason to supply assets, not as a
  forecast.
- Customer Match: Google reports an average 5.3% conversion uplift from
  list signals [S806]; the list needs consent
  ([compliance](../../compliance/SKILL.md)).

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
