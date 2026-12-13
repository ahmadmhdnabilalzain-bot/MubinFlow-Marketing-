# Playbook: a high-ticket launch with a long sales lag

Verified: 2026-12-11

## Trigger

Few, large sales (property, schools, executive courses) where the deal
closes weeks after the lead, sales staff are the bottleneck, and claims
are regulated. Example:
[Sidra Heights](../library/examples/mirsal-sidra-heights.md).

## 1. The goal is cost per signed sale

Work back from the sale, not forward from the lead (see
[break-even](../frameworks/break-even.md)).

    lead to sale = product of the stages from the last project
    ceiling per lead = allowed cost per sale x lead-to-sale rate
    leads needed = sales wanted / lead-to-sale rate

Worked (invented): 40 signed sale agreements from 4,800 leads = 0.83%.
Allowed media AED 19,000 a sale (1.0% of AED 1.9m). Ceiling per lead
19,000 x 0.0083 = AED 158. 80 SPAs need 80 / 0.0083 = about 9,600 leads;
at AED 158 that is AED 1.52m. Stages: qualified call 12%, viewing 40%,
reservation 20%, SPA 87%; a qualified lead is worth 0.40 x 0.20 x 0.87 x
19,000 = about AED 1,300. CPL is a diagnostic only; the goal KPI is cost
per signed sale. Method: multiply the stages, then divide.

## 2. Range, and what is escalated

Low 30% worse, base, high 30% better [judgment]: 56, 80, 104 SPAs. Low
case cost per SPA on the planned lead spend of AED 1.9m = 1.9m / 56 =
AED 33,900, above the AED 19,000 cap. A low case that breaches the cap
is escalated to the performance lead before the build, not discovered
in week six. Method: the planned spend over the low-case sales.

## 3. Mix by phase-1 cost, and the table by platform

Average target AED 158 from Meta AED 128 and Search AED 240: 128m +
240(1 - m) = 158, m = 0.73. About 73% of leads from Meta. Film
(YouTube) is a capped reach line with its own measure (reach, view
rate, branded search lift), not judged on SPAs. Method: m = (Search -
target) / (Search - Meta).

Base case by platform, one set of stage rates (use each platform's own
rates when phase 1 holds them; Search usually qualifies higher):

| Line | Spend | Leads | Qualified | Viewings | Reserv. | SPAs |
|---|---|---|---|---|---|---|
| Meta | 897k | 7,008 | 841 | 336 | 67 | 58 |
| Search | 622k | 2,592 | 311 | 124 | 25 | 22 |
| Total | 1.52m | 9,600 | 1,152 | 460 | 92 | 80 |

Meta costs 897k / 58 = AED 15,500 an SPA; Search 622k / 22 = AED 28,300,
over the cap alone. The blend holds at AED 19,000; Search stays only
with a read date and a cut if it is still over after a stated number of
qualified leads. Low and high scale every cell by 0.7 and 1.3.

## 4. A fast proxy for a long lag

The CRM marks "qualified" about 9 days after the lead. Platforms need a
signal in 1 to 2 days, so optimise to a proxy that arrives fast and
correlates: a form field (buyer, budget band), or the call answered within
48 hours. Deeper outcomes (qualified, viewing, reservation) go back by
Conversions API and the Google Data Manager upload, keyed to the lead ID,
hashed email and phone, as they happen [S8][S34]. Check the proxy against
SPAs every month: if proxy leads do not close at the base rate, change it.

## 5. Broker filter

In phase 1, 38% of form leads were brokers posing as buyers. Add one
required question: "buying for myself or as an agent?". Send agents to the
brokers route, not the sales desk, and train on buyers only. Report cost
per buyer lead. A form change counts as a significant edit on Meta [S4].

## 6. Capacity pacing

10 reps x 15 calls = 150 leads a day. Plan 9,600 over a 63-day flight
(11 January to 14 March) = 152 a day, already over the limit, so the
base is really 150 x 63 = 9,450 leads, 79 SPAs. Pace delivery to
calls, not to budget: when the CRM backlog passes a day, cut the daily
cap. Leads with no call in 24 hours go to sales ops with a rule (call
inside 24 hours, or the lead is re-routed). The agent never contacts
leads or brokers. Method: reps x calls, against leads / days in the
flight.

## 7. Cap table, dated

Write the monthly cap, the daily cap, and the burst, signed before the
burst. Divide a month by the days the flight is live in it, not by the
days in the month. A January spend of AED 0.9m, live from 11 to 31
January, is 21 days: AED 42,857 a day. The 28 to 30 January burst is at
most about 25% of the month (AED 225,000, 75,000 a day), inside the
monthly cap, prepared for release. Google can spend 2x the daily budget
in a day and Meta 175% [S17][S152]: set the daily caps so the doubled
day still sits inside the burst row (a Google daily budget of AED
37,500 doubles to 75,000).

## 8. Test reserve and Ramadan

10 to 15% of spend is a test reserve; none in the 7 days before launch.
Ramadan (about 8 February): evening schedule, and raise two weeks before,
not on the first day.

## 9. Permit register

One row per permit: number, project, developer, escrow, QR, valid to, owner,
renewal date. A certificate valid to 5 March: diary the renewal before
Ramadan; lines end on 4 March unless the new certificate is on file.
Number, QR, developer, project and escrow on every ad and page [S96]. The
developer's team signs the claims; no campaign runs without the row.

## 10. No false scarcity, no guaranteed return

Refuse "only 12 left" when about 150 are unreleased: scarcity must equal
the released units on the day. Refuse a guaranteed rental yield; a return
is stated as the developer's dated figure with its source, or not at all.
See [claim words](../frameworks/claim-words.md).

## 11. Consent and tracking

A list gathered with no consent field, or consent for a different
purpose (an event invitation, not marketing), is not uploaded and not
messaged.
Build a consented register-interest list instead. The tracking check fails
until the banner stores the choice and consent signals reach the tags; no
conversion line launches before it passes
([tracking check](tracking-check.md)).

## 12. Automation

Performance Max and text automation off for permit and claim copy; fixed
lines only.
