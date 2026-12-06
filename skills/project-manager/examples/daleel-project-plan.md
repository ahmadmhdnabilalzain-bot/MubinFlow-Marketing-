# Project plan (`project-plan`)

- Client: Daleel Home Care (fictional)
- Version: v1.0, 2027-01-08
- Author: `project-manager`
- Status: signed off
- Built from: `roadmap-90d` v1, `marketing-strategy` v1,
  `client-brief` v1, `onboarding-pack` v1, `resource-confirmation` v1
- Sign-off: `operations-manager`, 2027-01-08, on condition that agent
  availability is confirmed by Monday 11 January (confirmed 09:40)

Phase 1 of the 90-day plan, 11 January to 12 February 2027. Phases 2
and 3 are summarised under Deliverables. File name:
`daleel-project-plan-q1-v1.0-2027-01-08`.

## Objective and commitments

- Objective: from 380 to 600 booked jobs a month by the end of the
  summer peak at no more than AED 45 per booked job; 120 new annual
  contracts in the year.
- Fixed dates: none from the client in phase 1. Demand for
  air-conditioning work rises from April, so call tracking and the
  campaign rebuild must be live and measured before March.
- Commitment: campaign live by Monday 15 February (given by the
  Account Manager at kickoff). Weekly report each Monday.
- Budget: AED 18,000 a month in media; no change in phase 1.

## Deliverables

- D1 Tracking: call and form conversions counted (`measurement-plan`).
- D2 Paid search rebuilt: services and cities split, negative
  keywords, Arabic, English and Urdu ad sets (`budget-allocation`,
  `paid-media-plan`, `campaign-build`).
- D3 Quote form cut to five fields, tracked (`landing-page-spec`,
  `landing-page-build`, `qa-report`).
- D4 Annual-contract email to past customers (`lifecycle-map`,
  `email-campaign`); build starts after go-live.
- Phase 2 (16 Feb to 12 Mar): optimisation window, Al Ain review
  drive, content for Ramadan evenings. Phase 3 (15 Mar to 9 Apr):
  summer-capacity throttle and annual-contract push. Both are
  scheduled after phase 1 closes.

## Task schedule

Working days, Monday to Friday. Owners: am Account Manager; ana
Marketing Analyst; ppc PPC Specialist; pl Performance Lead; md
Managing Director; cd Creative Director; cop Copywriter; cro CRO
Specialist; wd Web Developer; crm Email Specialist; cli the client
(Khalid, Mariam); ext ad platform. The budget allocation comes first;
the paid media plan is built inside it.

| ID | Task | Owner | Days | Start | End | After |
|----|------|-------|------|-------|-----|-------|
| T01 | Kickoff and input list | am | 1 | 11 Jan | 11 Jan |  |
| T02 | Client access and numbers | cli | 3 | 11 Jan | 13 Jan |  |
| T03 | measurement-plan | ana | 3 | 12 Jan | 14 Jan | T01 |
| T04 | Sign-off measurement plan | am | 1 | 15 Jan | 15 Jan | T03 |
| T05 | Call and form tracking build | ana | 3 | 18 Jan | 20 Jan | T04,T02 |
| T06 | Call tracking test | ana | 1 | 21 Jan | 21 Jan | T05 |
| T07 | paid-media-plan | ppc | 3 | 19 Jan | 21 Jan | T09 |
| T08 | budget-allocation | pl | 2 | 14 Jan | 15 Jan | T01,T02 |
| T09 | MD sign-off budget | md | 1 | 18 Jan | 18 Jan | T08 |
| T10 | creative-brief | cd | 1 | 22 Jan | 22 Jan | T07 |
| T11 | Ad copy AR, EN, UR | cop | 4 | 25 Jan | 28 Jan | T10,T15 |
| T12 | Copy sign-off | cd | 1 | 29 Jan | 29 Jan | T11 |
| T13 | Client approval of ads | cli | 4 | 1 Feb | 4 Feb | T12 |
| T14 | landing-page-spec | cro | 3 | 14 Jan | 18 Jan | T01,T02 |
| T15 | Form and page microcopy | cop | 2 | 19 Jan | 20 Jan | T14 |
| T16 | landing-page-build | wd | 5 | 21 Jan | 27 Jan | T14,T15 |
| T17 | qa-report | wd | 2 | 28 Jan | 29 Jan | T16 |
| T18 | Form tracking test | ana | 1 | 1 Feb | 1 Feb | T17,T05 |
| T19 | Client approval of page | cli | 4 | 1 Feb | 4 Feb | T17 |
| T20 | campaign-build | ppc | 3 | 1 Feb | 3 Feb | T09,T12 |
| T21 | Platform ad review | ext | 1 | 4 Feb | 4 Feb | T20 |
| T22 | Go or no-go | am | 1 | 5 Feb | 5 Feb | T21,T18,T19,T13,T06 |
| T24 | lifecycle-map | crm | 3 | 22 Jan | 26 Jan | T07 |
| T25 | email-campaign build | crm | 5 | 8 Feb | 12 Feb | T24,T22 |

- Client tasks T13 and T19 are planned at 4 days, not the usual 3,
  because they fall in the week before the estimated start of Ramadan
  [judgment].
- T11 waits for T15 because one Copywriter owns both; with the
  dates above there is no overlap.

## Critical path and buffers

- Two chains have no slack, both ending in T22 on 5 February:
  T02 -> T08 -> T09 -> T07 -> T10 -> T11 -> T12 -> T20 -> T21 and
  T02 -> T14 -> T15 -> T16 -> T17 -> T19 (20 working days).
- Near-critical (3 days slack): T18 and T06.
- Project buffer: 5 working days (25 per cent, first work with this
  client), 8 to 12 February. Committed date Monday 15 February.
- Forecast: go-live Monday 8 February. Gap to commitment: 5 days of
  buffer. 85th percentile forecast: 12 February.
- Calendar buffer: 2 working days before Eid al-Fitr are held from
  phase 2; none needed in phase 1.

## Calendar

- Weekend: Saturday and Sunday for the agency; Daleel's dispatcher
  works the weekend, but approvals come from Khalid on weekdays
  (confirmed at kickoff).
- Estimates, from [the UAE market pack](../../uae-market/SKILL.md)
  (`calendar-moving.md`): Ramadan begins about Mon 8 Feb 2027;
  Eid al-Fitr Tue 9 or Wed 10 Mar 2027, by month length. They are
  estimates until announced; the plan holds Tue 9 to Fri 12 March as
  non-working. Private-sector hours fall by two hours a day in
  Ramadan [S1], so phase 2 durations are counted in hours.
- Go-live on 8 February falls on the estimated first day of Ramadan:
  paid pacing shifts toward evening bookings; Mariam covers the
  dispatcher hours.

## Responsibility matrix

R/A per deliverable: D1 R ana, A am; D2 R ppc, A pl (budget: md);
D3 R wd with cro, A operations-manager (qa-report) and am; D4 R crm,
A pl. Project Manager R for this plan and the report; C on all.

## Capacity

- Copywriter: week of 18 January 8 of 20 production hours (40 per
  cent); week of 25 January 16 of 20 (80 per cent).
- Creative Director: T10 and T12, 4 hours of 22 (18 per cent).
- Web Developer: T16 and T17, 7 days at 6 hours = 42 hours over two
  weeks (55 per cent). No agent above 80 per cent.

## Cadence and escalation

Daily check 09:00; Monday planning; report by 12:00 Monday; digest
09:30; limit of 3 items in progress per agent and 5 in review per
signer. Requests arrive as `work-request` or `change-order` through
the Account Manager. Ladder as in
[monitor and unblock](../playbooks/monitor-and-unblock.md).

## Open items

| Item | Owner | Due |
|------|-------|-----|
| client input T02: access, number, prices | `account-manager` | 13 Jan |
| client input T13, T19: answers in 4 days | `account-manager` | 4 Feb |
| risk R1 ad account access late (6) | `account-manager` | 14 Jan |
| risk R2 Urdu reviewer away (4) | `creative-director` | 20 Jan |
| risk R3 booking widget limits form (6) | `web-developer` | 14 Jan |
| risk R4 Ramadan hours slow answers (6) | `account-manager` | 5 Feb |
| risk R5 dispatcher cannot absorb leads (6) | `account-manager` | 5 Feb |

Risk scores are probability x impact. Triggers: R1 T02 not done on 14
January; R3 one-day spike on 14 January; R5 caps set from Mariam's
daily capacity. T02 stop rule: 5 working days late moves T05 and T07.

## Hand-off

| To | What they do next | By |
|----|-------------------|----|
| `operations-manager` | Confirm agent availability | 11 Jan |
| `account-manager` | Chase T02 inputs; present the commitment date | 11 Jan |
| every agent | Confirm briefed tasks and due dates | 12 Jan |
