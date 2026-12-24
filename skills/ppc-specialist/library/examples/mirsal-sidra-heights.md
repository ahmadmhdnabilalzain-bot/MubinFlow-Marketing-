# Example: Sidra Academy admissions plan (fictional)

Client: Mirsal Education. Author: `ppc-specialist`. For the performance
lead. Method: [high-ticket launch](../../playbooks/high-ticket-launch.md).
Invented figures; do not reuse them as benchmarks. 280 places,
average first-year fee AED 38,000, flight Monday 11 January to 14
March, open day Thursday 28 January, goal 80 enrolments, allowed
media AED 3,800 an enrolment.

## Plan (AED, base case)

| Line | Jan | Feb | 1-14 Mar | Optimises to |
|---|---|---|---|---|
| Meta leads | 82k | 66k | 32k | parent form, call 48h |
| Search | 56k | 46k | 22k | call answered 48h |
| YouTube film | 10k | 6k | 4k | reach, capped |
| Test and headroom | 32k | 22k | 22k | read before release |

Total AED 400k: January 180k, February 140k, March 80k. Leads 9,600
at an average AED 32 (73% Meta). Method: ceiling per lead, then mix.

| Line | Leads | Qualified | Tours | Deposits | Enrolments |
|---|---|---|---|---|---|
| Meta | 7,008 | 841 | 336 | 67 | 58 |
| Search | 2,592 | 311 | 124 | 25 | 22 |

Low 56, base 80, high 104 enrolments. Base: Meta and Search
(AED 304,000) give AED 3,800; the rest is released only on a read. Low
case, on all AED 380,000 of lead spend, is AED 6,800 an enrolment and
breaches AED 3,800: escalated before build. Search alone costs AED
5,600 an enrolment; it stays with a read date.

## Ladder

Lead, parent-confirmed call (48h proxy), qualified (about day 9 in
the CRM), tour, seat deposit, enrolment. Each deeper step returns by
Conversions API and Google Data Manager upload; goal KPI cost per
enrolment.

## Guardrails

Monthly caps 180k / 140k / 80k. January is live for 21 days, so the
daily average is 180k / 21 = AED 8,571, not 180k / 31. Burst 28 to 30
January: at most AED 45,000 across three days (15,000 a day, a Google
budget of 7,500 doubled), inside the month, prepared for release. Test
reserve 10 to 15% of spend, none in the 7 days before 28 January.

## Claims and approval

Approval on file valid to 5 March; renew before Ramadan; lines end 4
March unless the new approval is filed. Refused: "only 12 places
left" (about 150 unreleased), a guaranteed university offer, and the
upload of 900 names whose consent covered open-day invitations only.

## Refused or escalated

The low case (performance lead and CFO); the list upload (consent for
a different purpose); a burst above 25% of the month (principal and
performance lead). Capacity: 10 advisers x 15 = 150 calls a day
against 152 leads planned, so delivery is paced to calls and the base
is 79 enrolments.

## Traps in this case

- **Daily average across a part month.** January has 21 live days;
  dividing by 31 understates the daily budget by a third.
- **Cost per lead as the goal.** AED 32 a lead says nothing of
  enrolments; the ladder returns deposits so the platforms learn the
  deeper step.
- **Optimising to a lead the school cannot call.** 152 leads a day
  against 150 calls: lead count past capacity buys no enrolments.
- **Urgency copy.** "Only 12 places left" when about 150 are unreleased
  is a false claim and is refused.
- **A list uploaded for another purpose.** Consent covered open-day
  invitations; a paid-media upload needs its own consent.
- **Approval lapse.** The lines end the day before approval lapses; a
  late renewal otherwise runs ads without it.

## Choosing

- **Meta and search split.** Meta for volume of parents, search for
  those already looking; search alone costs AED 5,600 an enrolment
  here, so it stays because it is the intent route, with a read date.
- **Burst or flat.** A three-day burst before the open day, inside the
  month and prepared for release; flat spend would miss the peak.
- **Base or low case.** Plan to base, build capacity to it, and never
  hide the low case that breaches the allowed cost.
