# Playbook: Meta campaign build, setting by setting

Verified: 2026-12-13

## Trigger

Any campaigns-package build on Meta for a UAE client (LEDGER 4gr):
read this first, then [Meta build](meta.md) for the steps around it.
It walks Ads Manager in order. Each setting has a decision rule,
the Default for a small UAE budget, when to depart from it, and the
Trap a non-marketer falls into. The client's own ad account and card
carry the spend; the client pressed Connect once and changes nothing
by hand ([account setup](meta-account-setup.md)).

## Inputs

Intake answers (offer this month, WhatsApp or booking link, comment
rules), the plan's break-even cost per result, the monthly cap, the
post or reel chosen, the client's customer list if consented, the
site and its pixel status. Sectors: cafes, salons, clinics, retail,
fitness, education, home services, events, property (held until its
permit number, and the QR code where issued, are on file;
[permits](../../compliance/property-advertising-permits.md)).

## 1. Goal, objective and performance goal

- Decision rule: name the business outcome first (a booked table, a
  chat, a purchase), then the objective that buys it. Meta has six
  objectives: Awareness, Traffic, Engagement, Leads, App promotion,
  Sales ([settings that clash](../frameworks/meta-settings-that-conflict.md)).
  Sales, Leads and App promotion open the Advantage+ set-up [S182].
- Default: Leads for chats, calls and forms; Sales for a shop with a
  working pixel; Traffic only for a profile visit; Engagement for a
  post whose proof is the goal.
- Depart when: the account has under 50 outcomes a month on the deep
  event; optimise one step up (chat start before booking).
- Boost or campaign: a boosted post is enough for one dated moment
  (an opening night) with a budget under the learning sum, where
  reactions are the goal. It is not enough when the goal is a booking
  or sale, because it does not choose the event [judgment].
- Trap: Traffic "because clicks are cheap"; you buy browsers, not buyers.

## 2. Campaign structure, budget level and learning

- Decision rule: fewest campaigns that the goals allow
  ([structure](../frameworks/structure.md)); prospecting and
  retargeting apart. Advantage+ campaign options stay on for
  Sales and Leads unless a manual control is needed [S182].
- Budget level: one ad set means the budget sits on the ad set. Use
  Advantage+ campaign budget from three ad sets with distinct
  audiences [S149][S151].
- Daily or lifetime: daily for steady work; lifetime for a dated pot
  (Eid, White Friday). A day may reach 175% of a daily budget [S152].
- Schedule: start at 00:00 UAE time on a working day, never at
  midday, so the first day is a full day [judgment].
- Learning: about 50 results in the week after the last significant
  edit ends it [S2]. Edits to targeting, creative, optimisation event
  or bid strategy reset it [S4]. Check: daily x 7 / target cost >= 50;
  write which cost it is (goal, estimate or last month's actual).
- Default: one campaign, one ad set, one budget, until 50 results a
  week are reached; the cost-goal minimum (only) is daily >= 5 x goal
  [S155].
- Depart when: two languages need separate budgets, or an offer is
  restricted; then two ad sets, funded each to 50.
- Trap: three ad sets at AED 30 a day each: none leaves learning.

## 3. Conversion location, destination and event

| Destination | Objective | Optimise for |
|---|---|---|
| WhatsApp chat | Leads | conversations (chat starts) [S110] |
| Booking link | Leads or Sales | the booking event on the site |
| Website | Sales or Leads | purchase or lead, not page view |
| Instagram profile | Traffic or Engagement | profile visits |
| Call | Leads | calls from the ad |
| Instant form | Leads | form submitted, review step on |

- Decision rule: the destination is the intake answer (4gj); never
  change it to make a cost look better. The reply process must beat
  5 minutes in working hours or the chat is not bought
  ([WhatsApp and forms](whatsapp-lead-forms.md)).
- Default: the deepest event that still gives 50 a week
  ([signals](../frameworks/conversion-signals.md)).
- Website: pixel and Conversions API together, de-duplicated on a
  shared event ID, one event seen once in Test events [S12][S8].
  The pixel's container is called a dataset in newer screens
  [unverified]; read the account.
- UTM: every ad link carries the naming-convention parameters
  ([measurement](../../measurement/utm-convention.md)); the campaign
  name equals `utm_campaign` [judgment].
- Depart when: the site is slow or has no booking path; send to
  WhatsApp instead and say so in the build.
- Trap: a website goal with no pixel; delivery goes to clickers.

## 4. Audience

- Decision rule: give Meta a wide pool and good signals. Advantage+
  audience treats location, minimum age, language and custom-audience
  exclusions as fixed, and everything else as a hint [S176]. Meta
  reports 7.2% to 14.8% lower cost per result by objective; that is
  Meta's figure, so test it here [S168].
- Default: Advantage+ audience, with suggestions from the client's
  engagers and past customers (consented list only), and the customer
  list excluded on acquisition.
- Detailed targeting still earns its place when the buyer is rare
  (a niche class, a single sport) or the sector limits targeting.
- Original audience: for retargeting, which Meta does not recommend
  Advantage+ audience for [S168]; windows in
  [audiences](../frameworks/audiences.md).
- Lookalikes: source of 1,000 or more engagers or customers [S9].
- Exclusions: converters, staff, current members, recent bookers.
- Trap: five stacked interests; the pool falls below the sum the
  budget needs and cost per result climbs.

## 5. Location

- Decision rule: draw the area the client can serve in time, not the
  area that looks big. A local business: a radius around the
  premises sized to the catchment, from 1 km up [S179]. A mobile
  service: the emirates or districts served, by name.
- "Living in or recently in": the only option now offered is both
  (`home` and `recent`) [S179]. The old choice of residents only is
  gone, so aim at residents by language, offer and district, not by
  the toggle [judgment].
- Tourist-facing (a beachfront cafe, a hotel spa, an event): the
  emirate, English first, recent visitors welcome. Residents'
  business (a clinic, a gym, home services): districts or radius;
  English, and Arabic where the brief asks (4yz).
- Minimum audience: run `check-meta-build.mjs`; it flags a pool too
  small for the budget (reach at 3 views a week must use under half).
- Default: radius = catchment + 20%; a delivery shop uses the delivery
  zone; a service uses the emirate.
- Trap: a 1 km pin on a villa area with 4,000 people.

## 6. Age, gender and language

- Decision rule: leave them open unless the offer is for one group
  that the law and the sector allow. Advantage+ audience lets you set
  only a minimum age of 18 to 25; the maximum is fixed at 65 and
  gender is a suggestion [S176].
- Why narrowing costs more: a smaller pool lifts the cost per
  thousand and starves learning; the system finds buyers outside the
  band anyway [judgment].
- Language: ads are in English unless the brief asks for Arabic (4yz);
  then they are separate ads. Leave the language field open, so no
  reader is cut off [judgment]
  ([Arabic copy](../frameworks/arabic-ad-copy.md)).
- Default: 18+, all genders, language open.
- Depart when: a women-only salon or class or a sector age limit;
  write the reason in the build.
- Trap: "women 25 to 34" because that is the client's picture of a
  customer, while the buyers are a fifth outside it.

## 7. Placements, devices and assets

- Decision rule: Leads, App promotion and Sales ad sets now default to
  Advantage+ placements and drop manual choice; Awareness, Traffic and
  Engagement keep it [S180]. Trade press said Engagement lost it too;
  Meta's own page governs [S180].
- Control without a manual list: customise the asset for each
  placement, set placement value rules, or use account-level
  exclusions [S181].
- Assets: 9:16 for Stories and Reels, 4:5 for feed, 1:1 as the safe
  fallback ([formats](meta-creative-formats.md)). Automatic fitting
  starts with 4:5 and 9:16 [S178]; give real ones, not crops.
- Devices and platforms: mobile only; all Meta platforms
  (Facebook, Instagram, Messenger, WhatsApp, Audience Network,
  Threads) [S180]. Meta reports 11.7% lower cost per action for
  Advantage+ placements [S180]; read the breakdown after 7 days.
- Default: Advantage+ placements, three ratios supplied.
- Trap: manual Reels only with a 1:1 image; the ad cannot deliver.

## 8. Bid, cost controls, frequency and attribution

- Decision rule: climb the ladder one rung at a time
  ([bids and budgets](../frameworks/meta-bid-and-budget.md)) [S146].
- Default: highest volume, no cost goal, until 30 days show a cost
  stable within 20%; then a cost goal at or under break-even.
- Frequency: read, do not cap, on Leads and Sales; a cap exists on
  reach buys ([frequency](../frameworks/frequency-placements.md)).
- Attribution: choose it and write it (we use 7-day click; Meta names
  no default) and judge with it all campaign; it is set per ad set [S5][S173].
- Spend limit: account limit = the agreed cap itself; reset diarised
  [S156][S40500].
- Depart when: 50 or more results a week; then a cost goal.
- Trap: a cost goal set from a hunch; delivery shrinks the next day.

## 9. Creative

- Decision rule: three or more different concepts, not recolours
  ([Andromeda](meta-andromeda.md)); Arabic ads, if asked, separate.
- Advantage+ creative options switch on one by one [S178]. Default:
  keep fit-to-placement and relevant comments; switch off text
  rewrites, translation, background generation and expanded images
  for any brand with a fixed voice, any Arabic type or logo, and every
  clinic. AI-edited images get an AI label [S130].
- Call to action by destination: WhatsApp "Send message"; booking
  "Book now"; shop "Shop now"; profile the most specific preset (not "Learn
  more"); call "Call now"
  [unverified]. Same words as the page
  ([message match](../frameworks/message-match.md)).
- Special ad category: housing, employment, financial products and
  services need their category, which strips lookalikes and fixes
  age to 18 to 65+ [S177]. Served sectors seldom need one; a
  vacancy ad, an instalment-finance offer or a property ad does:
  declare housing for property. Meta lists the audience limits for
  the US, Canada and some European countries; the UAE is not named
  on its help page read 2026-12-14 [S39310]. The check script flags a
  property build without the housing category.
- Clinics: approved wording, no outcome claim
  ([regulated ads](../frameworks/regulated-ads-routing.md)).
- Trap: switching every enhancement on; a clinic's claim is rewritten.

## 10. Naming, launch checks and the first 72 hours

- Naming: [naming conventions](../../measurement/naming-conventions.md);
  campaign name = `utm_campaign`.
- Before the performance lead's review, write the build as JSON
  ([template](../templates/campaign-build.md)) and the gate runs
  `skills/ppc-specialist/scripts/check-meta-build.mjs build.json`.
  Fix every ERROR; justify each WARN in the build. Then the
  performance lead reviews, then [pre-launch](../checklists/pre-launch.md).
- Upload paused a working day early; review can take longer [S158].
- First 72 hours ([launch](launch-72h.md)): look at hours 4, 24 and
  72 for approval, delivery, tracking and spend pace only.
- When to change what: one class of change, after learning ends,
  at most 20% on budget in a week [S4].
- When not to touch it: days 1 to 7 unless a rule is breached; any
  targeting, creative, event or bid edit restarts learning [S4].
- Trap: a day-two "optimisation" that resets learning.

## Failure modes

- A build copied from a US guide: UAE emirates, Arabic and the
  Sunday-start budget week change the reading.
- Settings chosen by default and never recorded; write each choice and
  its reason in the build.

## Output

A `campaign-build` block with each setting, its reason and the
checker's output attached.
