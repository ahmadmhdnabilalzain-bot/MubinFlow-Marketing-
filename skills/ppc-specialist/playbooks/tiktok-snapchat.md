# Playbook: build TikTok and Snapchat

## Trigger

The plan reaches younger or video-first audiences (consumer brands,
food, retail, events).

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
   the creator in writing; UAE creators who advertise need the media
   regulator's permit [unverified].
5. Events: pixel plus Events API with the same event ID so duplicates
   merge [S80].
6. Learning: expect volatility until about 25 results or 7 days; 50
   conversions is the main sign of exit [S75][S76]. Do not
   edit in the meantime.
7. Creative: new hook every 5 to 7 days for small audiences
   [judgment]; native vertical, sound-on, subtitles in Arabic and
   English.
8. Custom audiences need 1,000 matched users [S81].

## Steps (Snapchat)

1. Objectives: awareness and engagement, traffic, leads, app
   promotion, sales [S82].
2. Budget minimums via the API: campaign level USD 20 equivalent; ad
   squad 5 units daily [S82][S83]. The help site's own
   minimums were not readable; verify in Ads Manager [unverified].
3. Pixel plus Conversions API with matching IDs inside 48 hours
   [S85].
4. Snapchat's UAE audience size was not confirmed from Snap's own
   pages; third-party figures disagree, so the plan treats it as a
   test, not a core channel [unverified].
5. Use Snapchat for Saudi-adjacent or younger-audience campaigns only
   after reach and cost are tested at a small budget [judgment].

## Decision points

- Monthly media under AED 10,000: do not split across more than two
  social platforms [judgment].
- DataReportal shows TikTok ad reach of 12.5 million (18+) and Snapchat
  5.13 million in the UAE [S100]; those figures are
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
