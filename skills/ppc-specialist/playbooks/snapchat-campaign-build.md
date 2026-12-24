# Playbook: Snapchat campaign build, setting by setting

Verified: 2026-12-13

## Trigger

Any Snapchat Ads Manager build for a UAE client in the campaigns
package (LEDGER 4gr): read this first, then
[TikTok and Snapchat](tiktok-snapchat.md) for the plan-level choice.
Each setting has a Decision rule, the Default for a small UAE budget,
when to Depart, and the Trap. The client's own ad account and card
carry the spend; the client changes nothing by hand.

Source note: Snap's help-centre pages did not load for this pass (they
need a signed-in browser). Settings below come from Snap's developer
documentation and Snapchat for Business pages. Where only the help
centre would settle a point it is marked `[unverified]`; read Ads Manager.

## Inputs

Intake answers, break-even cost per result, monthly cap, 9:16 video,
the site and pixel status, who answers leads. Sectors: cafes, salons,
retail, fitness, events. A property ad is held until its permit is on
file; whether Snapchat has a housing category is [unverified]: check
its policy page. A clinic or credit
offer uses the regulated-content flag
([regulated](../frameworks/regulated-ads-routing.md)).

## 1. Goal, objective and optimisation goal

- Decision rule: pick the outcome, then one of five objectives:
  Awareness and Engagement, Traffic, Leads, App Promotion, Sales
  [S4238][S4231]. The old twelve are retired [S4238].
- The objective limits the goals: Awareness offers impressions, swipes,
  story opens, uses and video views; web sales and leads use pixel or
  lead-form goals [S4231][S4230].
- Default: Sales with `PIXEL_PURCHASE` for a shop with a working pixel;
  Leads with `LEAD_FORM_SUBMISSIONS` for bookings; Traffic with
  `LANDING_PAGE_VIEW` only when the page is the goal; Awareness for a
  dated launch [S4230].
- Depart when: under 25 weekly results on the deep goal; optimise one
  step up (`PIXEL_ADD_TO_CART`, then `SWIPES`) [judgment].
- Trap: `SWIPES` "because they are cheap"; you buy thumbs, not buyers.

## 2. Structure, budget level and learning

- Decision rule: fewest campaigns and ad sets (called ad squads in the
  API) the goals allow ([structure](../frameworks/structure.md)).
  Prospecting and retargeting apart.
- Minimum: the API table gives a daily budget minimum of 5,000,000 micro
  "across all supported currencies", read as 5 in the account's
  currency [S4230]. That is AED 5 on an AED account; the account
  governs [unverified].
- Lifetime spend cap on a campaign can be raised or removed; lowering it
  must stay at 1.1 times what is already spent [S4231].
- Default: one campaign, one ad set, one budget until the ad set earns
  25 results a week [judgment].
- Trap: three ad sets at AED 20; none gathers a signal.

## 3. Destination, Snap Pixel and Conversions API

| Destination | Objective | Optimise for |
|---|---|---|
| Website or booking page | Sales or Leads | purchase or sign-up |
| Lead form | Leads | `LEAD_FORM_SUBMISSIONS` |
| Landing page | Traffic | `LANDING_PAGE_VIEW` |
| Call or message | Leads | swipe to call or message [S4230] |

- Decision rule: the destination is the intake answer (4gj). The agency
  does not answer WhatsApp (DMs on the client's yes, 4hr); a message
  destination is only for a client who answers inside 5 minutes in
  hours.
- Pixel with Conversions API (version 3): web events post to
  `tr.snapchat.com/v3/{pixel_id}/events`; hashed `em` and `ph` raise the
  match; `PURCHASE` needs its extra parameters [S4233]. Events older than
  37 days are refused [S4233].
- Deduplication: Pixel `client_dedup_id` must equal CAPI `event_id`;
  purchases also match `transaction_id` with `order_id`; both copies
  must arrive within 48 hours [S4234]. A placeholder such as `{{id}}`,
  `null` or `NA` breaks it; allow 24 hours to see a fix [S4234].
- Test with the validate endpoint (`/events/validate`) and Events
  Manager before launch.
- Default: pixel and CAPI together, one event seen once.
- Trap: a CAPI event sent a week late; counted twice.

## 4. Audience and targeting

- Spec: demographics, interests, locations, segments (customer lists,
  pixel, mobile and engagement audiences, include or exclude) and
  optional smart expansion [S4236].
- Decision rule: broad with one clear exclusion beats a stack. Snap's
  own advice is an always-on broad campaign to gather data, then narrow
  by what Delivery Insights shows [S4239].
- Smart audience expansion widens interests and custom audiences and can
  suggest a minimum age between 13 and 55; it never goes below the age
  you set [S4236]. Never use it for a regulated flag [judgment].
- Default: 18+, UAE or emirate, no interests; customers excluded.
- Depart when: a rare buyer; then one interest layer.
- Custom audience minimums and lookalike sizes are in the help centre
  [unverified]; read the account before promising a retargeting pool.
- Trap: retargeting a pixel list of 200 visitors; it cannot deliver.

## 5. Location, age and language

- Decision rule: locations are categories or point radius circles
  [S4236]; a multi-country spec needs a languages entry [S4236]. UAE
  only: one country entry, then emirates or districts.
- Default: UAE or the emirate, 18+, all genders; English ads, and
  Arabic as separate ads where the brief asks (4yz) ([Arabic
  copy](../frameworks/arabic-ad-copy.md)).
- Depart when: a women-only class or a sector age limit; write why.
- Trap: a 1 km radius around a villa area; no pool.

## 6. Placements

- Decision rule: automatic placement runs across all of Snapchat. Custom
  positions are: creator stories in-stream, between content (publisher,
  creator, Spotlight, user stories), publisher stories, Discover feed,
  camera [S4230].
- Brand safety has two inventory levels, full or limited; the custom
  positions each allow one or both [S4230]. A clinic or any sensitive
  brand picks limited.
- Default: automatic placement, limited inventory for sensitive brands.
- Trap: camera-only for a promotion that needs the swipe; it cannot
  read.

## 7. Bid strategy and cost controls

- Strategies: `AUTO_BID`, `LOWEST_COST_WITH_MAX_BID`, `TARGET_COST`
  [S4230]. `MIN_ROAS` was deprecated on 10 February 2025: do not build
  on it [S4230].
- Meaning of the bid: for impressions it is a cap; for swipes, installs,
  views and pixel goals it is a goal that can be exceeded [S4232]. A cap
  and a goal are different promises; write which one you set.
- Minimum bid in AED: 10,000 micro, AED 0.01 [S4230]; the bid estimate
  endpoint returns a range for the ad set [S4232].
- Delivery window: default `SWIPE_28DAY_VIEW_1DAY`; `SWIPE_7DAY` is the
  shorter choice [S4230]. Judge with one window all campaign.
- Default: `AUTO_BID` until a cost per result is known; then
  `TARGET_COST` at the observed cost; use the bid estimate as a floor.
- Trap: a target cost far under the estimate; delivery stops.

## 8. Creative and specs

- Single image or video: 9:16; .mp4, .mov, .jpg, .png; 3 to 180
  seconds; Snap pages give 1080 x 1920 and, elsewhere, 720 x 1280.
  Supply 1080 x 1920 [S4240][judgment]. Brand name up to 25 characters.
- Formats: single image or video, story ads (a series; pages say 1 to
  20 and 3 to 20), collection (four tiles), dynamic, AR lenses,
  commercials of up to three minutes [S4237][S4239]. Dynamic ads cannot
  mix with non-dynamic ones [S4230].
- A frequency cap on an ad set blocks multi-format delivery [S4230].
- Default: 4 different vertical concepts, sound on, subtitles in the ad's
  language, the offer in the first two seconds [judgment].
- Trap: a horizontal ad cropped to 9:16; the offer is cut.

## 9. Lead forms and the reply process

- The Leads objective takes forms or clicks to a site [S4238]. A clinic
  form asks name and phone only. Leads go to the client's CRM inside the
  hour; an unanswered lead after 5 minutes is wasted media [judgment].
- Trap: a long form; cheap leads that never answer.

## 10. Naming, launch checks and the first 72 hours

- Campaign name equals `utm_campaign`
  ([naming](../../measurement/naming-conventions.md)).
- Write the build as JSON and run `node
  skills/ppc-specialist/scripts/check-platform-build.mjs build.json`.
  Fix every ERROR; justify each WARN; the performance lead reviews, then
  [pre-launch](../checklists/pre-launch.md).
- First 72 hours ([launch](launch-72h.md)): hours 4, 24 and 72; look at
  approval, delivery, events and spend pace only. No edits for 7 days.
- API users: 20 requests a second per app, 10 per token; a 429 means
  slow down [S4235].

## Advanced methods

- Broad data campaign plus narrow campaigns: run the always-on broad one,
  read Delivery Insights, then build the narrow ones [S4239].
- Pixel and CAPI as one signal: same id on both; check dedup
  diagnostics after any theme or checkout change [S4234].
- Failure modes: placeholder ids; goal and objective mismatch; a stale
  CAPI batch past 37 days [S4233]; building on `MIN_ROAS` [S4230].

## Which approach fits (none is a default)

State why the chosen one fits this brief and why the near ones do not.

- `AUTO_BID`: fits a new account with no known cost. Does not fit a
  fixed cost ceiling.
- `TARGET_COST`: fits a cost seen over a week. Does not fit a target far
  under the bid estimate.
- Lead form: fits a client who answers in 5 minutes. Does not fit a
  purchase journey with a working pixel; use Sales.
- Pixel plus CAPI: fits web goals. Does not fit a goal with no site.
- Always-on broad campaign: fits data gathering. Does not fit a tiny
  budget that cannot fund two ad sets.

## Quality gate

Pixel and CAPI both fire with one id; bid type written; one 9:16 asset
per concept; checker has no ERROR; reply owner named.

## Output

A `campaign-build` block with each setting, its reason and the checker's
output attached. Worked case:
[gym](../library/examples/snapchat-build-gym.md).
