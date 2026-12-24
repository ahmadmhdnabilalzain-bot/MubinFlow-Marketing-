# Snapchat build example: Ironhive Gym, January joiners

Verified: 2026-12-13

Fictional gym in Abu Dhabi. Goal: trial-pass sign-ups through a lead
form. Budget AED 2,400 a month. Break-even cost per sign-up AED 35;
target AED 8. The front desk replies within 5 minutes in hours.

Destination: lead form (client staff reply; the agency does not)

Figures are invented for teaching, not benchmarks. Method:
[build playbook](../../playbooks/snapchat-campaign-build.md).

## Every setting chosen

- Objective: Leads; goal `LEAD_FORM_SUBMISSIONS` [S4238][S4230].
- Structure: 1 campaign, 1 ad set (squad), AED 80 a day; 80 x 7 / 8 = 70
  results a week on the AED 8 cost goal; above the 5 minimum [S4230].
- Bid: `AUTO_BID` until a cost is known; then `TARGET_COST` at the
  observed cost; bid read as a goal, not a cap [S4232].
- Window: default `SWIPE_28DAY_VIEW_1DAY`, one window all campaign.
- Audience: 18+, Abu Dhabi emirate, no interests, members excluded
  [S4236].
- Placements: automatic, limited inventory; a family brand [S4230].
- Creative: 4 vertical videos, one per intake doubt (price, crowd, coach,
  time), each from its script; 15 seconds, 1080 x 1920, subtitles in Arabic
  and English (the client's choice), offer in the first two seconds [S4240].
- Pixel on the join page; CAPI with the same dedup id [S4234].

## The build as JSON (the checker passes it)

```json
{ "platform": "snapchat", "client": { "sector": "gym" },
  "objective": "Leads", "optimizationGoal": "LEAD_FORM_SUBMISSIONS",
  "destination": "lead_form",
  "budget": { "daily": 80, "targetCpa": 8, "bidStrategy": "AUTO_BID" },
  "tracking": { "pixel": true, "capi": true, "dedupId": "lead-5521" },
  "creative": { "ratio": "9:16", "seconds": 15, "height": 1920 } }
```

## The non-expert's version

A 16:9 clip, goal `SWIPES`, `MIN_ROAS` for "return", AED 3 a day.

- `MIN_ROAS` was deprecated in 2025 [S4230]; the build cannot save.
- AED 3 is under the minimum of 5 [S4230].
- A horizontal clip does not fill a vertical ad [S4240].

Cost to the client: nothing delivers, or swipes arrive that never
become members.

## Traps in this case

- **A deprecated goal.** `MIN_ROAS` cannot be saved; check the goal
  list in the playbook before building [S4230].
- **A budget under the minimum.** AED 3 a day is under 5; the ad set
  will not save.
- **Reading the bid as a cap.** Target cost is a goal; spend can run
  above it on some days [S4232].
- **Landscape video.** 16:9 clips are cropped or rejected; 1080 x 1920.
- **Two attribution windows.** One window across the campaign, or
  results cannot be compared.
- **Member leads counted.** Existing members are excluded; they sign
  up for nothing.

## Choosing

- **Auto bid or target cost.** Auto bid until a cost is known, then
  target cost at the observed cost.
- **Lead form or website.** A lead form when the front desk replies
  inside minutes; the website when a booking page exists.
- **Interests or open.** Open: January joiners are broad, and interests
  narrow a small Snapchat pool.
