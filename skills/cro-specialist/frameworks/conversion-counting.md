# Counting conversions: chat, phone and offline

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
