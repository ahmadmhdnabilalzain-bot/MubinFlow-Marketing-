# Event design limits in GA4: names, case, length, counts

Verified: 2026-12-13, re-read in full 2026-12-14 [S14302][S14303][S14304];
against Google's help pages (sources tagged).
Limits change; read the pages again before a build and before an audit.

Use when a developer or client asks "how should the events be named",
"does case matter", "the event name is long", "how many events or
parameters can we send", or when a report shows near-duplicate event
names. The naming style (snake_case, verb first) is in
[event taxonomy](event-taxonomy.md) and [naming conventions](
naming-conventions.md); this file holds the platform's rules and what
the platform does when a name breaks them.

## Map

- Lines 21-44: the naming rules.
- Lines 45-68: length and count limits.
- Lines 69-93: what happens when a rule breaks.
- Lines 94-119: auditing and repairing names.

## Naming rules

Google Analytics 4 states these rules for a new event name [S314]:
- Names are case sensitive: `my_event` and `My_Event` are distinct
  events.
- A name starts with a letter and uses only letters, numbers and
  underscores; no spaces.
- Non-English letters are allowed.
- Reserved prefixes and names are refused; the page lists them (page
  view, scroll, click, first visit, file download among them) and says
  the list is not exhaustive [S314].

Consequence for a client who sends `Add_To_Cart`, `addToCart` and
`add to cart` from different pages: these are three different names,
none of them the recommended `add_to_cart`, so the standard
e-commerce reports and ad-platform mappings that expect the
recommended name do not see them [S314][judgment]. The third breaks the
no-spaces rule; what the web tag does with a space is not stated on the
pages read [unverified], so test it in DebugView rather than assume.

Choose one casing (lowercase snake_case), one verb order, and keep to
the recommended names where they exist; a custom name is for what the
recommended list lacks.

## Length and count limits (collection)

On a standard property, collection limits are [S315]:
- Event name: 40 characters.
- Event parameters per event: 25; parameter name 40 characters;
  parameter value 100 characters (page title 300, page referrer 420,
  page location 1,000).
- User properties: 25 per property; name 24 characters; value 36
  characters; User-ID value 256 characters.
- Distinctly named events: no limit for web data streams; 500 per
  app user for app streams, not counting automatically collected and
  enhanced measurement events [S315].
- Item-scoped custom parameters on an e-commerce event: up to 27 [S315].
- Per user per day: 100,000 events, 2,000 sessions, 10,000 conversions
  [S315].

Configuration limits (what you register for reports) are separate
[S125]: for example 30 key events, 50 event-scoped and 25 user-scoped
custom dimensions, 50 event-scoped custom metrics. Register a
parameter only when a report needs it.

Event name and parameter name limits cannot be raised by upgrading to
360; other limits can [S315].

## What happens when a rule or limit is broken

- **Over-long event name**: the platform does not process an event
  name over 40 characters [S315]. The event is lost, not shortened.
  Check the 60-character label the developer chose: it is not
  collected.
- **Key event with a name too long**: marking an event as a key event
  appends `_c`; if the name exceeds 40 characters the suffix is
  missing and the event is not reported as a key event [S315][S31402].
  Measurement Protocol and Data Import carry the same rules: 25
  events and 130 kB a request, 25 user properties, user property name
  24 and value 36 characters [S31404][S31406].
- **Invalid name, over-long or invalid parameter, extra parameters,
  over-long user property**: for app streams Google documents the
  outcome: an invalid event name is ignored and an error event is
  logged; an invalid parameter is dropped and an error recorded; extra
  parameters beyond the limit are dropped; a user property change with
  an invalid name is ignored [S316]. For web streams treat the same
  outcome as the working assumption and test it [judgment].
- **Measurement Protocol**: events sent server-side can be validated
  first. The validation server returns messages with codes such as
  NAME_INVALID, NAME_RESERVED, VALUE_OUT_OF_BOUNDS and
  EXCEEDED_MAX_ENTITIES and does not record the event in reports
  [S317].
- **Case or spelling variants**: nothing is rejected; the report simply
  shows several events with split counts. This is the commonest
  silent fault and is only found by audit.

## Auditing and repairing

1. List every distinct event name from the last 30 days (Events
   report or Data API). Sort the names ignoring case and underscores;
   groups of near-matches are the faults.
2. For each name check: letters, numbers and underscores only; starts
   with a letter; 40 characters or fewer; not reserved; in the
   measurement plan.
3. Count parameters per event and the length of values (long page
   titles or free-text values are the usual breach).
4. Fix at the source: the developer renames the event in the tag or
   data layer. Fixing at source is the only repair that cleans future
   data and any server events.
5. A quicker stop-gap exists: GA4 can rename an event and its
   parameters after collection. Renames do not apply to historical
   data, and renaming a key event removes its key event status; mark
   it again [S324].
6. Past data stays split. Report old and new names together with a
   note of the date of change; do not rename in the past.
7. Re-test each corrected event in DebugView, then reconcile 14 days
   of counts against orders or confirmed leads within the tolerance in
   the [data-quality checklist](data-quality-checklist.md).

Other platforms: the limits for Meta and TikTok custom events were not
opened for this file [unverified]; read each platform's current help
page before specifying custom events or custom parameters there.

## Read again on 2026-12-14

All collection limits above matched Google's page today [S14302]. New
points from that read:
- The page says the platform does not log the 26th user property or
  an event name over 40 characters; it points to an error-codes page
  for the error events [S14302].
- The 100,000 events per user per day cap is for tag or SDK
  collection; server-to-server requests have their own limits
  [S14302].
- Character counts use the encoded URL length, and a double-width
  letter counts as one [S14302]. An Arabic page URL percent-encodes
  to six characters per letter (two bytes), so a long Arabic path can pass
  the 1,000-character `page_location` limit sooner than an English
  one [judgment, from the encoded-length rule].
- Configuration limits per property, read today [S14304]: audiences
  100, key events 30, event-scoped custom dimensions 50, user-scoped
  25, event-scoped custom metrics 50, saved comparisons 50, saved
  segments 50, Ads links 400, explorations 200 per user and 500
  shared, data retention up to 14 months, 10 million events per
  ad-hoc query before sampling, and 100,000 rows per export. Once a
  limit is reached nothing more can be configured; some items can be
  archived to free room [S14304].
- Report and dashboard limits, read 2026-12-14 [S39216]: an
  exploration holds up to 10 visualizations (tabs), 20 dimensions and
  20 metrics, 10 segments and 10 filters per tab; a user may keep 200
  explorations a property and a property 500 shared ones; a query over
  10 million events is sampled. GA4 dashboard (not Looker Studio):
  at most 15 cards per dashboard on a standard property and 30 on a
  premium one; no API support, segments or card-level comparisons
  [S40700]. Chart caps in Looker Studio: see marketing-analyst
  `frameworks/reporting-tool-limits.md` (not published by Google)
  [judgment].
- The naming page repeats the four rules and says a reserved name
  shows an error in the interface; it states no behaviour for a name
  with a space, so the DebugView test above stands [S14303].

## Choosing

- Parameter needed in reports? Register it as a custom dimension only
  if a named report or audience uses it; 50 slots are for the life of
  the property. Otherwise send it and read it in BigQuery.
- Value longer than 100 characters (a page title, a free-text
  answer)? Send a short code or the first 100 characters, and keep
  the full text in the CRM. Do not send personal text.
- Near 25 parameters on one event? Split into two events with
  different meanings, not one fat event.
- Name already live with the wrong case? Fix at source and report
  both names for the overlap; rename after collection only for a
  quick stop-gap, because it does not touch history.
- Near 500 events on an app stream? The count excludes automatic and
  enhanced events; audit for names that carry a value (`click_5`).
  Move the value into a parameter.

## Traps

- Putting a value in an event name (`purchase_AED_250`): every value
  becomes a new event, and the 500 app limit arrives.
- A key event name of 39 or 40 characters: the appended `_c` pushes it
  over and it stops counting as a key event [S14302].
- Registering a dimension for a one-off campaign: the slot never
  comes back unless archived.
- Assuming the 14-month retention covers standard reports: it is for
  explorations; check the setting (see [data settings](
  ga4-data-settings.md)).
- Quoting 360 as a fix for name length: those limits cannot be raised
  [S14302].
