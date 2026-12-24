# Playbook: TikTok campaign build, setting by setting

Verified: 2026-12-13

## Trigger

Any TikTok Ads Manager build for a UAE client in the campaigns package (LEDGER
4gr): read this first, then [TikTok and Snapchat](tiktok-snapchat.md) for the
plan-level choices and [creator and Spark](creator-spark-partnership-ads.md)
for creators. It walks Ads Manager in order. Each setting has a Decision rule,
the Default for a small UAE budget, when to Depart, and the Trap. The client's
own ad account and card carry the spend (4gr); the client changes nothing by
hand.

## Inputs

Intake answers (offer, destination, who answers leads), the plan's
break-even cost per result, the monthly cap, vertical creative (9:16),
the site and its pixel status, any creator agreement. Sectors: cafes,
salons, clinics, retail, fitness, education, home services, events.
Property ads are held until the permit number, and the QR code where
issued, are on file; whether TikTok has a housing category is
[unverified]: check its policy page.

## 1. Goal, objective and Smart+ or manual

- Decision rule: name the business outcome, then the objective. TikTok
  has eight: Reach, Traffic, Video views, Community interaction, Branded
  Mission, App promotion, Lead generation, Sales [S4207].
- Smart+ is the automated set-up; it can be switched on or off by module
  (targeting, budget, catalogue, placements) [S4271]. Smart+ Web is
  Sales with a Website destination, on by default, and can be turned
  off [S4205].
- Default: Sales with Smart+ for a shop with a clean pixel and a
  purchase event; Lead generation for chats and bookings; Traffic only
  when the page is the goal; Video views or Reach for a dated launch.
- Depart when: you need control of placement, exclusions or a creative
  test. Run a manual campaign, or switch off only that module [S4271].
- Smart+ gains are TikTok's: 29% lower CPA for catalogue ads in closed
  beta [S4271]. Test it here; do not quote it to a client.
- Trap: Video views "because they are cheap"; you buy watchers.

## 2. Campaign structure, budget level and learning

- Decision rule: fewest campaigns the goals allow
  ([structure](../frameworks/structure.md)); prospecting and retargeting
  apart. Bids sit at ad group level; budget at campaign or ad group
  level [S4204].
- Minimums: USD 50 a campaign and USD 20 an ad group, about AED 184 and
  AED 74 [S4204]. Read the account in AED before quoting.
- Learning: volatility falls after about 25 results or 7 days; pausing,
  edits that re-trigger it, and unreasonable budgets block the exit
  [S4206].
- Budget rule: daily budget at least 10 times the average daily CPA of
  the last 7 days [S4202][S4221]. At a CPA of AED 12 that is AED 120.
- Default: one campaign, one ad group, one budget, until 25 results a
  week are met; check `daily x 7 / target CPA >= 25` first, and write
  which cost it is (goal, estimate or last month's actual).
- Depart when: two languages or an offer limit need separate budgets;
  fund each to the 10 times rule or merge them.
- Trap: three ad groups at AED 74 each; none leaves learning.

## 3. Destination, pixel and Events API

| Destination | Objective | Optimise for |
|---|---|---|
| Website or booking page | Sales or Lead generation | purchase or lead |
| Instant form | Lead generation | form submitted |
| Profile | Community interaction | profile visits |
| Direct message | Lead generation | chat starts [S4220] |

- Decision rule: the destination is the intake answer (4gj). The agency
  does not answer WhatsApp (DMs on the client's yes, 4hr); use a
  direct-message destination only where the client's staff reply inside
  5 minutes in hours
  ([chat leads](whatsapp-lead-forms.md)).
- Pixel and Events API together; TikTok recommends the API as a second
  channel beside the pixel [S4209][S4210]. Pixel or API is a
  prerequisite of web conversion goals [S4209].
- Deduplication: send the same `event_id` through both. TikTok keeps the
  first copy; duplicates inside 48 hours of the first are merged; pixel
  with API merge after 5 minutes [S4208]. Different events through each
  channel need no dedup [S4208].
- Standard events carry predefined codes such as `AddPaymentInfo`; send
  no sensitive data in events [S4211]. Clinics send no health data.
- Match keys: pass every one you hold (hashed email, phone) [S4209].
- Validate with the web diagnostics tool before launch [S4210].
- Default: optimise for the deepest event that still gives 25 results a
  week ([signals](../frameworks/conversion-signals.md)).
- Trap: a website goal with no pixel; delivery goes to scrollers.

## 4. Audience and Smart Targeting

- Decision rule: start broad. TikTok reports that audiences covering
  over 80% of a country's users show 15% lower CPA and 20% higher
  conversion rate [S4218]. That is TikTok's figure; test it.
- Logic: choices inside one dimension are OR; across dimensions are AND
  [S4216].
- Smart Targeting lets delivery go beyond interests and audiences when
  it expects better results; it never goes beyond age, gender or
  location [S4217]. It is not available on Pangle or Global App Bundle.
- In upgraded Smart+, targeting is automatic: you set audience controls
  (location, minimum age 18 to 25, languages, exclusions) and optional
  audience suggestions; custom targeting may limit delivery [S4219].
- Custom audiences need 1,000 matched users [S4214]; a customer list is
  consented only. Exclude past buyers on acquisition.
- Interests: a user holds many; every one is reported, billing counts a
  conversion once [S4222]. Read the interest breakdown to learn.
- Default: no interests; location, language and exclusions only.
- Depart when: a rare buyer (a niche class) or a regulated sector;
  then one interest layer, Smart Targeting on.
- Trap: five stacked interests plus a 5 km radius; learning never ends.

## 5. Location, age and language

- Decision rule: draw the area the client serves in time. A local
  business uses the emirate or districts by name; an online shop uses
  the UAE. Available locations differ by market [S4216].
- Age: 18+ by default; under-18 targeting has limits for age-restricted
  products [S4216]. A minimum age of 18 to 25 is the Smart+ control.
- Language: the languages the client chose for the order, asked before
  work (5bf), no default; one ad per language. Leave the language field
  open, so no reader is cut off
  ([Arabic copy](../frameworks/arabic-ad-copy.md)).
- Default: UAE or the emirate, 18+, all genders, language open.
- Depart when: a women-only class or a sector age limit; write why.
- Trap: "women 25 to 34" while a fifth of buyers sit outside it.

## 6. Placements

- Decision rule: in manual set-up choose TikTok, Pangle and Global App
  Bundle by market and objective [S4271]. Pangle and Global App Bundle
  take no Smart Targeting [S4217] and no interest filter on Pangle
  [S4222].
- Smart+ Web once barred manual placement [S4205]. TikTok's later post
  says Smart+ now lets you pick TikTok, Pangle, Lemon8 and Global App
  Bundle where available [S4271]. The newer page governs; read the
  account.
- Default: TikTok only for a small UAE budget; add Pangle after a
  month if frequency and cost allow
  ([frequency](../frameworks/frequency-placements.md)).
- Trap: Pangle on for a clinic; brand control is lost.

## 7. Bid strategy and cost controls

- Two strategies: Maximum Results spends the budget for the most
  results and takes no bid; Target Cost per Result keeps the average at
  or near your CPA and is only for the Conversion goal on conversion
  campaigns [S4201]. TikTok's blog names them Maximum Delivery and Cost
  Cap [S4270].
- Decision rule: no CPA goal known, so Maximum Results. Reach and Video
  views use a cost cap with the suggested bid [S4270].
- Target Cost per Result: budget at least 10 times the CPA bid [S4202].
  Set the highest bid you can accept; a high start beats a low one
  raised later; do not cut a bid the day CPA misses, since spend drops
  hard [S4202].
- Under-spend on a cost cap means the bid is too low: raise it, at most 15% per
  learning period (TikTok says 20%), or move to Maximum Results [S4204][S4202].
- Hybrid bidding: switch only after 5 conversions and 3 days; set the
  target to the last 3 days' average CPA [S4203].
- After learning, raise the budget at most 20%, not more than once in
  7 days (TikTok says at least 20% [S4202]; ours is the ceiling).
- Default: Maximum Results for 7 days; then Target Cost per Result at
  the observed 3-day CPA, never below break-even from the plan.
- Trap: a cost cap set from a hunch; delivery falls the next day.

## 8. Spark Ads, creative and specs

- Spark Ads run the client's own organic post (a creator's post is
  advice only: we sell no creator work); likes, comments and follows land on the
  post [S4215]. Limits: 10-minute video, 10,000 Spark Ads per account;
  unauthorise before deleting the post [S4215]. Smart+ Web cannot mix Spark and
  non-Spark [S4205]. A UAE creator promoting a product needs the media permit
  ([creator ads](creator-spark-partnership-ads.md)).
- In-feed specs: 9:16 at 540 x 960 or more (16:9 and 1:1 allowed); mp4
  or mov; under 500 MB; bitrate 516 kbps or more; caption up to 4 lines,
  no links or hashtags in a non-Spark caption [S4212].
- Arabic: use the right-to-left safe-zone files, not the left-to-right
  ones [S4212]. Profile image 98 x 98 under 50 KB [S4212].
- Landing pages: working, mobile, price in AED, contact details,
  returns and privacy policy [S4213].
- Hooks: a new hook every 5 to 7 days for a small audience [judgment].
- Default: 4 different concepts, vertical, sound on, captions burned in,
  in the ad's language.
- Trap: a repurposed horizontal ad; the safe zone hides the offer.

## 9. Lead generation and the reply process

- Instant form, website or direct message destinations [S4220]. Lead ads
  need a privacy policy link [S4213]; no health, ID or similar data is
  collected without written consent from TikTok [S4213]. A clinic form
  asks name and phone only.
- Smart+ lead generation: budget at least 10 times the average daily
  CPA; no major edit for 7 days; use dayparting where nobody answers
  [S4221].
- Sync leads to the client's CRM inside the hour; an unanswered lead
  after 5 minutes is wasted media [judgment]. The client's staff reply
  (4gj).
- Trap: a form with 8 fields; cost per lead looks cheap, leads are cold.

## 10. Naming, launch checks and the first 72 hours

- Naming: [naming conventions](../../measurement/naming-conventions.md);
  campaign name equals `utm_campaign`.
- Write the build as JSON ([template](../templates/campaign-build.md))
  and the gate runs `skills/ppc-specialist/scripts/check-platform-build.mjs
  build.json`. Fix every ERROR; justify each WARN. The performance lead
  reviews, then [pre-launch](../checklists/pre-launch.md).
- Upload paused a working day early; review can take longer.
- First 72 hours ([launch](launch-72h.md)): hours 4, 24 and 72; look at
  approval, delivery, events and spend pace only.
- When not to touch it: days 1 to 7 unless a rule is breached [S4206].

## Advanced methods

- Two-stage bidding: Maximum Results to learn the price, then a cost cap
  at the observed CPA [S4203][S4202]. Failure: capping below the CPA the
  auction supports; spend stalls.
- Creative as targeting: with broad audiences the hook picks the buyer
  [S4218]; test concepts, not colours ([testing](testing.md)).
- Spark first, paid second: boost a post that already earns saves
  [judgment]; the engagement stays on the organic post [S4215].
- Smart+ module test: switch automation off one module at a time, not all
  at once, so a gain has a cause [S4271][judgment].
- Failure modes: Smart+ with a dirty pixel (it optimises the noise);
  a retargeting list under 1,000 users [S4214]; editing in week one.

## Which approach fits (none is a default)

State why the chosen one fits this brief and why the near ones do not.

- Smart+ Web: fits a shop with a clean pixel, a purchase event and a
  catalogue. Does not fit a clinic, a first-week account with few events,
  or a brand needing placement or exclusion control.
- Manual with Maximum Results: fits learning the price with no CPA known.
  Does not fit a fixed cost ceiling.
- Target Cost per Result: fits a known break-even and 5 conversions in 3
  days. Does not fit a budget under 10 times the CPA.
- Spark Ads: fits a post of the client's own that already earns saves.
  Does not fit a Smart+ Web campaign that also needs non-Spark ads.
- Instant form: fits a reply owner inside 5 minutes. Does not fit a
  client with no staff to answer.

## Quality gate

Pixel and API both fire, one event seen once; budget at least 10 times
CPA; one 9:16 asset per concept; Arabic safe zone checked; checker has
no ERROR; reply owner named.

## Output

A `campaign-build` block with each setting, its reason and the checker's
output attached. Worked cases:
[cafe](../library/examples/tiktok-build-cafe.md),
[salon](../library/examples/tiktok-build-salon.md).
