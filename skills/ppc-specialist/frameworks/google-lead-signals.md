# Google lead signals: offline imports and enhanced conversions

Verified: 2026-12-13

Search, Performance Max and Demand Gen all optimise to the conversion you
give them. For a call-led or WhatsApp-led UAE business the form fill is a
weak signal. This file says how to send Google the signal that matters.

## The ladder

Pick one stage to bid on; bidding to two stages inside one target is
duplicative and weakens the result [S804].

1. Form submit, call over a set length, WhatsApp click: volume signals.
2. Qualified lead: the client confirms the lead is real and in budget.
3. Booked job, visit or order.
4. Won deal or delivered order with value.

Bid on the deepest stage that gives at least 15 conversions in the
last 30 days: Google's tip for Performance Max lead goals [S804]; the
entry rules for Target ROAS differ by campaign type (see
[bidding](bidding.md)) [S4005]. Below 15, bid on the stage above and
import the deeper stage as a secondary, non-bid goal
([signals](conversion-signals.md)).
Google's own lead guidance names Qualified Lead and Converted Lead as
goal types to use, with extra protection against invalid lead activity
[S804].

## Enhanced conversions for leads

- It adds hashed first-party data, such as an email address, to the offline
  conversions you already import, so Google can match leads that lost
  their click ID [S815].
- Keep sending the click ID where you can; Google says it helps attach the
  offline conversion to the exact click [S815].
- It needs a Google-default attribution model such as data-driven, and it
  does not support external attribution [S815].
- Upgrade existing imports instead of rebuilding; run both until one or
  two conversion cycles have passed before switching the old one off
  [S815] [judgment on the length].

## The 2026 plumbing change

From 15 June 2026 Google moved offline conversion and enhanced
conversions for leads uploads to the Data Manager API and blocked them in
the Google Ads API; a developer token with no calls from January to June
2026 does not get legacy access [S815]. Any CRM sync built on the old
upload route fails silently if nobody checks. Check, for each client:

1. Which route uploads the conversions today (file, API, partner tool).
2. The last successful upload date in the conversions diagnostics.
3. That the CRM status names map to the goals
   ([lead states](../playbooks/whatsapp-lead-forms.md)).

Done when every client with an import shows an upload in the last 7 days.

## Consent and data rules

- Hash and send only data the client has the right to use for
  advertising; the form's consent text is the client's
  ([compliance pack](../../compliance/SKILL.md)).
- Health, finance and other sensitive lead data stays out of uploads
  unless the sector rules allow it; ask before building
  ([regulated ads](regulated-ads-routing.md)).
- Customer Match lists follow the same rule, and sensitive categories
  cannot use them [S58].

## UAE specifics

- Calls and WhatsApp are the main conversion in many services. Count a
  call only above a duration set from the client's real calls (30 to 60
  seconds is a starting point) [judgment]; import the booked outcome
  weekly.
- Currency: import value in AED; keep one value rule per client so
  Maximise conversion value learns one scale.
- Weekend: the UAE weekend is Saturday and Sunday. Leads that arrive then
  are often qualified on Monday. Google's import asks for the date and
  time the conversion occurred, with its time zone, and a click ID
  that matches [S4004]: send the qualify time, not a backdated click
  time. A late upload is allowed; one past the action's conversion
  window (1 to 90 days, set per action [S4006]) is not counted
  [unverified: the page names no late-upload rule]. Upload an extra
  day's data each time; reports take 24 to 48 hours [S4004].

## Failure modes

- Importing every form fill as "qualified": the system learns to find form
  fills, and cost per booked job rises.
- Two stages bid in one strategy.
- Import time zone wrong: conversions fail to match or land on the wrong
  day. Use the account's time zone in the file [judgment].
- Hashing an email that was changed in case or spacing: normalise first
  [judgment].
