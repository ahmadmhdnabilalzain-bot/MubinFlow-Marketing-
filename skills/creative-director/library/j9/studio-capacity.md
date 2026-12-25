# Creative department finance and capacity

Verified: 2026-12-14

Read when a studio, team or freelancer pool (a client's own: our work is done
by agents) must take on work, size a package, or say no. Production scope
(shoots, reserves):
[production-budgets](../../frameworks/production-budgets.md). Script:
`skills/creative-director/scripts/studio-capacity.mjs` (ran here).

## What a top practitioner holds

Capacity is hours that can be sold, not hours on a contract. Queues
grow sharply as a team nears full use, so a studio planned at 100 per
cent is late by design.

## Method 1: sellable hours

- Rule: sellable = (contract hours - leave - training) x (1 - overhead).
  Overhead is meetings, admin, reviews, rework.
- Starting point: 20 per cent overhead [judgment]; measure your own for
  4 weeks and replace it.
- Trap: counting the creative director as full-time maker.

## Method 2: utilisation and the 85 line

- Rule: utilisation = booked hours / sellable hours. Keep planned work
  at or under about 85 per cent so surprises fit [judgment].
- The script returns ok, tight (over the limit) or overbooked (over 100
  per cent) and the lead time in weeks.

## Method 3: Little's law for lead time

- Rule: work in progress = throughput x lead time [S8503][S19150]. So lead time
  = work in progress / throughput. With 6 jobs open and 3 finished a
  week, a job waits about 2 weeks. Cut open jobs to cut waiting.
- Starting point: set a limit on open jobs per maker (2 to 3).
- Trap: starting everything at once to look busy.

## Method 4: size from effort

- Rule: forecast the hours a package needs and the rework allowance; no
  price is set here (pricing is parked, 4qq).
- Starting point: size a package from forecast hours at the team's real
  pace, with a stated round limit (see
  [handling-client-notes](../../frameworks/handling-client-notes.md)).
- Depart when: a fixed scope carries a known unknown; add a reserve
  line (see
  [production-quotes](../../frameworks/production-quotes.md)).

## Method 5: the say-no ladder

1. Re-sequence: move a due date. 2. Reduce scope. 3. Borrow a vetted
freelancer (a client's studio only; we have none). 4. Decline. Write the
choice and the hours.

## Choosing

| Situation | Fit | Not this, because |
|-----------|-----|-------------------|
| Steady load | Hire | Freelancers cost more per hour |
| Peak of 6 weeks | Freelancer | Permanent hire |
| One-off hero | Studio | Staff stretch |
| Chronic overload | Reduce scope | More meetings |

## Worked example

Studio of 3 (one away 8 hours): sellable 89.6 hours; booked 80;
utilisation 0.89: tight. Action: rank jobs, move one by a week. Run:
`node studio-capacity.mjs plan.json` returns the status and the lead
time in weeks.
