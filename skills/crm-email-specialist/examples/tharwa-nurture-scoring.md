# Lifecycle map (`lifecycle-map`)

- Client: Tharwa Advisory (fictional)
- Version: v1, 2026-12-14
- Author: `crm-email-specialist`
- Status: signed off
- Built from: `marketing-strategy` v2, `measurement-plan` v2,
  `access-checklist` v1
- Sign-off: `performance-lead`, 2026-12-16
- Release: Hessa (managing partner), 2026-12-18, level 1, standing
  release Tharwa nurture T2 and T3

## Scope
- Business model: B2B
- Goal: 25 qualified leads a month, a qualified lead being a company
  with at least AED 3 million turnover that has booked a discovery call,
  at no more than AED 900 each; from 8 a month today.
- Funnel: 22 per cent of qualified leads become clients, so 25 a month
  yield about 5 clients a month; client value is judged on contribution
  (measurement pack, unit economics file).
- Sendable list: 0 contacts today (consent on record, not suppressed);
  counted 2026-12-14. 1,900 contacts sit in HubSpot, never emailed, with
  no consent proof beyond the original enquiry; T1 builds the list.
- Today: five-page site, referrals bring most business and there is no
  email. The sales cycle is 30 to 60 days to proposal, so email supports
  Arjun's calls and does not replace them: the B2B model fits.

## Stages
| Stage | Entry | Exit | Owner | Size |
|---|---|---|---|---|
| Subscriber | consented form | reply | `crm-email-specialist` | 0 |
| Lead | enquiry, download | booked, 90 d | `crm-email-specialist` | 1,900 |
| Qualified | fit B+, band 2+ | booked, 60 d | `crm-email-specialist` | 0 |
| Discovery held | call took place | proposal | Arjun (business dev) | 0 |
| Proposal | proposal sent | won, lost | Arjun (business dev) | 0 |
| Customer | engagement signed | ends | Hessa (managing partner) | 0 |
| Renewal | 60 days before end | renewed, ended | Arjun (business dev) | 0 |
- Counted: 2026-12-14. Qualified means marketing-qualified: fit grade B
  or better and engagement band 2 or more.

## Flows
| Flow | Trigger | Steps | Goal |
|---|---|---|---|
| T1 Re-permission | list upload | 2 emails, 7 days | one click to stay |
| T2 Lead response | enquiry form or WhatsApp | reply, alert | call in 5 min |
| T3 Calendar nurture | calendar download | 5 emails, 21 days | meeting booked |
| T4 Proposal follow-up | proposal sent | 1 summary, calls | decision |
| T5 Onboarding | engagement signed | 4 emails, 30 days | first filing |
| T6 Renewal | 60 days before end | 3 emails, a call | renewal |
- Suppression and priority: T2 over T3 over T1; referral-source leads go
  to Hessa and receive no nurture; clients leave T1 and T3.
- Release gate: threshold 300 contacts for any send; releaser Hessa
  (managing partner); review is a content accuracy read of every dated
  rule item.
- Standing release: name Tharwa nurture T2 and T3; audience enquiries and
  downloads with consent; trigger a form post or a download; hours 08:00
  to 18:00 Gulf time; frequency cap 2 emails a week; stop rule one
  complaint; owner Hessa (managing partner); end date 2027-03-18.
- Back-fill: the 1,900 enter T1 only, in batches of 400 a week.

## Timing and frequency
- Delays, T1: day 0 and day 7.
- Delays, T2: instant reply, owner alert within 1 minute, call within 5.
- Delays, T3: instant, day 2, day 5, day 9, day 14, day 21 (the last is
  the invitation to talk).
- Delays, T4: summary email the same day, calls on day 3 and day 10.
- Delays, T5: day 0, day 3, day 10, day 30.
- Delays, T6: 60, 30 and 7 days before end, with a call at 30 days.
- Send hours: email 08:00 to 18:00 Gulf time, Monday to Friday.
- Frequency cap: 2 emails a week per contact; clients 1 a month.
- Calendar: tax deadlines set the hooks and every dated rule item carries
  its date, checked monthly by Hessa; Ramadan is forecast about 8 Feb
  2027 (an estimate): shorten copy and send mornings.

## Segments
- Company size band by turnover (under AED 3 million, 3 to 20, over 20);
  decides fit points; refresh monthly; minimum 100 contacts for a test.
- Role (owner, finance manager, other); decides the content branch;
  refresh on change; minimum 100.
- Stage of company (new set-up or established); decides T3 content;
  refresh monthly; minimum 100.
- Language (English, Arabic); decides the template version; refresh on
  change; minimum 100.
- Sensitive data: no segment uses sensitive attributes inferred from a
  name, a sector or a filing.

## Lead scoring
- Fit: turnover at least AED 3 million 10; UAE-registered company 2; role
  owner, CFO or finance manager 4; target sector 4; total 20.
- Fit grades: A 17 to 20, B 11 to 16, C below 11.
- Engagement: calendar download 5; pricing page visit 10; two page
  visits in 7 days 5; email click 3; reply 20; meeting booked 40; decay
  of 25 per cent after 30 days of silence.
- Engagement bands: 1 under 15, 2 15 to 39, 3 40 or more.
- Thresholds and routing: A3, A2 and B3 go to Arjun within 5 minutes; A1
  and B2 go to T3; C in any band is nurture with no call. Owner: Arjun
  (business development).
- First-touch rule: 5 minutes for high intent and 30 minutes for others,
  in working hours; outside hours an automatic reply names the next
  contact time.
- Review: 2027-03-15 against the 22 wins on file; weights are a starting
  guess until then.

## Channels and consent
- Email: opt-in by form with wording v1, and for the 1,900 a recorded
  one-click re-permission; record in HubSpot; sender
  `hessa@tharwaadvisory.example`; hours 08:00 to 18:00; cap 2 a week;
  replies go to Arjun (business development).
- WhatsApp: booking reminders only; opt-in at the booking form, wording
  v1; record in HubSpot; sender the Tharwa business number; hours 09:00
  to 18:00; cap 1 reminder per booking; every reply goes to Arjun
  (business development).
- SMS: Not applicable: Tharwa does not use SMS.

## Data and tracking
- Fields: consent per channel, first-touch source and campaign, fit
  score, engagement score, stage, lost reason, turnover band.
- Lead source and UTM: source the platform name (`linkedin`, `google`,
  `klaviyo`), medium `email` or `paid-social`, campaign per the naming
  pattern, for example `thw_uae_lgn_li_vat-filing_202701`.
- Events: calendar download (site), pricing view (site), booking
  confirmed (HubSpot), proposal sent (HubSpot).
- Ad feedback: the booked discovery call goes to the ad platforms as the
  qualified-lead event, owned by `ppc-specialist`, once consent for
  advertising use is confirmed.

## Open items
| Item | Owner | Due |
|---|---|---|
| Referral leads go to Hessa, no nurture | Arjun (business dev) | 2026-12-21 |
| Count clickers of the 1,900 | `crm-email-specialist` | 2027-01-15 |
| Weights review on won and lost data | `crm-email-specialist` | 2027-03-15 |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `copywriter` | Write T1 and T3 with dated rule items | 2026-12-23 |
| `graphic-designer` | Design the email shell and calendar page | 2026-12-23 |
| `marketing-analyst` | Wire events and the booked-call event | 2026-12-21 |
