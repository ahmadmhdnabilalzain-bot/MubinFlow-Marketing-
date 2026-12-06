# Lifecycle map (`lifecycle-map`)

- Client: Tharwa Advisory (fictional)
- Version: v1, 2026-12-14
- Author: `crm-email-specialist`
- Status: signed off
- Built from: `marketing-strategy` v2, `measurement-plan` v2,
  `access-checklist` v1; HubSpot export
- Sign-off: `performance-lead`, 2026-12-16
- Release: Hessa (managing partner), 2026-12-18, standing release T2 and T3

## Scope
- Business model: B2B services with a 30 to 60 day cycle to proposal;
  email supports Arjun's calls and does not replace them.
- Goal: from 8 to 25 qualified leads a month (a company with at least
  AED 3 million turnover that has booked a discovery call) at no more
  than AED 900 each. At 22 per cent of qualified leads becoming clients,
  25 a month yield about 5 clients; value is judged on contribution
  (measurement pack, unit economics file).
- Sendable list: 0 today. 1,900 contacts sit in HubSpot, never emailed,
  with no consent proof beyond the original enquiry (counted 2026-12-14).
  The re-permission flow below builds the sendable list.
- Today: five-page site, referrals bring most business, no email.

## Stages
| Stage | Entry | Exit | Size |
|---|---|---|---|
| Subscriber | consented sign-up | form or reply | 0 |
| Lead | enquiry or download | meeting booked, or 90 days | 1,900 |
| Marketing-qualified | fit B+, engagement 2+ | booked, or 60 days | 0 |
| Discovery held | call took place | proposal sent | 0 |
| Proposal | proposal sent | won or lost | 0 |
| Customer | engagement signed | engagement ends | 0 |
| Renewal | 60 days before end | renewed or ended | 0 |
- Owner: Arjun owns stages from Discovery held onwards; the specialist
  owns the stages before it. Counts are as of 2026-12-14.

## Flows
| Flow | Trigger | Steps | Goal |
|---|---|---|---|
| T1 Re-permission | list upload | 2 emails, 7 days | one click to stay |
| T2 Lead response | form or WhatsApp enquiry | reply, alert | call in 5 min |
| T3 Calendar nurture | calendar download | 5 emails, 21 days | meeting booked |
| T4 Proposal follow-up | proposal sent | person-led, 1 summary | decision |
| T5 Onboarding | engagement signed | 4 emails, 30 days | first filing |
| T6 Renewal | 60 days before end | 3 emails and a call | renewal |
- Suppression and priority: T2 over T3 over T1; referral-source leads go
  to Hessa and receive no nurture; clients leave T1 and T3.
- Release gate: every send to more than 300 contacts is released by
  Hessa after a content accuracy read, whatever the flow.
- Standing release: T2 and T3 for enquiries and downloads, hours 08:00
  to 18:00 Gulf time, cap 2 emails a week, stop rule one complaint, owner
  Hessa, ends 2027-03-18.
- Back-fill: the 1,900 enter T1 only, in batches of 400 a week.

## Timing and frequency
- Delays: T1 day 0 and day 7; T3 instant, day 2, day 5, day 9, day 14,
  day 21 (the last is the invitation to talk); T6 at 60, 30 and 7 days
  before end, then a call at 30 days.
- Send hours: email 08:00 to 18:00 Gulf time, Monday to Friday.
- Frequency cap: 2 emails a week per contact; clients 1 a month.
- Calendar: tax deadlines set the hooks and every dated rule item carries
  its date; Ramadan is forecast about 8 Feb 2027 (an estimate): shorten
  copy and send mornings.

## Segments
- Company size band by turnover (under AED 3 million, 3 to 20, over 20):
  decides fit points; refresh monthly; minimum 100.
- Role (owner, finance manager, other): decides the content branch;
  refresh on change.
- Stage of company (new set-up or established): decides T3 content.
- Language (English, Arabic): decides the version; owners who prefer
  Arabic get the Arabic template.
- No segmentation on inferred sensitive data.

## Lead scoring
- Fit (total 20): turnover at least AED 3 million 10; UAE-registered
  company 2; role owner, CFO or finance manager 4; target sector 4.
  Grades: A 17 to 20, B 11 to 16, C below 11.
- Engagement: calendar download 5; pricing page visit 10; two page
  visits in 7 days 5; email click 3; reply 20; meeting booked 40. Decay:
  25 per cent lost after 30 days of silence. Bands: 1 under 15, 2 15 to
  39, 3 40 or more.
- Thresholds and routing: A3, A2 and B3 go to Arjun within 5 minutes;
  A1 and B2 go to T3; C in any band is nurture with no call. Owner: Arjun.
- First-touch rule: 5 minutes in working hours for high intent, 30
  minutes for others; outside hours an automatic reply names the next
  contact time.
- Review: 2027-03-15 against the 22 wins on file; weights are a starting
  guess until then.

## Channels and consent
- Email: opt-in by form with wording v1 and, for the 1,900, a recorded
  one-click re-permission; sender `hessa@tharwaadvisory.example`; one-click
  unsubscribe on every send.
- WhatsApp: booking reminders only, opt-in at the booking form; Arjun
  takes every reply.
- SMS: not used.

## Data and tracking
- Fields: consent per channel, first-touch source and campaign, fit
  score, engagement score, stage, lost reason, turnover band.
- Lead source and UTM: source the platform name (`linkedin`, `google`,
  `klaviyo`), medium `email` or `paid-social`, campaign per the naming
  pattern, for example `thw_uae_lgn_li_vat-filing_202701`.
- Events: calendar download, pricing view, booking confirmed, proposal
  sent, from HubSpot and the site.
- Ad feedback: the booked discovery call goes to the ad platforms as the
  qualified-lead event, owned by `ppc-specialist`, with consent for
  advertising use confirmed first.

## Open items
| Item | Owner | Due |
|---|---|---|
| Tax content goes stale: dated items, monthly check | Hessa | monthly |
| Referral leads route to Hessa, no email nurture | Arjun | 2026-12-21 |
| Count clickers of the 1,900 | `crm-email-specialist` | 2027-01-15 |
| Weights review on won and lost data | `crm-email-specialist` | 2027-03-15 |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `copywriter` | Write T1 and T3 with dated rule items | 2026-12-23 |
| `graphic-designer` | Design the email shell and calendar page | 2026-12-23 |
| `marketing-analyst` | Wire events and the booked-call event | 2026-12-21 |
