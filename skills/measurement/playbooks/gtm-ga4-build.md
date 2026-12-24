# Playbook: GA4 and GTM build, brief to hand-in

Verified: 2026-12-14 (settings in the steps read against Google's pages;
the web interface itself was not driven, so menu labels may have moved)

## Trigger

A new client site or app needs tracking built, or an existing set-up is
inherited or failing. Owner: marketing analyst. Builder: web developer
for the data layer and server work. Second reader: performance lead for
anything that feeds an ad platform. The client owns every account; our
access is what Connect grants ([account access](
../gtm-web-container.md)).

## Inputs

The intake answers; the site list and booking or payment hosts; the
business actions that earn money (booking, call, chat, purchase); the
cookie banner status and the client's choice of consent mode; the ad
platforms in use; the monthly cap from the plan ([unit economics](
../unit-economics.md)). Sectors: clinic, cafe, salon, shop, gym, home
services, B2B firm. Event names: [taxonomy](../event-taxonomy.md).

## Steps

1. **Fix the questions.** Write the three decisions the client takes from
   the numbers (for example: which ad brings bookings; which page loses
   them; what a booking costs). Done when each decision has a metric
   and a number that would change it ([funnel metrics](
   ../funnel-metrics.md)).
2. **Name the key events.** One business action, one key event, 3 to 6
   in all [judgment]; the platform limit is 30 [S19516]. Done when each has an
   owner, a trigger source and
   a value (or "none") ([conversions](../ga4-conversions-audiences.md)).
3. **Create or take over the accounts.** Client login owns GA4 and GTM;
   two administrators advised; we ask for no role [S4130][S4139].
   Done when the client can sign in and see both.
4. **Set the property.** Time zone Dubai, currency AED, retention 14
   months, session timeout left, Google signals per the notice,
   reporting identity per login, attribution paid and organic with
   data-driven and the lookback chosen for the sector ([property](
   ../ga4-property-setup.md), [data settings](../ga4-data-settings.md)).
5. **Define internal traffic** in testing; link BigQuery; link Google Ads
   when ads run. Done when `traffic_type` shows in DebugView for the
   office.
6. **Write the data layer spec** for the developer: event names, the
   parameters, when each is pushed, and the ecommerce clear. Done when
   the developer has confirmed each event can be pushed after success,
   not on click ([container](../gtm-web-container.md)).
7. **Build the web container** in a workspace: Google tag, consent
   default on Consent Initialization, event tags, constants for IDs,
   hostname block for staging, naming scheme. Done when the Workspace
   Changes list shows only your work.
8. **Consent.** Install the CMP template; set defaults and update on
   every page; add Require additional consent on each non-Google tag
   ([consent mode](../gtm-consent-mode.md)). Done when the four-run
   test passes and is recorded.
9. **Server side only if the decision rule says so** ([server
   side](../gtm-server-side.md)). Done when the quality gate there
   passes, or the plan states "not needed" with the reason.
10. **Check the plan.** Write the plan as JSON; the check runs on your
    text (`scripts/check-tracking-plan.mjs`). Done when no
    error remains and each warning has a written reason.
11. **QA on the QA environment**, then the release test sheet
    ([debugging](../gtm-debugging.md)). Done when each event fires once
    per action with correct parameters on mobile, Arabic and English.
12. **Second read.** The performance lead (or analyst for the builder)
    reads the version diff and the checker output. Done when their
    approval is written in the file sheet. Publish with a named
    version.
13. **Watch seven days.** Compare event counts with the order, booking
    or call system; tolerance in the [data-quality checklist](
    ../data-quality-checklist.md). Done when the gap is inside it or
    explained in writing. If CRM sales are imported: read the upload
    job ([errors and job status](../google-ads-upload-errors.md),
    "Job status"; GA4 [after an upload](../ga4-import-and-dedup.md),
    "After an upload") and wrong or refunded sales go through
    [adjustments](../google-ads-adjustments.md), "When an import was wrong".
14. **Hand in** the pack in "Hand-in" below.

## Hand-in

One page for the client, one sheet for the file:
- Client page: what is measured, in plain words; what the dashboard
  can and cannot say; what is modelled (nothing, unless eligible) and
  what is missing because visitors declined; who holds each account.
- File sheet: property and container IDs, version number and date,
  key events with triggers, consent mode choice, checker output, QA
  sheet, change log start, review sign-off, hosting cost in AED if a
  server container exists.

## Quality gate

Pass only if all are true:
1. The checker returns no errors.
2. Purchase or lead events carry a unique id; a reload does not double
   count (tested).
3. Test and live data are separate (environment and hostname block).
4. Consent four-run test recorded.
5. The client signed in to both accounts the same day.
6. Counts match the system of record inside the tolerance, or the gap
   is explained.
7. Nothing in the container sends an email, phone or name in clear.
8. No compliance claim in the hand-in; legal questions went to the
   compliance pack.

## Settings this playbook sets, read 2026-12-14

- Data retention: a standard property offers 2 or 14 months for
  user-level and key event data; the longer choices are for 360 only
  [S19515]. Step 4's 14 months is therefore the maximum, not a
  midpoint. Age, gender and interest data keep 2 months whatever you
  choose [S19515]. Set "Reset user data on new activity" on the same
  screen on purpose, not by default [S19515].
- Limits per property: 30 key events, 50 event-scoped custom
  dimensions, 100 audiences [S19516]. A build that registers a
  custom dimension for every parameter hits 50 quickly; register
  only parameters a report needs.
- GTM permission levels: Read, Edit, Approve, Publish; Approve can
  create versions but not publish, Edit cannot create versions
  [S19517]. We ask the client to add no user for this, so step 12
  is held by the written second read, not by these levels
  [judgment].
- Time zone, currency, session timeout and the rest of step 4 are in
  [property setup](../ga4-property-setup.md).

## Choosing

- Client wants history for two years: standard properties keep at
  most 14 months; export to BigQuery from day one
  ([BigQuery](../ga4-bigquery-and-api.md)) rather than promise it.
- One person runs the account: a written second-read step still
  applies; do not pretend an Approve step exists in the tool.
- Many parameters wanted in reports: pick the 10 that serve the
  three decisions of step 1; the rest stay in BigQuery.
- Interim build (no developer): fewer events, tagged "interim", over
  more events with guessed triggers.

## Departure rules

- No developer available: build triggers on clicks and thank-you page
  URLs, mark the plan "interim", and log each as technical debt.
- Third-party booking engine you cannot edit: cross-domain plus a
  thank-you URL trigger on the booking host if it allows the tag;
  otherwise measure to the click and say the booking is not measured.
- Inherited container with unknown tags: do not delete; pause, log, and
  watch a week before removing.
- A client who demands every tag live before a consent choice: state
  the trade-off in writing and refer it to the compliance pack.

## Failure modes

1. Build before the questions; many events, no decision.
2. Agency account owns the container.
3. Published from a shared workspace with another person's draft.
4. Tested on the live site; test events in the live data.
5. Hand-in promises modelled data the property cannot have.
