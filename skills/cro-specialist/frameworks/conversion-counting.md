# Counting conversions: chat, phone and offline

Verified: 2026-12-14 (Google Analytics and Google Ads help pages read that
day [S15700] to [S15705]; Meta reporting detail was not read).

Use before any audit or test, because a page whose best conversions
happen in WhatsApp or by phone looks broken in analytics that count
forms only. Sahaab and Daleel take bookings by phone and WhatsApp;
their tracking counts page views only.

## Principles

1. Decide what counts as a conversion, in writing, per client
   (see [benchmarks and lead quality](benchmarks-and-lead-quality.md)).
2. Count each route to the same lead, and de-duplicate where one person
   uses several routes [judgment].
3. Prefer a number you can audit (call log, WhatsApp conversation
   list) over a modelled one. Record how each number is gathered.

## Counting methods

Click events (cheap, always do):
- Ask for an event on every WhatsApp link click (`click_whatsapp`) and
  every `tel:` link tap (`click_to_call`), named as in the measurement
  pack's event taxonomy file, with the page and button location as
  parameters. In GA4, mark the event as a key event; it applies from
  that date forward and does not change history [S36].
- Use the recommended event name `generate_lead` for a completed lead
  action where the event fits, with value and currency parameters
  when you assign a value [S38].
- A click is intent, not a lead. Expect click-to-conversation
  conversion well below 100%; measure it by comparing clicks with
  first customer messages over a month.

Conversations (what really happened):
- Give each page or campaign its own prefilled WhatsApp text, such as
  a reference word, so the first message shows its source
  [S45].
- For click-to-WhatsApp ads on Meta, the conversation starts in the
  app; the ads platform reports it as a message, not as a site
  conversion. Reconcile monthly with the WhatsApp Business app or the
  customer inbox export [judgment; Meta's reporting detail was not
  confirmed from a primary page].
- The dispatcher or front desk logs each conversation outcome (booked,
  not booked, reason) in a sheet. Ten minutes a day; without it,
  nothing downstream is knowable.

Calls:
- Call tracking numbers (dynamic number insertion) attribute calls to
  source; they require a vendor service and a decision about showing
  a changing number on the page. Without them, count `tel:` taps and
  compare with the phone log.
- Google Ads call extensions and call assets report calls over a
  duration threshold; ask the ppc-specialist for that report.
- Ask callers "how did you hear about us" and log it as a fallback.

Offline outcomes:
- Match booked jobs or consultations to leads by phone number (strip to
  the national significant digits first). Import the outcome back to
  ad platforms as an offline conversion only with the
  ppc-specialist and with consent in place.

## Source tally for a one-person business

When the inbox shows more enquiries than analytics does (for example
9 in analytics against 21 chats in the owner's WhatsApp), the site
sees only part. Count by source, by hand:

1. Pre-filled message per page and course ("Hi, I am asking about
   the open-water course, from the website"), so the first message
   names its source [S45].
2. Weekly tally by the owner, 10 minutes on Sunday: for each new chat
   or call, the source (website, Instagram, a friend, a call, other)
   and the outcome (booked, not booked). A phone note or sheet is
   enough.
3. A `click_to_call` event and a call-tracking number only where the
   volume justifies it; otherwise the tally counts calls.
4. Four-week baseline before any change: enquiries by source and
   bookings. A site-only rate (9 of 410 sessions, 2.2%) is named as
   such; it understates the page, since chats that began on
   Instagram never touch the site.
5. Reconcile monthly: tally against analytics. A tally that is far
   larger than the clicks means the best route is outside the site:
   fix that route first.

## Reconciliation routine (monthly)

1. Total leads by route: forms, WhatsApp conversations, calls.
2. Total clicks by route from analytics.
3. Ratio of leads to clicks per route; unexplained shifts mean
   tracking broke or behaviour changed.
4. Report the funnel as visitors, intent clicks, leads, qualified,
   revenue.

## Failure modes

- Counting a WhatsApp click as a lead and celebrating.
- Double counting the call and the form for the same person.
- Tracking blocked by missing consent: sessions and events drop,
  looking like a conversion fall. Check consent rate first.
- Losing the source when a lead moves from web to phone.

## Check first when results are bad

Did tracking change on the date results moved? Compare event counts
with the phone log and inbox over the same days.

## Settings that change the count, read today

- GA4 key event: any collected event can be marked as one; it counts from
  the day it is marked and is shown in the Key events column of reports
  such as Landing pages and User acquisition [S15700].
- GA4 counting method and default value are set when you mark an event
  (create-event dialog) [S15706]. Choose the method before launch;
  record it in the tracking plan.
- GA4 can create an event from `page_view` (for example `thank_you`
  when the path matches a confirmation page) and mark that, without
  code. Never modify `page_view` itself: a modification overwrites the
  event for every page [S15706].
- `generate_lead` is the recommended event for a submitted form or
  request for information [S15701]. A `tel:` or WhatsApp click is not
  that; name it separately.
- Google Ads counting: "Every" (default for website actions and
  imports) counts each conversion after a click; "One" (default for
  calls from ads and phone-number calls on the website) counts one per
  interaction [S15703]. Leads: One. Sales: Every.
- Conversion windows: click-through 30 days by default, settable 1 to
  90; engaged-view 3 days by default, settable 1 to 30 since 11 August
  2026 ([measurement](../../measurement/ga4-attribution-settings.md));
  view-through 1 day [S15704]. A change applies
  to conversions from that day on, not to history [S15704]. Windows of
  at least 7 days are recommended; match the window to the sale cycle
  (clinic consultation: 30; furniture: 60 to 90) [S15704][judgment].
- Importing a GA4 key event into Google Ads gives the same counts in both
  and lets you bid on it; Google Ads conversions do not appear in the
  standard GA4 reports, only under Advertising [S15700].

## Offline outcomes, the method that works

1. Capture the click ID with the lead: store the GCLID (or the GA4
   client identifiers) in a hidden form field and the CRM record [S15705].
2. Enhanced conversions for leads adds hashed email or phone to the
   GCLID, so a lead whose click ID was lost can still be matched; Google
   reports a median 10% more conversions for advertisers who add
   first-party data to imported GCLIDs [S15702][S15705].
3. Import the stage the client calls qualified, then the sale, as two
   actions with different values; bid on qualified, report on sale.
4. Import weekly at least; late imports fall outside the window.
5. Consent first: send the hashed data only for users who consented;
   ask the ppc-specialist to confirm the tag and consent mode set-up.

## Choosing

- Client takes bookings by form only: `generate_lead` as key event,
  count One in Google Ads. Not: a click event, which counts intent.
  Near alternative: a thank-you page event, if the form cannot fire one.
- Client lives in WhatsApp and phone: click events as intent signals,
  the daily outcome sheet as the lead count, monthly reconciliation.
  Not: ad-platform "messages" as sales. Near alternative: call tracking
  numbers when volume (about 100 calls a month [judgment]) pays for them.
- Client closes by phone or in a showroom: offline import with GCLID and
  enhanced conversions for leads. Not: bidding on form fills alone, which
  trains the account on cheap, poor leads.
- Short cycle (under 7 days), one product: default window. Long cycle
  (over 30 days): lengthen the window and read cohorts, not weeks.
- No CRM discipline at all: the weekly source tally; do not build the
  import first, it will have nothing to import.

## More traps

- Marking `page_view` or `click` itself as a key event: every view counts.
- Counting method set to Every on a lead form: a person who re-submits is
  counted twice and bids drift toward duplicate-prone traffic.
- Changing a window or counting method mid-test: the before and after are
  not comparable; log the date and restart the baseline.
- Reading an import's lag as a fall: offline conversions arrive late, so
  the last two weeks always look short.
