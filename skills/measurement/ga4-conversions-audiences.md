# GA4 key events, audiences and custom definitions

Verified: 2026-12-13. Limits are standard-property limits from Google's
help pages; 360 is higher and is not covered.

Use when choosing which events count as conversions, linking to Google
Ads, building audiences, or registering custom dimensions and metrics.

## Map

Sections in order: key events; sending them to Google Ads; audiences;
custom dimensions and metrics; channel groups; limits table;
failure modes.

## Key events

- Any collected event can be marked a key event; the Key events
  column then appears across reports and in Attribution [S4102].
- Limit 30 key events per property [S4111]. An event name over 40
  characters cannot be a key event, because the suffix `_c` is
  lost [S4110].
- Per user per day: 10,000 conversions [S4110].
- Decision rule: a key event is a step that earns money or a booked
  lead the client counts in the same words: `purchase`,
  `generate_lead`, `book_appointment`, `begin_checkout` only if the
  client buys on it. Scroll, video and page views are never key events
  [judgment]. Default: 3 to 6 key events per property.
- Trap: marking `form_submit`, a button click and `thank_you` all as
  key events; one lead counts three times and Ads bids on noise. One
  business action, one key event, one source of truth
  ([event taxonomy](event-taxonomy.md)).
- Counting: set once per event or every time; for leads count once
  per session and keep a unique id (`transaction_id`) on purchases so
  a reload does not double-count [S4144][judgment].

## Sending key events to Google Ads

- Create Google Ads conversions from GA4 key events so counts agree
  between the two and organic and non-Google channels are reportable
  [S4102]. Google Ads conversions do not appear in standard GA4
  reports; they sit in the Advertising section [S4102].
- Link: Google Ads and GA4 link enables shared conversions and
  audiences; up to 400 Ads links per property [S4149][S4111].
- Attribution: Google paid channels or paid and organic; with paid and
  organic the window and counting method are managed from GA4 [S4104].
- Decision rule: bid on the GA4 key event only when the Google tag on
  the site also sends enhanced conversions data; otherwise import is
  weaker than the native Ads tag [judgment]. Enhanced conversions:
  three methods (automatic detection, CSS or JavaScript variables,
  code snippet); email preferred; address needs first name, last
  name, postal code and country; all hashed [S4140].
- Trap: the same purchase counted twice in Ads, once from the native
  Ads tag and once from the GA4 import, both set to Primary. Set one
  as Primary and the other as Secondary.

## Audiences

- Limit 100 per property; 500 characters per condition; membership
  duration up to 540 days; exported to any number of destinations
  [S4118][S4111].
- Audiences re-evaluate as data arrives; a user who no longer meets
  the condition leaves [S4118].
- Decision rule: build the five that Ads will use: all purchasers, all
  leads, add to cart not purchased within 7 days, engaged 30-day
  visitors, and a service-page viewer list [judgment]. Exclude
  purchasers from prospecting.
- Trap: demographic conditions are thresholded [S4106]; an audience
  built on age or interest may fill slowly or not at all.
- Consent: an audience built from users who denied ad storage is
  empty for Ads use. State this in the plan ([consent mode](
  gtm-consent-mode.md)).

## Custom dimensions and metrics

- Limits: user-scoped 25, event-scoped 50, item-scoped 10, custom
  metrics 50, calculated metrics 5 [S4119][S4111].
- A parameter sent but not registered is stored raw and invisible in
  reports and Explorations [S4119]. Register it before you need the
  report; it only fills going forward [judgment].
- Decision rule: register a parameter only if a report or audience
  will use it. Names at most 40 characters, values at most 100,
  25 parameters per event [S4110]. Reuse the standard names first
  ([event limits](event-limits.md)).
- Never register an email, phone, name or national ID as a
  dimension. Send a category ("treatment_type") not a person
  [S4110][judgment].
- Ecommerce: `items` up to 200 elements, up to 27 custom item
  parameters, `item_id` or `item_name` required, `currency` with
  `value` [S4144].

## Channel groups

- The default channel group cannot be edited; custom groups can be
  built, and they apply to reports, not to history unless chosen
  [S4148].
- Decision rule: create a custom channel group only to split what the
  default merges (WhatsApp click-to-chat, influencer links, QR on
  menus) and only after the UTM convention is in force ([UTM](
  utm-convention.md)). Trap: building a rule on `source` text that
  differs by case; `Instagram` and `instagram` are separate values.

## Failure modes

1. More than 30 key events wanted; the 31st is refused. Archive first.
2. Event name over 40 characters never becomes a key event.
3. Double key event for one action.
4. Custom dimension registered after the campaign; history is blank.
5. Audience on demographics stays empty by thresholding.
6. Ads conversion duplicated from native tag and GA4 import.

## Read again on 2026-12-14

Google's key events and audience pages [S14333][S14334]:
- Key events count in the Key events column and in Advertising
  reports; a Google Ads conversion made from a key event matches the
  Analytics count, can bid, and builds remarketing lists, but Ads
  conversions do not show in standard Analytics reports [S14333].
- Audiences: 100 per standard property; a user is re-evaluated as
  data arrives; conditions may be static (ever true) or dynamic
  (true now); sequences order steps as "indirectly" or "directly
  followed by", with scope across sessions or within one session and
  an optional time limit; includes are evaluated first, then
  excludes, which may be temporary (while the condition holds) or
  permanent (ever met); membership lasts up to 540 days from the
  last time the user was added; a new audience takes in the last 30
  days of matching users for Google Ads only [S14334].
- The Ads list is prepopulated with up to 30 days of data where it
  is available, so a small audience is slow to reach the minimum
  list size for serving [S14334][judgment on list size: read the
  Ads page before promising a date].

## Choosing

- Retarget cart abandoners: sequence `add_to_cart` then not
  `purchase`, dynamic, exclude purchasers temporarily for 7 days.
- Stop sending ads to buyers of a one-off service: exclude
  permanently.
- Re-engage past customers after a season: membership 180 to 540
  days, static include of purchasers.
- Lookalike or demographic audience on a small site: expect
  thresholding; use behaviour conditions instead.
- Only 2,000 users a month: two audiences at most; lists will not
  fill [judgment].

## Traps

- Dynamic include with a static exclude, or the reverse, giving an
  empty audience.
- A sequence scoped to one session when the journey spans days.
- Counting 30 key events as a budget; unused ones can be archived,
  but names over 40 characters never qualify [S4110].
