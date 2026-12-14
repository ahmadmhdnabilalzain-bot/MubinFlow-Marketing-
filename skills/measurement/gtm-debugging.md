# Debugging tags: Tag Assistant, DebugView, network and BigQuery

Verified: 2026-12-13. Tools and screens are from Google's pages; the
order of checks is the agency's method [judgment].

Use when "it is not firing", "the number is double", "the number is
zero", or before any release. Event limits are in [event limits](
event-limits.md); the data-quality checklist is in
[data-quality-checklist](data-quality-checklist.md).

## Map

Sections in order: the four layers; Tag Assistant preview; DebugView;
network check; processed data; the symptom table as lists; the
release test sheet.

## The four layers

Test in this order and stop at the first fault [judgment]:
1. Page: does the data layer hold the right values at the right time?
2. Container: did the tag fire on the right trigger with the right
   variables and consent?
3. Network: did the request leave, and what did it carry?
4. Property: did GA4 receive and process it, and is it a key event?
Decision rule: a fault found at layer 2 is not fixed at layer 4.

## Tag Assistant preview

- Workspace, Preview, enter the site URL, Connect, Continue [S4126].
  "Include debug signal in the URL" can be unticked on pages that
  break with the parameter [S4126].
- The debug interface appears only in the browser that started
  preview [S4126]. A visitor on another device sees nothing; share an
  environment preview link for a client to look at [S4125].
- Preview an older version: Versions, More actions, Preview [S4126].
- Read per event: tags fired, tags not fired and why (the trigger
  conditions that failed), data layer content, variables' values.
- Trap: preview fires with the draft, not live; a tag that works in
  preview but not live was never published, or an environment or
  ad blocker differs.
- Trap: a cookie banner state saved from last time hides the first-visit
  path. Test in a fresh private window.

## DebugView

- Shows events and user properties as received, in real time, for a
  device in debug mode [S4138].
- Debug mode on for you: through Tag Assistant or preview mode. For
  everyone: `debug_mode: true` in the config, which marks all traffic
  as debug [S4138]. Remove it after the test; it also feeds the
  developer-traffic filter [S4108].
- Check in DebugView: event name spelled right, parameters present, the
  `value` and `currency` on purchase, `traffic_type` for internal
  traffic [S4109].
- DebugView proves receipt, not reporting. Reports lag [S4141].

## Network check

- Browser DevTools, Network, filter `collect` or the server domain.
  For each request read the event name (`en`), the measurement id
  (`tid`), the consent flags and the client id.
- Blocked requests (status blocked) mean an ad blocker or a consent
  gate. Compare in a clean profile.
- Two requests for one action means two tags or two containers.

## Processed data

- GA4 processing takes 24 to 48 hours to settle; standard intraday data
  arrives in 2 to 6 hours [S4141]. Judge a fix after a day, not at once.
- Events over the limits are dropped silently: names over 40
  characters, more than 25 parameters, values over 100 characters
  [S4110]. Check these before suspecting the site.
- Raw check: query the export ([ga4-bigquery-and-api](
  ga4-bigquery-and-api.md)) for the event and parameter. If it is in
  the export but not the report, the cause is key-event, custom
  dimension or threshold, not collection.

## Symptoms

- Zero events: no Google tag on the page; consent default denied with
  basic mode; blocker; wrong `G-` ID; tag paused.
- Doubled events: a hard-coded gtag as well as GTM; two containers;
  history `page_view` pushed twice; trigger fires on both click and
  submit.
- Revenue wrong: `value` as string with currency symbol; `currency`
  missing; tax or shipping mixed in; refund sent as positive.
- `(not set)`: parameter not registered; consent update late; a tag
  fired before the Google tag [S4128].
- Direct traffic high: UTM stripped by a redirect; cross-domain `_gl`
  missing; payment gateway not in unwanted referrals [S4112][S4113].
- Self-referral: subdomain cookie domain differs [S4112].
- Sessions up, conversions flat: session timeout changed or a
  double `page_view` [S4114].

## Release test sheet

Per change, on the QA environment first [S4125]:
1. Event list from the plan: each event fired once per action.
2. Each parameter present and in range.
3. Consent: four runs ([consent mode](gtm-consent-mode.md)).
4. Mobile, Arabic page, English page.
5. No new request to an unknown host.
6. Previous version number written down for revert [S4127].
Sign off with date and tester name; keep the sheet with the version.

## Read again on 2026-12-14

Google's DebugView page [S14342]: the seconds stream shows events
from the last 60 seconds with the device's own time stamps; the
minutes stream is one circle per minute for the last 30 minutes, and
clicking a circle fills the seconds stream; the right column shows top
events and the user properties of the selected device. With several
debug devices on, pick one in the device selector so developers do not
cross-read each other. DebugView does only limited attribution, like
Realtime; read source and medium in the acquisition reports, not
here [S14342]. Debug mode for one's own device is best for tests;
for all devices it needs a configuration change and must be removed
afterwards.

## Choosing

- "Tag not firing": layer 2, Tag Assistant; do not open DebugView
  first.
- "Event in DebugView, not in the report": layer 4: wait 24 to 48
  hours, then check key event, custom dimension, thresholds.
- "Number doubled": network tab count first, then containers on the
  page, then history `page_view`.
- "Source wrong": acquisition reports, not DebugView [S14342].
- Client cannot install an extension: environment preview link
  [S4125].

## Traps

- Leaving `debug_mode: true` on live traffic: developer traffic
  filter and polluted DebugView.
- Testing logged in as an internal user in a property that filters
  internal traffic: events vanish and the fix looks broken.
- Judging a fix at 10:00 the same day: intraday data is a partial
  view [S4141].
