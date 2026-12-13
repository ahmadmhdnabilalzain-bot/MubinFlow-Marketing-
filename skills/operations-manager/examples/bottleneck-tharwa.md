# Example: bottleneck finding for Tharwa Advisory (fictional)

Client: Tharwa Advisory (fixture client 4). Line: the weekly LinkedIn
article and post pack. Period: four weeks to Friday 27 November 2026.
The demand is 6 pieces a week; the plan calls for 6 published.

## 1. Symptom

Published 3 a week against 6 planned. Hessa (managing partner) says
"the designs are slow". The account manager says the agent drafts are
poor. Neither is tested yet.

## 2. The line, measured

Per stage, from the task log (counts on Friday 27 November):

```
stage              queue  median     cycle  output
                   items  age (d)    (d)    per wk
brief                2     0.5        1       6
draft (agent)        3     1.0        1       6
tax accuracy review  9     5.0        1       3
design               2     1.0        2       5
partner approval     4     2.0        0.5     4
publish              1     0.5        0       5
```

Reading the table: every stage can clear 4 or more a week except tax
accuracy review at 3. Its queue is 9 items with the oldest median
age (5 days), and the stages after it show spare time (design 2
items, publish 1 item). Complaints about design arise because
design waits for review output. The constraint is the tax accuracy
review [S3].

## 3. Why the queue exists

Evidence for the cause class (policy, capacity, skill, tools):

- Capacity: one senior accountant gives 4 hours a week. Mean review
  time 80 minutes per piece: `240 / 80 = 3` pieces a week. That
  equals the measured output.
- Policy: the reviewer reads the whole draft, though the risk lies in
  three things only: figures, dates of the rule, and any promise of
  outcome.
- Quality: 5 of the last 12 drafts came back for a missing rule date.
  Drafts do not carry a source and a date, so the reviewer
  hunts for them.

Growth of the queue: arrival 6 a week, output 3: it grows by 3 a
week. Nine items is three weeks of backlog at the current rate
(`9 / 3`).

## 4. The five steps, applied [S3]

1. Identify: tax accuracy review (done above).
2. Exploit: the reviewer's 4 hours go only to review.
   Drafts must carry a facts box (each figure, its source, the date
   the rule was checked, the date it applies from); a pre-check agent
   verifies the box is complete before it enters the queue. The
   reviewer reads the facts box and the promise language first, the
   rest by skim. Target review time 50 minutes: `240 / 50 = 4.8` a
   week. Rung 2, report within a day.
3. Subordinate: the drafting agent hands over at most 5 pieces a week
   (the constraint's new pace), not 6. Hold new drafts when the review
   queue exceeds 5 items. Rung 1.
4. Elevate, only if exploit and subordinate fall short after four
   weeks: a second reviewer agent, 2 hours a week. Rung 3: the
   client's authorised user releases the spend; Hessa's firm bears
   the cost, so the account manager raises it with her.
5. Repeat: at the next review, recompute stage outputs; the
   constraint will probably move to partner approval at 4 a week.

## 5. What not to do

- Do not drop or shorten the review: the firm's tax content must be
  accurate and dated, and a wrong rule is a client-facing error
  of severity 4. The standard "speed up the slowest" fix is wrong when
  the slow stage is a safety gate; shorten the work inside it
  instead.
- Do not hire a designer or retrain the agent: neither stage is
  limiting.
- Do not add overtime for the reviewer; that is a loan against next
  month.

## 6. Measures and review

Baseline: output of the review stage 3 a week, queue 9, median age
5 days, published 3 a week. Review date: Friday 11 December 2026
[judgment, two weeks]. Success: review output at least 4.5, queue
under 5, published at least 4.5 a week, with no rise in the error
rate. If the facts box lengthens drafting time by more than a day,
adapt it.

The change is logged as: 27 Nov | facts box and pre-check, release
cap 5 | review output | Operations Manager | person at the agency |
11 Dec | pending | revert to full read.
