# Playbook: build TikTok and Snapchat

Verified: 2026-12-10

## Trigger

The plan reaches younger or video-first audiences (consumer brands,
food, retail, events).

Setting by setting: [TikTok build](tiktok-campaign-build.md) and
[Snapchat build](snapchat-campaign-build.md).

## Inputs

`paid-media-plan`, `design-deliverable` (vertical video),
`copy-deliverable`, event setup.

## Steps (TikTok)

1. Check minimums: USD 50 a campaign and USD 20 an ad group daily
   [S74]. Done when the plan covers them.
2. Objective: Reach; Traffic, Video views, Community interaction;
   App promotion, Lead generation, Sales [S77].
3. Smart+ Web uses the Sales objective with a website destination,
   allows no manual placements, and cannot mix Spark and non-Spark ads
   [S78]. Use it for stores with a clean pixel; use manual set-up
   when you need placement control.
4. Spark Ads: use creator or brand posts via authorisation code;
   default authorisation 365 days [S79]. Agree usage and fee with
   the creator in writing; a UAE creator who promotes a product needs
   the National Media Authority advertiser permit, whether the post is
   paid or not [S819][S820]. Detail in
   [creator ads](creator-spark-partnership-ads.md) and the permits file
   of the [compliance pack](../../compliance/SKILL.md).
5. Events: pixel plus Events API with the same event ID so duplicates
   merge [S80].
6. Learning: see [bidding](../frameworks/bidding.md) for TikTok's
   volumes. Do not edit in the meantime.
7. Creative: new hook every 5 to 7 days for small audiences
   [judgment]; native vertical, sound-on, subtitles in Arabic and
   English.
8. Custom audiences need 1,000 matched users [S81].

## TikTok lead generation

1. Lead generation objective with an instant form: a tap on the call to
   action opens a form, or sends the person to the client's site or to a
   TikTok Direct Message [S812]. Use the client's own site form when you
   need qualifying logic the instant form lacks [S812].
2. Smart+ Lead Generation: daily budget at least 10 times the average
   daily CPA; Cost Cap from the last 7 days' CPA; no major edits for the
   first 7 days; use dayparting for call centres and showrooms so ads do
   not run when nobody answers [S813].
3. Start broad, then narrow with age (18 or 25 minimum) or other
   options only if lead quality is poor [S813].
4. Sync leads to the CRM within the hour; the instant form can sync
   through Zapier, LeadsBridge or a custom API [S812]. A lead nobody
   answers in 5 minutes is wasted media [judgment].
5. Disclosures: bulk uploads carry a required declaration for creatives
   with AI content [S828]; videos made with the Smart+ AI tool are
   labelled as AI-generated and cannot be edited there [S829]. Follow the
   AI-generated content file of the
   [compliance pack](../../compliance/SKILL.md).

## Steps (Snapchat)

1. Objectives: awareness and engagement, traffic, leads, app
   promotion, sales [S82].
2. Budget minimums via the API: an ad squad's daily budget minimum is
   5 US dollars or the local equivalent (5,000,000 micro units), and a
   campaign daily budget must be at least a quarter of the sum of its ad
   squads' budgets [S817][S83]. Verify in Ads Manager before quoting.
3. Pixel plus Conversions API with matching IDs inside 48 hours
   [S85].
4. Snapchat's UAE audience size was not confirmed from Snap's own
   pages; third-party figures disagree, so the plan treats it as a
   test, not a core channel [unverified].
5. Use Snapchat for younger-audience campaigns only
   after reach and cost are tested at a small budget [judgment].

## Decision points

- Snapchat bid strategies: automatic bid, lowest cost with a bid cap, or
  target cost; the manual two need a minimum bid [S817]. Start on
  automatic until a CPA is known [judgment].

- Monthly media under AED 10,000: do not split across more than two
  social platforms [judgment].
- DataReportal shows TikTok ad reach of 12.5 million (18+) and Snapchat
  5.13 million in the UAE [S99]; those figures are
  platform-reported potential reach, not people.

## Quality gate

Ads in correct aspect ratio; subtitles; consent for any customer list;
event test passes.

## Output

`campaign-build` blocks.

## Failure modes

- Repurposed horizontal ads: poor delivery.
- Judging TikTok on last-click: video often assists.
- Alcohol or regulated claims: check the platform's market rules
  [unverified].

## Spend guardrail

Respect minimums but cap at plan; test budget only, no scaling before
the learning exit.

## Effort

Three hours plus creative lead time.
