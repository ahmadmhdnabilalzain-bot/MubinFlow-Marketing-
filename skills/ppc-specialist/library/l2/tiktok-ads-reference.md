# TikTok Ads Manager: settings reference

Use when you build, audit or explain a TikTok campaign beyond the
steps in [TikTok build](../../playbooks/tiktok-campaign-build.md) and
[TikTok and Snapchat](../../playbooks/tiktok-snapchat.md). Creator and
Spark mechanics are in [Spark and partnership
ads](../../playbooks/creator-spark-partnership-ads.md).

Decision rule: size the daily budget to the cost of one result times
the number of results the learning needs, then change nothing for
seven days.

Map: campaign types from "Smart+ and manual"; money from "Budget and
bids"; learning from "Learning"; leads from "Lead generation".

## Smart+ and manual

Smart+ Web is made by choosing the Sales objective and Website as the
destination; Smart+ App covers installs; Smart+ Lead Generation uses
the Lead generation objective with the Smart+ toggle [S9137][S9139].
Smart+ Web settings read: placements TikTok, Pangle, Search and
Lemon8 where available, chosen automatically; optimisation goal value,
conversion, landing page view or click; all bid strategies; Spark and
non-Spark ads, but not mixed in one campaign; location, language and
audience exclusion [S9137].

You cannot choose placements inside Smart+; to exclude TikTok's
partner network create a non-Smart+ campaign [S9137]. Starting
point: Smart+ for a store with a catalogue and pixel history; manual
for a small account that needs control, a new pixel, or a placement
exclusion.

## Budget and bids

- Minimum daily budget: campaign USD 50 and ad group USD 20 in the
  help page read; the AED minimum was not shown, so read it in the
  account before planning [S9136]. Lifetime: ad group minimum is days
  times the daily minimum [S9136]. Campaign budget must not be lower
  than ad group budget [S9136].
- Smart+ Web: daily budget ideally 30 times your historical CPA,
  at least 10 times [S9138].
- Target CPA: set from similar campaigns that ran on maximum
  delivery [S9138]. If spend stalls under Target Cost per Result the
  bid is probably too low; raise it or switch to Maximum Results
  (no bid) [S9136].
- Edits: leave bid, audience and creative alone for the first 7 days;
  then our ceiling is a bid move of at most 15% once per learning
  period and a budget rise of at most 20% once in 7 days (TikTok's page
  allows 15% every 2 days and 30% [S9138]). If view-through
  attribution limits delivery, try turning it off [S9138].

## Learning

The first 7 days are learning; edits during it can reset it [S9138].
Do not judge a campaign before it has exited learning and has about
25 results in 7 days [judgment]; see [test sample
arithmetic](../../frameworks/test-sample-arithmetic.md).

## Lead generation

Smart+ Lead Generation locations: website, TikTok Instant Form, TikTok
direct messages, instant messaging apps; goals: conversion, form
submission, conversations, click; bids: Maximum results or Target
cost per result; dayparting is supported; minimum age 18 or 25;
placements TikTok and Lemon8 (website only) [S9139]. For UAE
WhatsApp leads, the messaging-app location is the route; see
[WhatsApp lead forms](../../playbooks/whatsapp-lead-forms.md) and
[spam leads](../../playbooks/spam-leads-fake-forms.md).

## UAE points

Reach on TikTok in the UAE is in the pack's [UAE angle](../../uae.md).
Arabic captions and right-to-left text need a device preview; sound-on
creative, voiced in the language the client chose, suits most local
brands [judgment]. Sector
rules (health, finance, alcohol, gambling) apply on TikTok as on other
platforms; see [regulated ads
routing](../../frameworks/regulated-ads-routing.md).

## Choosing

- Smart+ Web: fits retail with a pixel and 50 or more purchases a
  month; does not fit a new pixel with no events.
- Manual conversion campaign: fits a service business learning what
  works, with exclusions.
- Smart+ Lead Gen: fits a form or chat goal at scale; does not fit a
  clinic that needs regulated routing.
- Spark Ads: fit boosting a post that already works; do not mix with
  non-Spark inside Smart+.
- Reach and video views: fit a launch teaser, never a sales target.

Failure modes: budget below ten times CPA; edits in week one; Spark
and non-Spark mixed; judging at 5 results.
