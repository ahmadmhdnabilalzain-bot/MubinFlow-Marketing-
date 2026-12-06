# 90-day roadmap (`roadmap-90d`)

- Client: Daleel Home Care (fictional)
- Version: v1, 2027-03-01
- Author: `marketing-strategist`
- Status: signed off
- Built from: `marketing-strategy` v1, `measurement-plan` v2
- Sign-off: `account-manager`, 2027-03-03

Seasonal and capacity-limited. Follows the
[template](../templates/roadmap-90d.md). Economics follow the
[measurement](../../measurement/SKILL.md) pack (unit economics file).

## Quarter
- Start Monday 2027-03-15, after Eid al-Fitr; end 2027-06-12. Media AED
  18,000 a month. Goal: 380 to 600 booked jobs a month by the end of
  summer at no more than AED 45 per booked job; 120 new annual contracts
  in the year.
- Binding limit first: capacity. 60 technicians at about 10 jobs each a
  month is about 600 jobs, the goal itself, so there is no headroom and
  the plan must throttle. Cost comes second: 600 jobs on AED 18,000 is
  AED 30 per job, under the AED 45 ceiling. Confirm jobs per technician
  with Khalid in week 1 [assumed].
- Economics: 46% of leads become booked jobs, so AED 45 per booked job is
  AED 20.70 per lead and 600 jobs need about 1,300 leads a month.
  Twelve-month contribution per first-time customer is 290 x 1.31 x 42%
  = AED 159.6, so the ceiling is 28% of it. An annual contract is 1,450 x
  55% = AED 797.50 a year, using margin as contribution [assumption: no
  per-job variable cost is given], about five times that, which is why
  phase 2 sells contracts.
- Three outcomes:
  1. 100 percent of calls and forms tracked end to end by 2027-03-26.
  2. At least 470 booked jobs a month by 2027-06-12.
  3. 40 new annual contracts sold by 2027-06-12.

## Phase 1: foundations
- Days 1 to 30 (2027-03-15 to 2027-04-13). Outcome: calls and bookings
  tracked, account rebuilt, reply rule in use. Exit gate: call tracking
  verified, negatives live, reply rule in use.

| Id | State that is true | Owner | Date | Depends | Test of done |
| --- | --- | --- | --- | --- | --- |
|M1|Call tracking on|`marketing-analyst`|2027-03-22|none|5 test calls seen|
|M2|Ads rebuilt by city|`ppc-specialist`|2027-03-26|M1|no excluded spend|
|M3|Reply rule in use|Mariam, dispatcher|2027-03-29|none|mystery call passes|
|M4|Capacity table, throttle|`marketing-strategist`|2027-04-05|M1|Khalid agrees|
|M5|Profiles updated|`social-media-manager`|2027-04-09|none|25 new reviews|
|M6|Contract priced|`marketing-strategist`|2027-04-13|M4| Khalid, owner, signs |

## Phase 2: launch
- Days 31 to 60 (2027-04-14 to 2027-05-13). Outcome: search live and
  contract offer sent. Entry gate: phase 1 exit gate passed. Exit gate: 30
  or more booked jobs a week from search, cost per booked job under AED
  45.

| Id | State that is true | Owner | Date | Depends | Test of done |
| --- | --- | --- | --- | --- | --- |
|M7|Search live|`ppc-specialist`|2027-04-14|M2|AED 11,000 a month|
|M8|Contract offer sent|`crm-email-specialist`|2027-04-21|M6|consent confirmed|
|M9|Arabic, Urdu, Hindi pages|`web-developer`|2027-04-28|M7|pages live|
|M10|Day-45 review held|`account-manager`|2027-04-28|M7|decisions logged|
|M11|Remarketing, Maps ads|`ppc-specialist`|2027-05-05|M7|spend within plan|

- First tests table:

| Test | Hypothesis | Metric | Sample | Stop date |
| --- | --- | --- | --- | --- |
|A, short form|Short form wins|jobs per click|600 clicks|2027-05-05|
|B, emergency copy|60-minute copy wins|jobs per click|400 clicks|2027-05-13|

  Test A: a form of name, area and phone beats the long quote form.
  Test B: copy saying "technician in 60 minutes" beats standard copy.
  Both are directional: the samples are too small to detect small lifts
  (measurement pack, test statistics file). Test B runs only if dispatch
  meets 60 minutes in tracked data.

## Phase 3: optimise
- Days 61 to 90 (2027-05-14 to 2027-06-12). Outcome: budget moved to the
  best service and city; summer plan agreed. Scale rule: raise a campaign
  20% a week while cost per booked job stays under AED 45 with at least 30
  conversions. Stop rule: if weekly capacity is over 90% booked, the
  Performance Lead orders a throttle and the PPC specialist, who owns the
  live channel, pauses the lowest-value campaigns first and logs it (safe
  stop).

| Id | State that is true | Owner | Date | Depends | Test of done |
| --- | --- | --- | --- | --- | --- |
|M12|Budget moved|`performance-lead`|2027-05-21|M10|report shows move|
|M13|Throttle rule tested|`ppc-specialist`|2027-05-28|M4|pause logged|
|M14|Renewal message|`crm-email-specialist`|2027-06-04|M8|message sent|
|M15|Day-90 review, summer plan|`account-manager`|2027-06-10|M12|plan agreed|

## Calendar overlay
- Islamic dates are the uae-market pack's estimates (moving calendar
  file): Eid al-Fitr Tuesday 2027-03-09 or Wednesday 2027-03-10, before
  the start; Eid al-Adha from Sunday 2027-05-16 or Monday 2027-05-17, with
  a likely holiday block Saturday 2027-05-15 to Tuesday 2027-05-18, so no
  launches that week. Air-conditioning demand rises from April; capacity
  peaks June to August. Approval lead time for ads: none, no regulated
  claims.

## Critical path
- M1 to M2 to M7 to M10 to M12 to M15. If M1 slips a day, every later
  milestone slips a day; M4 is off the path but gates the throttle (M13).

## Review rhythm
- Weekly Monday check; fortnightly client update with Khalid; day-45
  review Wednesday 2027-04-28; day-90 review Thursday 2027-06-10 (day
  88, as Friday is a short working day). Each review decides to keep,
  change or stop each campaign on cost per booked job and capacity.

## Open items
| Item | Owner | Due |
| --- | --- | --- |
| Capacity table and throttle rule | Khalid, owner | 2027-04-05 |
| Weekly jobs export from the spreadsheet | Mariam, dispatcher | 2027-03-22 |
| Dispatcher process before ad growth | Mariam, dispatcher | 2027-03-29 |
| Al Ain reviews slow: ask after each job | Mariam, dispatcher | 2027-06-12 |
| Demand above capacity: throttle | `performance-lead` | 2027-05-28 |
| Not done this quarter: new areas, video | `account-manager` | 2027-06-12 |

## Hand-off
| To | What they do next | By |
| --- | --- | --- |
| `project-manager` | Build `project-plan` from M1 to M15 | 2027-03-05 |
| `account-manager` | Run the day-45 and day-90 reviews | 2027-04-28 |
