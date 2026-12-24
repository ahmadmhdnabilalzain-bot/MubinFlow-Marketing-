# Playbook: a high-ticket launch with a long sales lag

Verified: 2026-12-11

## Trigger

Few, large sales (schools, executive courses) where the deal
closes weeks after the lead, sales staff are the bottleneck, and claims
are regulated. Example:
[Sidra Academy](../library/examples/mirsal-sidra-heights.md).

## 1. The goal is cost per signed sale

Work back from the sale, not forward from the lead (see
[break-even](../frameworks/break-even.md)).

    lead to sale = product of the stages from the last project
    ceiling per lead = allowed cost per sale x lead-to-sale rate
    leads needed = sales wanted / lead-to-sale rate

Worked (invented): 40 signed enrolments from 4,800 leads = 0.83%.
Allowed media AED 3,800 an enrolment (10% of a AED 38,000 fee).
Ceiling per lead 3,800 x 0.0083 = AED 32. 80 enrolments need 80 /
0.0083 = about 9,600 leads; at AED 32 that is AED 304k. Stages:
qualified call 12%, tour 40%, seat deposit 20%, enrolment 87%; a
qualified lead is worth 0.40 x 0.20 x 0.87 x 3,800 = about AED 265.
CPL is a diagnostic only; the goal KPI is cost per enrolment.
Method: multiply the stages, then divide.

## 2. Range, and what is escalated

Low 30% worse, base, high 30% better [judgment]: 56, 80, 104 enrolments. Low
case cost per enrolment on the planned lead spend of AED 380k = 380k /
56 = AED 6,800, above the AED 3,800 cap. A low case that breaches the cap
is escalated to the performance lead before the build, not discovered
in week six. Method: the planned spend over the low-case sales.

## 3. Mix by phase-1 cost, and the table by platform

Average target AED 32 from Meta AED 26 and Search AED 48: 26m +
48(1 - m) = 32, m = 0.73. About 73% of leads from Meta. Film
(YouTube) is a capped reach line with its own measure (reach, view
rate, branded search lift), not judged on enrolments. Method: m = (Search -
target) / (Search - Meta).

Base case by platform, one set of stage rates (use each platform's own
rates when phase 1 holds them; Search usually qualifies higher):

| Line | Spend | Leads | Qualified | Tours | Deposits | Enrol. |
|---|---|---|---|---|---|---|
| Meta | 179k | 7,008 | 841 | 336 | 67 | 58 |
| Search | 124k | 2,592 | 311 | 124 | 25 | 22 |
| Total | 304k | 9,600 | 1,152 | 460 | 92 | 80 |

Meta costs 179k / 58 = AED 3,100 an enrolment; Search 124k / 22 = AED
5,600, over the cap alone. The blend holds at AED 3,800; Search stays only
with a read date and a cut if it is still over after a stated number of
qualified leads. Low and high scale every count by 0.7 and 1.3 at the
same spend.

## 4. A fast proxy for a long lag

The CRM marks "qualified" about 9 days after the lead. Platforms need a
signal in 1 to 2 days, so optimise to a proxy that arrives fast and
correlates: a form field (parent, fee band), or the call answered within
48 hours. Deeper outcomes (qualified, tour, seat deposit) go back by
Conversions API and the Google Data Manager upload, keyed to the lead ID,
hashed email and phone, as they happen [S8][S34]. Check the proxy against
enrolments every month: if proxy leads do not close at the base rate, change it.

## 5. Enquiry filter

In phase 1, 38% of form leads were not parents (job seekers,
suppliers, other agencies). Add one required question: "enquiring for
your own child?". Send the rest to the general inbox, not the
admissions desk, and train on parents only. Report cost per parent
lead. A form change counts as a significant edit on Meta [S4].

## 6. Capacity pacing

10 advisers x 15 calls = 150 leads a day. Plan 9,600 over a 63-day flight
(11 January to 14 March) = 152 a day, already over the limit, so the
base is really 150 x 63 = 9,450 leads, 79 enrolments. Pace delivery to
calls, not to budget: when the CRM backlog passes a day, cut the daily
cap. Leads with no call in 24 hours go to sales ops with a rule (call
inside 24 hours, or the lead is re-routed). The agent never contacts
leads or agents. Method: advisers x calls, against leads / days in the
flight.

## 7. Cap table, dated

Write the monthly cap, the daily cap, and the burst, signed before the
burst. Divide a month by the days the flight is live in it, not by the
days in the month. A January spend of AED 180k, live from 11 to 31
January, is 21 days: AED 8,571 a day. The 28 to 30 January burst is at
most about 25% of the month (AED 45,000, 15,000 a day), inside the
monthly cap, prepared for release. Google can spend 2x the daily budget
in a day and Meta 175% [S17][S152]: set the daily caps so the doubled
day still sits inside the burst row (a Google daily budget of AED
7,500 doubles to 15,000).

## 8. Test reserve and Ramadan

10 to 15% of spend is a test reserve; none in the 7 days before launch.
Ramadan (about 8 February): evening schedule, and raise two weeks before,
not on the first day.

## 9. Approval register

One row per approval: number, campaign, regulator, valid to, owner,
renewal date. An approval valid to 5 March: diary the renewal before
Ramadan; lines end on 4 March unless the new approval is on file.
The approval number shows wherever the regulator requires it. The
school's team signs the claims; no campaign runs without the row.

## 10. No false scarcity, no guaranteed outcome

Refuse "only 12 places left" when about 150 are unreleased: scarcity
must equal the places open on the day. Refuse a guaranteed university
offer or result; an outcome is stated as the school's dated figure
with its source, or not at all. See
[claim words](../frameworks/claim-words.md).

## 11. Consent and tracking

A list gathered with no consent field, or consent for a different
purpose (an open-day invitation, not marketing), is not uploaded and not
messaged.
Build a consented register-interest list instead. The tracking check fails
until the banner stores the choice and consent signals reach the tags; no
conversion line launches before it passes
([tracking check](tracking-check.md)).

## 12. Automation

Performance Max and text automation off for approval and claim copy; fixed
lines only.
