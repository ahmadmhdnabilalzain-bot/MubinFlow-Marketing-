# Client service levels, triage and escalation

Verified: 2026-12-10

**Trigger:** a new client or renewal needs service levels in the
`proposal` or `onboarding-pack`; a client says "you are slow"; a breach
needs reporting; the escalation path is unnamed or out of date.

**Who decides.** Operations designs, measures and reports. A service
level is a promise to a client, so the Managing Director signs it and
the account manager presents it (see the account-manager pack). Operations
never sends it to a client. No claim of a guarantee unless the contract
carries one and counsel has read it.

**Inputs:** `proposal`, capacity table, `task-log`, approvals trail, inbox and
chat timestamps (exported by the account manager, or the tool is read through
its API), `escalation` artifacts, incident log.

**Output:** a one-page service-level sheet, the triage table, the
escalation path with named owners, and a monthly breach report.

## What an SLA is

A documented commitment: what is delivered, the targets, how each is
measured, and what happens on a miss [S83]. Response time (first
acknowledgement) and resolution or turnaround time are separate numbers
and differ by priority [S83]. Without a stated way to measure, it is an
aspiration, not an SLA [S83].

## Build the sheet, step by step

1. **Service hours.** State them in Gulf time (UTC+4), by day, in the
   agency's own week, with Ramadan hours and public holidays
   (see [uae-market](../../uae-market/SKILL.md) working-week and
   calendar files). Outside hours the clock stops, except Severity 1.
   Done when a client can tell whether their 11 p.m. message is inside.
2. **Channels.** One front door per kind: requests to the project tool
   or one email address; urgent to one named WhatsApp number; nothing
   decided in a side chat. Done when each channel says what it is for.
3. **Triage tiers** (starting values [judgment]; calibrate on three
   months of the log):

   - Tier 1, live harm (a wrong post or a post that breaks a stated
     rule, site or form down, account suspended, data incident):
     acknowledge in 30
     minutes; update every 2 hours; contain the same day.
   - Tier 2, blocks a live campaign or a date within 48 hours:
     acknowledge in 2 service hours; update in 1 working day; answer
     in 2 working days.
   - Tier 3, a normal request or approval: acknowledge in 1 working
     day; update in 2; answer in 3 to 5 by type.
   - Tier 4, question, idea or report request: acknowledge in 2
     working days; update in 5; answer by plan.

   Tier 1 hands to [incident response](incident-response.md) at once.
4. **Turnaround by deliverable.** First draft, revision, and report
   times per service from the measured lead time (see
   [flow metrics](../frameworks/flow-metrics.md)), never from hope. Use
   the 85th percentile, not the mean, so 85 times in 100 the promise is
   kept [judgment].
5. **Client-side duties.** Approval within two working days (the
   agency standard), one named approver per deliverable, a deputy for
   leave. Pause the resolution clock while the agency waits on the
   client [S83]; show the paused time in the report. Fallback after
   two working days: reminder on day 2, sponsor on day 3. "Deemed
   approval" only if the contract says so, and never for a medical,
   financial or legal claim (see [quality system](quality-system.md)).
6. **Escalation path.** Named person and named backup at each level:

   - Level 1, the specialist or agent owner: at once.
   - Level 2, the project manager: 100 per cent of target elapsed.
   - Level 3, account manager and operations manager: 150 per cent
     elapsed, or any tier 2 miss.
   - Level 4, the Managing Director: 200 per cent, any tier 1, any
     client threat to leave.

   Done when every name has a phone number and a backup, and a leave
   week does not break the path.
7. **Sign-off.** Managing Director signs; the account manager presents;
   the sheet is attached to the `onboarding-pack`. Done when the project
   manager schedules to it.

## Measure and report breaches honestly

Monthly, per client, from the log:

- Attainment = items inside target / items due, per tier, with n. Report
  acknowledgement and resolution apart. Target 95 per cent for
  acknowledgement, 90 for resolution [judgment].
- Median and 85th percentile of response and turnaround, with n; say
  when n is under 20 that percentages are indicative only.
- Every breach: item, tier, clock times, cause (capacity, gate, client
  wait, outage), fix and owner. Never hide a breach by pausing the clock
  without a client wait on record, or by re-tiering after the event.
- Internal: the `ops-review` carries the table. Client-facing: the
  account manager sends it with the monthly report, in the client's
  language and with the cause plainly stated.
- A breach that repeats twice in three months gets a change in the log
  (see [continuous improvement](../frameworks/continuous-improvement.md))
  and, if capacity is the cause, a capacity fix before the next signing.
- Remedies are in the contract only. We offer no credit or discount
  (4ch, 4ea): a miss is redone within the one free revision, or priced
  as a change order, the owner's price. Operations prices; the Managing
  Director decides.

## Set each target from the log, and name its attainment

A target and the percentile it came from are one number. State both.

1. Take the turnaround as raised to answered, net of recorded client
   waits (the paused clock), for the tier, with n. Net figures are the
   agency's to promise; gross figures show the client's share.
2. Pick the attainment first, then read that percentile. An 85 per cent
   attainment target uses the 85th percentile; a 95 per cent target uses
   the 95th. Mixing them (the 85th percentile with a 95 per cent
   promise) builds in a miss. This follows the practice of setting
   objectives on percentiles, not means [S88].
3. Example, tier 3, n = 46 (above 20, so percentages are usable): net
   median 1.5 working days, 85th 2.8, 95th 3.9. Offer 3 working days
   at 85 per cent attainment; about 7 of 46 (15 per cent) will miss. Or 4
   days at 95 per cent. Never 99.9 per cent, and never the best month
   (net 85th of 2.0, n = 14): a figure from one good month is a hope.
4. A month with an outage day (net 85th 3.4, n = 16) stays in the data;
   say what the outage was and do not trim it.
5. Under 20 items: say "indicative", and state the count (2 of 3 met
   30 minutes, one took 52 minutes: n = 3).

## Hours, the overlap and out-of-hours tier 1

- State service hours in Gulf time. For a government-linked client the
  reviewers keep the government week, so write both weeks and the
  overlap: agency 09:00 to 18:00, reviewers Monday to Thursday 07:30 to
  15:30 and Friday to 12:00, so the shared window is 09:00 to 15:30 and
  on Friday 09:00 to 12:00. In Ramadan the agency day is 09:00 to 15:00,
  so Monday to Thursday overlap shrinks to 09:00 to 15:00. Put no review
  window where the reviewer is away.
- A tier 1 promise outside service hours exists only with a named
  on-call rota: a primary and a secondary, a phone number each, and
  paging response times agreed in advance (typically minutes for a
  user-facing system) [S89]. With nobody on call the promise is
  "next service hour", and the sheet says so. A one-in-three miss with
  nobody on call (52 minutes at 22:10) is the evidence.
- Acknowledge 30 minutes and update every 2 hours for tier 1; tier 2
  acknowledge in 2 service hours (8 of 9 met).

## What we refuse to offer: a credit clause, and the cost of one

We offer no credit, no discount and no refund for a service miss (4ch,
4ea). A service miss is cured by redoing the work within the one free
revision (4ea), or priced as a change order when it is a new
direction; the price is the owner's fixed price. The arithmetic below
shows why a buyer's credit clause is declined: it is a cost line that
Operations prices from the log so the Managing Director can say no with
numbers. Counsel reads any clause a buyer proposes.

- Expected misses a month = volume a month x (1 - attainment). Tier 3:
  46 over three months is 15.3 a month; at 85 per cent about 2.3
  misses (7 of 46 over three months).
- Cost = misses x credit. At 10 per cent of a AED 55,000 fee, a credit
  is AED 5,500; 2.3 x 5,500 is about AED 12,800 a month: 23 per cent
  of the fee. At a 48 per cent delivery margin, margin is AED 26,400, so
  the credit takes about half of it.
- Do not propose a cap or a credit. The remedy is the redo inside the
  one free revision (4ea), or a change order priced at the owner's price. No
  credit or discount. A clause a buyer insists on, and any wording that
  the Arabic text prevails, goes to counsel [S83].
- Never write "guarantee", "99.9 per cent" or "no cap". 99.9 per cent
  availability of a 30-day month is about 43 minutes of failure a month,
  which a people-and-agents service cannot promise [S88].
- Also price the target against the margin: a clause that costs more
  than the month's margin is declined.

The Arabic lines and the editor hand-off are in
[service levels in Arabic](service-levels-arabic.md); a worked sheet is
the [Manar example](../examples/service-levels-manar.md).

## Worked example (Sahaab Skin Clinic)

Faisal complains approvals take 6 days. Sheet agreed: approvals within
2 working days by Dr Reem or her named deputy; medical claims always
reviewed by a doctor; reviews in two windows a week (Tuesday and
Thursday); tier 2 for any post due within 48 hours.

November log, 14 posts: median approval 3.5 working days before the
change; after two windows, 2 days, 85th percentile 3 days; attainment
11 of 14 = 79 per cent against the 90 target, n = 14 so indicative. Three
breaches: two waited on the doctor (client wait, clock paused 2 and 3
days, recorded), one was an agency draft late by one day (capacity,
owner: designer; fix: queue order). The report says so.

## Failure modes

- One flat promise for everything ("24 hours"): it fails on tier 1 and is
  meaningless on tier 4. Tier it.
- Targets built on the best week: use the 85th percentile.
- Escalation to someone on leave: name a backup and test the path
  quarterly.
- A client who reads "target" as "guarantee": say which it is, in plain
  words, in the sheet.

**Effort:** two hours to build; one hour a month to report.
