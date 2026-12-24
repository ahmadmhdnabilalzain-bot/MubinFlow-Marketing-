# Email or WhatsApp campaign build sheet (`email-campaign`)

**Advice only: not a service we sell.**

- Client: Daleel Home Care (fictional)
- Version: v1, 2026-12-15
- Author: `crm-email-specialist`
- Status: signed off
- Built from: `marketing-strategy` v2, `copy-deliverable` v2,
  `design-deliverable` v1, `measurement-plan` v2
- Sign-off: `performance-lead`, 2026-12-16
- Release: Khalid (owner), 2026-12-17, level 1, standing release Daleel
  renewal flow

## Campaign
- Campaign D-12, annual maintenance contract renewal notice at 30 days;
  one sheet per message of an automated flow.
- Channel: mixed
- Send: from 2026-12-17 at 10:00 UAE time on weekdays, email with a
  WhatsApp reminder, in a daily batch under 50.
- Objective: renew 60 per cent of expiring contracts.
- Decision: whether to extend the price lock to every contract customer.
- Funnel: contracts average AED 1,450 a year and earn 55 per cent gross
  margin against 42 per cent on one-off jobs, so a renewal outweighs a
  discount-led job; 31 per cent of first-time customers rebook.

## Inputs
- `marketing-strategy` v2; `copy-deliverable` v2 in English and Arabic;
  `design-deliverable` v1 (email shell); `measurement-plan` v2 with the
  renewal event.
- Notes: the price lock date comes from Khalid; renewal notices are
  service messages and carry no offer.
- Missing: Not applicable: nothing is missing at this version.

## Audience
- Segment: contract customers with an end date 30 days away; rule
  `contract_end = today + 30`; about 25 a week.
- Source: the contract list in the Daleel customer sheet, loaded to the
  email platform weekly.
- Exclusions: cancelled, in dispute, job open in the last 7 days, no
  consent for email or WhatsApp (about 3 a week); phone-only contacts go
  to Mariam's call list; final count about 22 a week.
- Consent basis: the service contract form with a tick for renewal
  reminders as a service message and a separate tick for offers;
  reminders use the first; wording v1.
- Consent proof: the signed form scanned to the contract record; a
  sample of 20 checked on 2026-12-15.
- Seed list: Mariam on Gmail; Khalid on an iPhone.

## Message
- Sender: Daleel Home Care, `renewals@daleelhome.example`; reply-to
  Mariam's WhatsApp number.
- Version, English: subject "Your Daleel AC contract ends on
  {{end_date}}"; preview "Renew in two taps and keep your price."; body
  with the contract summary (units, visits used), price AED {{price}}
  locked until {{lock_date}}, one button "Renew now"; footer offers an
  unsubscribe from offers only.
- Version, Arabic: subject "ينتهي عقد صيانة التكييف مع دليل في
  {{end_date}}" (Your Daleel AC maintenance contract ends on the date);
  preview "التجديد بنقرتين مع الاحتفاظ بالسعر." (Renew in two taps and keep
  your price); same body, right-to-left.
- Body: one call to action, the Renew now button, URL
  `https://daleelhome.example/renew`.
- UTM: source the email platform, medium `email`, campaign
  `dal_flow_renewal`, content `e1-cta`.
- Buttons: Renew now opens the renewal page; the WhatsApp reminder has a
  Call me button that creates a task for Mariam.
- Language and direction: English or Arabic by the saved language; Arabic
  is right-to-left; no variant by audience group.

## Build checks
- Tokens: tested with an empty value, falling back to "your contract".
- Dates: shown as `dd mmm yyyy`.
- Dark mode: both languages checked.
- Links: the renewal link opens the renewal page.
- Unsubscribe: one-click header on the offers stream; the renewal notice
  sits in the service stream.

## Send plan
- Schedule: a daily batch under 50 at 10:00, time zone Asia/Dubai; cap of
  one renewal message a week. Follow-ups: day 23 WhatsApp reminder as a
  utility message, day 7 final email, day 1 after expiry one call task.
- Release gate: threshold 50 contacts in a day; releaser Khalid (owner)
  for any larger batch; Mariam (dispatcher and customer service) reads
  the first 10 sends and every renewal above AED 3,000. The renewal flow
  runs inside Khalid's standing release, which ends 2027-06-17.
- Stop rules: any complaint, or a bounce above 2 per cent. If technician
  capacity passes 90 per cent in summer, offers pause but renewal
  notices continue; safe stop: log it and tell the performance lead.
- Holdout: Not applicable: only about 25 contracts a week.
- Hand-over: replies go to Mariam (dispatcher and customer service)
  inside 30 minutes in working hours; price disputes go to Khalid.

## Measurement
- Primary: renewal rate within 30 days of notice, split by channel
  touched; guardrail unsubscribe rate under 1 per cent; window 30 days;
  read date 2027-01-04 and monthly after; compared to the 31 per cent
  repeat-booking baseline for one-off customers; the report goes to
  `marketing-analyst`.
- Source field: source the email platform, campaign `dal_flow_renewal`.

## Open items
| Item | Owner | Due |
|---|---|---|
| Price lock date confirmed | Khalid (owner) | 2026-12-16 |
| Pre-send checklist attached | `crm-email-specialist` | 2026-12-16 |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `marketing-analyst` | Read the renewal rate | 2027-01-04 |
