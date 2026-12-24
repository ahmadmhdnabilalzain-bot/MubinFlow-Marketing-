# Client service levels, triage and escalation

Verified: 2026-12-10

**Trigger:** a new client or renewal needs service levels in the
`proposal` or `onboarding-pack`; a client says "you are slow"; a breach
needs reporting; the escalation path is unnamed or out of date.

**Who decides.** Operations designs, measures and reports. A service
level is a promise to a client, so the Managing Director signs it and
the account manager presents it (see the account-manager pack). Operations
never sends it to a client. No claim of a guarantee. We have no counsel: a
question of law on our side is put to the owner.

**Inputs:** `proposal`, capacity table, `task-log`, approvals trail, inbox and
chat timestamps (exported by the account manager, or the tool is read through
its API), `escalation` artifacts, incident log.

**Output:** a one-page service-level sheet, the order-of-work table, the
escalation path with named owners, and a monthly breach report.

## What an SLA is

A documented commitment: what is delivered, the targets, how each is
measured, and what happens on a miss [S83]. Response time (first
acknowledgement) and resolution or turnaround time are separate numbers
and differ by priority [S83]. Without a stated way to measure, it is an
aspiration, not an SLA [S83].

## Build the sheet, step by step

1. **Hours.** Our agents work at any hour and answer at once; the app
   shows the client what is waiting. State the client's reviewers' days
   and hours in Gulf time (UTC+4), with Ramadan and public holidays (see
   [uae-market](../../uae-market/SKILL.md) working-week and calendar
   files). Done when a client can tell what happens to an 11 p.m.
   message.
2. **Channels.** One front door: the client's inbox, with a note to the
   sign-up email. No WhatsApp messages from us, no calls; nothing
   decided in a side chat. Done when each channel says what it is for.
3. **Order of work** (no reply tiers and no on-call people: every
   message is taken up at once):
   - Live harm (a wrong post or a post that breaks a stated rule, site or
     form down, account suspended, data incident) goes first: contain at
     once and hand to [incident response](incident-response.md).
   - What blocks a live campaign or a date within 48 hours goes next:
     answer in 2 working days at most.
   - A normal request or approval: answer in 3 to 5 working days by type.
   - A question, idea or report request: answer by plan.
4. **Turnaround by deliverable.** First draft, revision, and report
   times per service from the measured lead time (see
   [flow metrics](../frameworks/flow-metrics.md)), never from hope. Use
   the 85th percentile, not the mean, so 85 times in 100 the promise is
   kept [judgment].
5. **Client-side duties.** One named approver per deliverable, a
   deputy for leave. Social content is approved by 48 hours of silence
   after the preview email (reminder at 24); a video script has 2 UAE
   working days. A regulated client is never approved by silence: its
   own yes is needed. A brief, website, logo or payment is never
   approved by silence: one email reminder every 24 hours, after 7 days
   ask what is wrong, after about a month the case closes. Pause the
   resolution clock while waiting on the client [S83]; show the paused
   time in the report.
6. **Escalation path.** Named person and named backup at each level:

   - Level 1, the specialist or agent owner: at once.
   - Level 2, the project manager: 100 per cent of target elapsed.
   - Level 3, account manager and operations manager: 150 per cent
     elapsed, or any missed campaign date.
   - Level 4, the Managing Director: 200 per cent, any live harm, any
     client threat to leave.

   Done when every level names an agent and a backup.
7. **Sign-off.** Managing Director signs; the account manager presents;
   the sheet is attached to the `onboarding-pack`. Done when the project
   manager schedules to it.

## Measure and report breaches honestly

Monthly, per client, from the log:

- Attainment = items inside target / items due, per kind of item, with n.
  Target 90 per cent for turnaround [judgment].
- Median and 85th percentile of turnaround, with n; say
  when n is under 20 that percentages are indicative only.
- Every breach: item, kind, clock times, cause (capacity, gate, client
  wait, outage), fix and owner. Never hide a breach by pausing the clock
  without a client wait on record, or by re-labelling after the event.
- Internal: the `ops-review` carries the table. Client-facing: the
  account manager sends it with the monthly report, in the client's
  language and with the cause plainly stated.
- A breach that repeats twice in three months gets a change in the log
  (see [continuous improvement](../frameworks/continuous-improvement.md))
  and, if capacity is the cause, a capacity fix before the next signing.
- Remedies are in the contract only. We offer no credit or discount
  (4ch, 4qr): a miss of ours is redone at no charge; a new direction is a
  new order the client places and pays first.

## Set each target from the log, and name its attainment

A target and the percentile it came from are one number. State both.

1. Take the turnaround as raised to answered, net of recorded client
   waits (the paused clock), for that kind of item, with n. Net figures are the
   agency's to promise; gross figures show the client's share.
2. Pick the attainment first, then read that percentile. An 85 per cent
   attainment target uses the 85th percentile; a 95 per cent target uses
   the 95th. Mixing them (the 85th percentile with a 95 per cent
   promise) builds in a miss. This follows the practice of setting
   objectives on percentiles, not means [S88].
3. Example, standard requests, n = 46 (above 20, so percentages are usable): net
   median 1.5 working days, 85th 2.8, 95th 3.9. Offer 3 working days
   at 85 per cent attainment; about 7 of 46 (15 per cent) will miss. Or 4
   days at 95 per cent. Never 99.9 per cent, and never the best month
   (net 85th of 2.0, n = 14): a figure from one good month is a hope.
4. A month with an outage day (net 85th 3.4, n = 16) stays in the data;
   say what the outage was and do not trim it.
5. Under 20 items: say "indicative", and state the count (of 3 live-harm
   cases one took 52 minutes to take up: n = 3, a miss to mend).

## Hours and review windows

- Our agents work at any hour. No rota, no person on a phone: a message
  is taken up at once and the app shows what is waiting.
- For a government-linked client the reviewers keep the government week:
  Monday to Thursday 07:30 to 15:30 and Friday to 12:00, Gulf time. Put no
  review window where the reviewer is away; longer reply windows are for
  the client's own people.

## What we refuse to offer: a credit clause, and the cost of one

We offer no credit, no discount and no refund for a service miss (4ch,
4qr). A miss of ours is cured by redoing the work; a new direction is a
new order (4qr). The arithmetic below shows why a buyer's credit clause
is declined: it is a cost line that Operations works out from the log so
the Managing Director can say no with numbers. The client's own counsel reads
the client's clauses; we have none.

- Expected misses a month = volume a month x (1 - attainment). Standard
  requests: 46 over three months is 15.3 a month; at 85 per cent about 2.3
  misses (7 of 46 over three months).
- Cost = misses x credit. At 10 per cent of a fee F (none set, 5ca), a credit
  is 0.1F; 2.3 x 0.1F = 0.23F a month: 23 per cent
  of the fee. At a 48 per cent delivery margin, the credit takes about
  half of the margin.
- Do not propose a cap or a credit. A clause a buyer insists on, and any
  wording that the Arabic text prevails, is declined; a question of law on
  our side is put to the owner.
- Never write "guarantee", "99.9 per cent" or "no cap". 99.9 per cent
  availability of a 30-day month is about 43 minutes of failure a month,
  which this service cannot promise [S88].
- Also price the target against the margin: a clause that costs more
  than the month's margin is declined.

The Arabic lines and the editor hand-off are in
[service levels in Arabic](service-levels-arabic.md); a worked sheet is
the [Manar example](../examples/service-levels-manar.md).

## Worked example (Sahaab Skin Clinic)

Faisal complains approvals take 6 days. The clinic is regulated, so
nothing is approved by silence. Sheet agreed: a target of 2 working days
for the clinic's own yes, from Dr Reem or her named deputy; medical
claims always reviewed by a doctor; reviews in two windows a week
(Tuesday and Thursday); any post due within 48 hours goes first.

November log, 14 posts: median approval 3.5 working days before the
change; after two windows, 2 days, 85th percentile 3 days; attainment
11 of 14 = 79 per cent against the 90 target, n = 14 so indicative. Three
breaches: two waited on the doctor (client wait, clock paused 2 and 3
days, recorded), one was an agency draft late by one day (capacity,
owner: designer; fix: queue order). The report says so.

## Failure modes

- One flat turnaround for everything ("24 hours"): it is wrong for both a
  live campaign and a report. Set it by kind of item.
- Targets built on the best week: use the 85th percentile.
- Escalation to someone on leave: name a backup and test the path
  quarterly.
- A client who reads "target" as "guarantee": say which it is, in plain
  words, in the sheet.

**Effort:** two hours to build; one hour a month to report.
