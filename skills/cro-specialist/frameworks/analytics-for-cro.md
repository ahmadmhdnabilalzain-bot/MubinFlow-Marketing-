# Analytics for conversion work

Verified: 2026-12-06.

Use when setting up or reading funnels, events and segments. The
definitions of metrics, UTM and attribution are in the
[measurement pack](../../measurement/SKILL.md); the tracking plan is
the marketing-analyst's `measurement-plan`. This file holds what the
CRO Specialist needs from them.

## Events a CRO needs

Events are defined in the `measurement-plan`, by the names in the
measurement pack's event taxonomy file (`click_whatsapp`,
`click_to_call`, `generate_lead`, `booking_confirmed`, the e-commerce
set). The CRO asks for these, and does not define new ones:

- Page views with language and page type as parameters.
- Clicks: WhatsApp, phone, email, primary buttons, language switch.
- Form: start, field error, submit, success.
- E-commerce: view item, add to basket, begin checkout, add payment,
  purchase, with value and currency.
- Booking: slot viewed, slot chosen, confirmed.
- Scroll depth at set points, only if it informs a decision.
Name events consistently; do not rename live events mid-test.

## GA4 facts that matter

- Key events are the events you mark as important (formerly called
  conversions); you can mark up to 30 per standard property; it
  applies going forward only [S36].
- Funnel exploration: up to 10 steps, open or closed funnels, up to
  four segments compared at once; steps are conditions on events or
  dimensions; a user enters the funnel once per date range [S37].
- Data thresholds can hide rows with few users, which matters on small
  UAE sites; widen the date range to reveal them [S39].
- For lead events, `generate_lead` is a recommended event name [S38].

## Funnel analysis rules

1. Build the funnel from events that exist; verify each event fires on
   a test visit before reading numbers.
2. Always split by device, language, source and new against returning.
   Overall averages hide the problem: a 2% rate may be 4% on desktop
   English and 0.8% on mobile Arabic.
3. Report counts with rates; flag any cell under 100 events as
   unreliable [judgment].
4. Compare same weekdays and seasons; do not compare Ramadan weeks with
   non-Ramadan weeks without saying so.
5. Check data quality: duplicate events, bot traffic, consent loss,
   cross-domain breaks (payment gateway or booking widget on another
   domain), self-referrals.

## Segment ideas that find problems

- Mobile Arabic against mobile English.
- Paid search against paid social against organic.
- New against returning.
- Landing page by ad group.
- Time to first action and hour of day (after-hours enquiries).

## Failure modes

- Reading a funnel with a step that fires twice.
- Trusting conversion counts when consent banner blocks 30% of
  sessions; measure consent rate and note it [judgment].
- Using engagement time as proof of interest on pages that load slowly.

## Check first when results are bad

Did events change? Did a site change alter selectors or form IDs? Are test
visits excluded (internal traffic)?
