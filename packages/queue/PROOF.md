# Load proof: numbers of the last run

Run with `pnpm --filter @payroll/marketing-queue proof <tier> <workers>
6 <existing> <new>` on the real queue in an in-process PostgreSQL,
scripted agents, no model. One simulated day (Gulf time), seed
20261207. A worker process has 6 slots.

## The day

- 200 existing clients: each 25 normal runs, 10 person-facing runs,
  5 background study runs and 3 platform readings (no model) a day.
- 50 new clients, signing up between 08:00 and 20:00: each 100 normal
  runs in four waves 45 minutes apart and 15 person-facing runs in the
  first 3 hours.
- 14,350 units in all (14,310 run, 40 held, see below).
- Run time: lognormal, median 90 s, 95th percentile about 240 s, cut at
  600 s (the runner's own limit). Assumed: no run record with a real
  duration exists yet. A reading: median 20 s.
- Tokens of a run: median 28,000 counted input and 5,500 output
  (lognormal, sigma 0.5), asked for at 42,000 and 8,500 before the run;
  the rest is taken in the middle of the run, waiting for room.
- Limits: Fable 5.2 on the provider's page of 2026-12-07 (Build:
  10,000 requests, 1.5 million input and 300,000 output tokens a
  minute; Scale: 13,000, 4 million, 800,000).
- Budgets: 40 US dollars a day for an existing client, 90 for a new
  one; one existing client has 2, to show a unit held for the operator.

## Results, 250 clients

Each line: person-facing wait (median / 95th / longest), normal wait
(95th / longest), most units running at once.

- Build, 5 workers: 3.0 s / 15 s / 83 s; 66 min / 102 min; 30. Done by
  24.0 h. Study waited up to 11 h.
- Build, 6 workers: 0.7 s / 12 s / 87 s; 12.5 min / 37 min; 36. Done by
  24.0 h.
- Build, 8 workers: 0 s / 6.9 s / 87 s; 8.8 min / 14.9 min; 48. Done by
  24.0 h.
- Scale, 5 workers: the same as Build with 5 (no limit was reached).
- Build, 4 workers (an earlier run of the same day): not done by 24 h;
  2,862 units waiting at the worst; ended 24.3 h.

All 14,310 runs done in every line above but the last.

Units done twice (worker alive): 0 in every run. Held for the operator:
40 (the client with the 2-dollar budget). Put back for a vendor limit
and run later, never failed: 0 (4, 5), 399 (6), 739 (8), all run.

Vendor limit (Build, 6 workers): the most taken in any 60 seconds was
384 requests (limit 10,000), 1,236,522 input tokens (1,500,000) and
233,917 output tokens (300,000), counted from the day's own log, apart
from the queue's counters, at what each run really used.

Worker dies at 12:00 (Build, 6 workers): 6 units were running on it;
each ran once more on another worker, none a third time; the dead
worker's late reports were refused (6 `lost`); all 14,310 done.

## Results, 500 clients (400 existing, 100 new, Scale, 12 workers)

28,660 units done, 40 held; person wait p50 0 s, p95 6.7 s, max 106 s;
normal wait p95 10.5 min, max 51 min; most running 72; no unit twice;
peak 1,997,084 input tokens in a minute against 4,000,000.
