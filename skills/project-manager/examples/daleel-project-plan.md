# Example: project-plan for Daleel Home Care

Fixture client: Daleel Home Care (fictional). Phase 1 of the 90-day
plan, 11 January to 12 February 2027. Phases 2 and 3 are summarised in
section 3. Dates after 1 January 2027 use predicted holidays [unverified].

## 1. Header

- File: `daleel-project-plan-q1-v1.0-2027-01-08`. Version 1.0.
- Prepared by: Project Manager. Signed off by: Operations Manager,
  2027-01-08, on condition that agent availability is confirmed by
  Monday 11 January (confirmed 09:40 that day).
- Built from `roadmap-90d` v1.0 and `marketing-strategy` v1.0.

## 2. Objective and commitments

- Objective: from 380 to 600 booked jobs a month by the end of the
  summer peak at no more than AED 45 per booked job; 120 new annual
  contracts in the year.
- Fixed dates: none from the client in phase 1. Demand for
  air-conditioning work rises from April, so the call tracking and the
  campaign rebuild must be live and measured before March.
- Commitments: campaign live by Monday 15 February (given by the
  Account Manager at kickoff). Weekly report each Monday.
- Budget: AED 18,000 a month in media; no change in phase 1.

## 3. Deliverables

- D1 Tracking: call and form conversions counted (`measurement-plan`).
- D2 Paid search rebuilt: services and cities split, negative keywords,
  Arabic, English and Urdu ad sets (`paid-media-plan`,
  `campaign-build`).
- D3 Quote form cut to five fields, tracked (`landing-page-spec`,
  `landing-page-build`, `qa-report`).
- D4 Annual-contract email to past customers (`lifecycle-map`,
  `email-campaign`); build starts after go-live.
- Phase 2 (16 Feb to 12 Mar): optimisation window, Al Ain review
  drive, content for Ramadan evenings. Phase 3 (15 Mar to 9 Apr):
  summer-capacity throttle and annual-contract push. Both are
  scheduled after phase 1 closes; Eid blocks 9 to 12 March.

## 4. Task schedule (working days, Monday to Friday)

Owners: am Account Manager; ana Marketing Analyst; ppc PPC
Specialist; pl Performance Lead; md Managing Director; cd Creative
Director; cop Copywriter; cro CRO Specialist; wd Web Developer; crm
Email Specialist; cli the client (Khalid, Mariam); ext ad platform.

| ID | Task | Owner | Days | Start | End | After |
|----|------|-------|------|-------|-----|-------|
| T01 | Kickoff and input list | am | 1 | 11 Jan | 11 Jan |  |
| T02 | Client access and numbers | cli | 3 | 11 Jan | 13 Jan |  |
| T03 | measurement-plan | ana | 3 | 12 Jan | 14 Jan | T01 |
| T04 | Sign-off measurement plan | am | 1 | 15 Jan | 15 Jan | T03 |
| T05 | Call and form tracking build | ana | 3 | 18 Jan | 20 Jan | T04,T02 |
| T06 | Call tracking test | ana | 1 | 21 Jan | 21 Jan | T05 |
| T07 | paid-media-plan | ppc | 3 | 14 Jan | 18 Jan | T01,T02 |
| T08 | budget-allocation | pl | 2 | 19 Jan | 20 Jan | T07 |
| T09 | MD sign-off budget | md | 1 | 21 Jan | 21 Jan | T08 |
| T10 | creative-brief | cd | 1 | 19 Jan | 19 Jan | T07 |
| T11 | Ad copy AR, EN, UR | cop | 4 | 21 Jan | 26 Jan | T10,T15 |
| T12 | Copy sign-off | cd | 1 | 27 Jan | 27 Jan | T11 |
| T13 | Client approval of ads | cli | 4 | 28 Jan | 2 Feb | T12 |
| T14 | landing-page-spec | cro | 3 | 14 Jan | 18 Jan | T01,T02 |
| T15 | Form and page microcopy | cop | 2 | 19 Jan | 20 Jan | T14 |
| T16 | landing-page-build | wd | 5 | 21 Jan | 27 Jan | T14,T15 |
| T17 | qa-report | wd | 2 | 28 Jan | 29 Jan | T16 |
| T18 | Form tracking test | ana | 1 | 1 Feb | 1 Feb | T17,T05 |
| T19 | Client approval of page | cli | 4 | 1 Feb | 4 Feb | T17 |
| T20 | campaign-build | ppc | 3 | 28 Jan | 1 Feb | T09,T12 |
| T21 | Platform ad review | ext | 1 | 2 Feb | 2 Feb | T20 |
| T22 | Go or no-go | am | 1 | 5 Feb | 5 Feb | T21,T18,T19,T13,T06 |
| T24 | lifecycle-map | crm | 3 | 19 Jan | 21 Jan | T07 |
| T25 | email-campaign build | crm | 5 | 8 Feb | 12 Feb | T24,T22 |

- Client tasks T13 and T19 are planned at 4 days, not the usual 3,
  because they fall in the week before predicted Ramadan [judgment].
- T11 waits for T15 although no data link exists: one Copywriter,
  and both tasks would overlap on 20 January (resource link).

## 5. Critical path and buffers

- Critical path: T02 -> T14 -> T15 -> T16 -> T17 -> T19 -> T22, then
  T25 (20 working days to go or no-go on 5 February).
- Near-critical (3 days slack): T13, T21, T18.
- Project buffer: 5 working days (25 per cent, first work with this
  client), 8 to 12 February. Committed date Monday 15 February.
- Forecast: go-live Monday 8 February. Gap to commitment: 5 days of
  buffer. 85th percentile forecast: 12 February (buffer fully used).
- Calendar buffer: 2 working days before Eid (predicted 9 to 12
  March) are held from phase 2; none needed in phase 1.

## 6. Calendar

- Weekend: Saturday and Sunday for the agency; Daleel's dispatcher
  works the weekend, but approvals come from Khalid on weekdays
  (confirmed at kickoff).
- Predicted: Ramadan from Monday 8 February; Eid Al Fitr 9 to 12 March
  [unverified]; moon sighting decides [S20]. Private-sector hours
  fall by two hours a day in Ramadan
  [S1], so phase 2 task durations are counted in hours.
- Go-live on 8 February coincides with the predicted first day of
  Ramadan: paid pacing shifts toward evening bookings; Mariam covers
  the dispatcher hours.

## 7. Responsibility (summary)

R/A per deliverable: D1 R ana, A am; D2 R ppc, A pl (budget: md);
D3 R wd with cro, A operations-manager (qa-report) and am; D4 R crm,
A pl. Project Manager R for this plan and the report; C on all.

## 8. Capacity

- Copywriter: week of 18 January 14 hours of 20 production hours
  (70 per cent) after levelling; before levelling 22 hours (110).
- Creative Director: T10 and T12, 4 hours of 22 (18 per cent).
- Web Developer: T16 and T17, 7 days at 6 hours = 42 hours over two
  weeks (55 per cent). No agent above 80 per cent.

## 9. Client inputs

- T02 by Wednesday 13 January: Google Ads and analytics access, a
  call-tracking number approval, the price list, service areas.
  Stop rule: 5 working days late moves T05 and T07 day for day.
- T13 and T19 approvals: 4 working days each; Mariam is the
  alternate when Khalid is away.

## 10. Risks (top five)

- R1 Access to the inherited Google Ads account is late (P2 x I3 = 6).
  Owner am. Trigger: T02 not done on 14 January.
- R2 Urdu copy reviewer unavailable (P2 x I2 = 4). Owner cd.
- R3 Booking widget limits the shorter form (P2 x I3 = 6). Owner wd;
  one-day spike on 14 January.
- R4 Ramadan hours slow client approval (P3 x I2 = 6). Owner am.
- R5 Dispatcher cannot absorb extra leads (P2 x I3 = 6). Owner am;
  budget caps set from Mariam's daily capacity.

## 11. Cadence

Daily check 09:00; Monday planning; report by 12:00 Monday; digest
09:30; limit of 3 items in progress per agent and 5 in review per
signer.

## 12. Change and escalation

Requests through the Account Manager; normal changes decided by the
Operations Manager; major changes by the Account Manager with the
client. Ladder as in [monitor and unblock](../playbooks/monitor-and-unblock.md).
