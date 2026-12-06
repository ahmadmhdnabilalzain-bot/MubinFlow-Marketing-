# Email or WhatsApp campaign build sheet (`email-campaign`)

- Client: Daleel Home Care (fictional)
- Version: v1, 2026-12-15
- Author: `crm-email-specialist`
- Status: signed off
- Built from: `marketing-strategy` v2, `copy-deliverable` v2,
  `design-deliverable` v1, `measurement-plan` v2
- Sign-off: `performance-lead`, 2026-12-16
- Release: Khalid (owner), 2026-12-17, standing release renewal flow

## Campaign
- Campaign D-12, annual maintenance contract renewal notice at 30 days,
  by email with a WhatsApp reminder; an automated flow step with one
  sheet per message.
- Send: 10:00 Gulf time on weekdays, from 2026-12-17.
- Objective: renew 60 per cent of expiring contracts (AED 1,450 average a
  year). Contracts earn 55 per cent gross margin against 42 per cent on
  one-off jobs, so a renewal outweighs a discount-led job.

## Inputs
- `marketing-strategy` v2; `copy-deliverable` v2 in English and Arabic;
  `design-deliverable` v1 (email shell); `measurement-plan` v2 with the
  renewal event. Missing: none at this version.

## Audience
- Segment: contract customers with an end date 30 days away; about 25 a
  week.
- Exclusions: cancelled, in dispute, job open in the last 7 days, no
  consent for email or WhatsApp (about 3 a week); phone-only contacts go
  to Mariam's call list.
- Consent: service contract form with a tick for renewal reminders as a
  service message and a separate tick for offers; reminders use the first.
- Seed list: Mariam and Khalid, on Gmail and an iPhone.

## Message
- Sender Daleel Home Care, reply to Mariam's WhatsApp number.
- English subject: "Your Daleel AC contract ends on {{end_date}}";
  preview: "Renew in two taps and keep your price." Body: contract summary
  (units, visits used), price AED {{price}} locked until {{lock_date}},
  one button "Renew now". Footer: unsubscribe from offers only.
- Arabic subject: "ينتهي عقد صيانة التكييف مع دليل في {{end_date}}"
  (Your Daleel AC maintenance contract ends on the date.) Preview:
  "جددي أو جدد بنقرتين واحتفظ بسعرك." (Renew in two taps and keep your
  price.) Document direction right-to-left.
- UTM per the measurement pack: source the email platform, medium
  `email`, campaign `dal_flow_renewal`, content `e1-cta`.
- Language and direction: English or Arabic by the saved language.

## Build checks
- Tokens tested with an empty value (falls back to "your contract");
  dates as `dd mmm yyyy`; both languages in dark mode; the link opens the
  renewal page; one-click unsubscribe header on the offers stream; the
  renewal notice sits in the service stream.

## Send plan
- Schedule: a daily batch under 50 at 10:00, time zone Asia/Dubai; cap
  of one renewal message a week. Follow-ups: day 23 WhatsApp reminder as
  a utility message, day 7 final email, day 1 after expiry one call task.
- Release gate: no gate by size under 50 a day; Mariam reads the first 10
  sends and every renewal above AED 3,000. The renewal flow runs inside
  Khalid's standing release, which ends 2027-06-17.
- Stop rules: any complaint or a bounce above 2 per cent. Capacity rule:
  if technician capacity passes 90 per cent in summer, pause offers but
  keep renewal notices; safe stop: log it and tell the performance lead.
- Holdout: Not applicable: only about 25 contracts a week.

## Measurement
- Primary: renewal rate within 30 days of notice, split by channel
  touched; guardrail unsubscribe rate. Window 30 days; read monthly on
  the first working day; compare to the 31 per cent repeat-booking
  baseline for one-off customers.
- Report goes to `marketing-analyst`.

## Open items
| Item | Owner | Due |
|---|---|---|
| Price lock date confirmed | Khalid | 2026-12-16 |
| Pre-send checklist attached | `crm-email-specialist` | 2026-12-16 |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `marketing-analyst` | Read renewal rate monthly | 2027-01-04 |
