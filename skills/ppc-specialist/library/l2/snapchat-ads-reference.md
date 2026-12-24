# Snapchat Ads Manager: settings reference

Use when you build or audit a Snapchat campaign beyond [Snapchat
build](../../playbooks/snapchat-campaign-build.md) and [TikTok and
Snapchat](../../playbooks/tiktok-snapchat.md). The page for bid
details was read; creative specs and the Conversions API were not
read, so check them on the day.

Decision rule: pick the objective for the business result, then the
lowest-funnel performance goal the account has the events for;
start on Auto-Bid and tighten only with a cost cap that is real.

Map: objectives from "Objectives"; goals from "Goals"; bids from
"Bid strategies"; learning from "Learning".

## Objectives

Ads Manager has five objectives, folded from twelve: Awareness and
Engagement, Traffic, Leads, App Promotion, Sales [S9142]. Old
campaigns on old objectives were switched automatically after 2024
[S9142]. Formats by objective [S9142]:
- Awareness and Engagement: single image or video, Story, Collection,
  Commercials, AR. Includes calls and texts and place promotion.
- Traffic: single image or video, Story, Collection, AR.
- Leads: single image or video, Story, Collection; lead form or web.
- App Promotion: image or video, Story, Collection, AR.
- Sales: image or video, Story, Collection, AR; catalogue sales and
  website conversions.
The rollout was gradual, so the account may still show older names
[S9142].

## Goals

The performance goal depends on objective and conversion location
[S9141]: Awareness: Impressions, 2-second and 15-second video views,
clicks, shares, story opens. Traffic web: web conversions, page
view, landing page views, clicks. Leads: leads (form) or web
conversions and pixel sign up (web). Sales web: web conversions,
pixel sign up, page view, add to cart, purchase. A 2-second view is
2 or more consecutive seconds or a click, whichever comes first; a
15-second view is 15 seconds, 97% of the video or a click [S9141].
Pixel-goal bids are subject to an event "exploration" phase [S9141].
Plan on about 25 conversions in 7 days for a pixel goal [judgment];
50 is an unverified higher mark, not a gate.

Rule: a small account without 50 events a week starts on landing page
views or leads from the form, then moves down the funnel when volume
allows. Trap: bidding on purchase with 4 sales a week.

## Bid strategies

- Auto-Bid: Snapchat sets bids for the most goal actions within the
  budget, aiming to deliver the budget in full [S9140].
- Target Cost: you set a target cost per action; the system keeps the
  average near it; more restrictive than Auto-Bid [S9140].
- Max Bid: a fixed ceiling per auction; most restrictive; only for
  strict CPA caps [S9140].
Starting point: Auto-Bid for week one; Target Cost set above your
real goal (about 20% above is Snapchat's own advice in its blog) so
the system has room [unverified: vendor blog].

## Learning

A new campaign or ad set has a learning phase of about 1 to 7 days,
longer when it bids on a lower-funnel goal or struggles to spend the
budget [S9140]. Do not edit bid, budget or audience in it; judge on
cost per result after exit. Pixel: needs currency, price and
transaction ID parameters for revenue reporting [unverified: vendor
summary].

## UAE points

UAE Snapchat reach is in the [UAE angle](../../uae.md); the audience is
young and mobile. Ads are in English unless the brief
asks for Arabic (4yz); then check right-to-left text on device, and vertical
9:16 creative with sound
and text safe from the interface. Snapchat is strong for QSR, retail,
events and beauty; regulated sectors follow [regulated ads
routing](../../frameworks/regulated-ads-routing.md).

## Choosing

- Awareness with video views: fits a launch or an event; does not
  fit a sales goal.
- Traffic with landing page views: fits a small account building a
  pixel.
- Leads with a lead form: fits quote or booking requests; spam check
  needed ([spam leads](../../playbooks/spam-leads-fake-forms.md)).
- Sales with pixel purchase: fits ecommerce with enough events.
- Collection or catalogue: fits a retailer with a feed.

Failure modes: purchase goal with no events; Max Bid set too low so
nothing delivers; edits in learning.
