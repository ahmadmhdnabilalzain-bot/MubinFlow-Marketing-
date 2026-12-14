# Example: diagnosing a clinic with weak tracking

This is the diagnosis block of an `optimisation-plan`.

- Client: Sahaab Skin Clinic (fictional)
- Version: v1, 2027-02-08
- Author: `performance-lead`
- Status: draft
- Built from: `paid-report` v1, front-desk booking log

A worked use of the
[diagnosis playbook](../playbooks/underperformance-diagnosis.md) for
Sahaab Skin Clinic (fictional), ramp month with AED 8,400 of media.

## The situation

The PPC specialist reports 140 conversions at AED 60 each against the
AED 260 ceiling and asks to scale. The front desk has 52 consultations
booked that month; when asked, 17 said they came from an advert.

## Step 1: tracking (layer 1)

- Platform conversions: 140. Business-side bookings attributed to ads:
  17. Over-claim ratio 140 / 17 = 8.2, far beyond the measurement
  pack's 1.3 tolerance.
- Real cost per booked consultation: 8,400 / 17 = AED 494 against
  AED 260. The platform figure of AED 60 is invalid.
- Cause found: the conversion action counts a page view of the
  treatment page. Calls and WhatsApp bookings (the clinic books by
  phone and WhatsApp) are not counted at all.

Verdict: layer 1 fails. Nothing below it is judged yet.

## Actions (owner, date)

1. Replace the conversion goal with: call click of 60 seconds or
   more through a tracking number; WhatsApp click; booking form.
   Owner: PPC specialist, in two days.
2. Faisal's front desk records the source of every booking (a
   dropdown: advert, Google Maps, Instagram, referral, other) and
   marks attended or not; the analyst collects it each Monday.
3. After two weeks upload booked and attended consultations as
   offline conversions ([lead quality loop](../playbooks/lead-quality-loop.md)).
4. Hold: no budget rise, no bid-strategy change, no creative tests
   until the over-claim ratio is below 1.2.

## What not to do yet

- Do not rewrite ads (layer 3) or the page (layer 5); the data
  cannot tell whether either works.
- Do not lower the AED 260 target: it is set by the client; it is
  checked after clean data.

## Re-read in two weeks

- Expect the platform count to fall sharply and cost per booked
  consultation to read near AED 450 to 500.
- Then diagnose layers 2 to 6: search terms (are patients in Dubai
  searching treatment terms?), angles, the offer (consultation
  price), the landing page (slow on mobile, English only) and the
  follow-up (WhatsApp response time).
- Forecast with ranges from clean data
  ([forecasting](../frameworks/forecasting-ranges.md)); the base
  case needs the booking rate to reach about 2.6 per cent.

## Business reasons for the client

"Today the advertising account counts visits as results. Counting
real bookings will make the numbers look worse before they look
better, and it lets us find where patients drop out."

## Compliance note

Healthcare ads need regulator approval before they run and doctors
review medical content; the Account Manager confirms the approval
reference before any new creative launches.

## Open items

| Item | Owner | Due |
| --- | --- | --- |
| Count calls, WhatsApp clicks, bookings | `ppc-specialist` | Day 2 |
| Log the source of every booking | Faisal | Day 1 |
| Regulator ad approval on file | `account-manager` | Pre-launch |

## Hand-off

| To | What they do next | By |
| --- | --- | --- |
| `ppc-specialist` | Rebuilds conversion tracking | 2027-02-10 |
| `marketing-analyst` | Collects the booking log | 2027-02-15 |
| `account-manager` | Explains the figures to the client | 2027-02-11 |
