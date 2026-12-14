# Control charts and capability for agency measures

Verified: 2026-12-14

Read when a measure moves week to week (turnaround hours, rework
count, cost per piece) and someone wants to react to every bump. A
control chart separates ordinary variation from a signal worth a
cause hunt [S9400].

## Rule

Plot the measure in time order with a centre line and two limits. A
point outside the limits, or a pattern, means a special cause: find
it. Points inside the limits are noise: do not explain them one by
one, and change the system only if the whole level is wrong.

## Which chart

Agency data are single values per day or week, so use the individuals
chart (XmR) [S9402]:

- centre = mean of the baseline
- moving range (MR) = absolute difference of neighbouring points
- limits = centre +/- 2.66 x average MR [S9402]
- the MR chart's upper limit = 3.267 x average MR [judgment: standard
  constant, check against a textbook table]

Use a subgroup chart (mean and range or standard deviation) only when
you really take samples of 2 to 10 at one time, for example five
posts audited per client per week [S9401].
Why limits at 3 sigma: a normal process puts about 0.00135 of points
beyond each limit by chance, and the width is a risk choice [S9400].

## Signals (Western Electric zone rules) [S9403]

1. One point beyond a limit (chance: about 1 in 370).
2. Two of three in a row beyond 2 sigma, same side.
3. Four of five beyond 1 sigma, same side.
4. Eight in a row on one side of the centre.

The pack's script checks rules 1 and 4, the two that fit a weekly
series; add 2 and 3 by hand when you need faster alarms and accept
more false signals.

## Setting it up

1. Take a baseline of 12 to 20 points from a period with no known
   upset. Fewer than 8 is refused by the script.
2. Compute the limits once. Freeze them; recompute only after a
   deliberate process change, and say so in the log.
3. Plot new points against the frozen limits weekly.
4. A signal opens a cause hunt ([cause analysis](rca.md)) within 2
   working days; a run of eight gets a look at what changed that
   week (tool, person, client mix, platform rule).
5. After a fix, wait for a new baseline before declaring victory.

## Capability: is the process good enough?

Cpk compares the spread with a limit the client or the agency set
(turnaround under 48 hours). One-sided: (limit - mean) / (3 x
standard deviation) [S9404]. A common floor is 1.33 for an existing
process and 1.67 for a critical one [S9404]. It only means something
when the chart is stable first; on an unstable process Cpk is a
number with no meaning.

## DMAIC when a project is warranted [S9409]

Define the gap and the owner; Measure the baseline and chart it;
Analyse with the cause tools; Improve one change with a pilot;
Control with the frozen chart and an owner. Use it only for a
measure that costs real money or clients, over six to twelve weeks.
Everything smaller is a fix and a check.

## Run it

`node scripts/spc-chart.mjs data.json` with
`{"baseline":[...],"values":[...],"specUpper":48}`. See the
[example](l5-example-spc.md). It prints the limits, each signal and
Cpk.

## Traps

- Computing limits from the same points you test: a spike inflates
  the limits and hides itself. Use a clean baseline.
- Reacting to a point inside the limits ("tampering"): the system
  gets worse.
- Limits set from the client's target: the target is a spec, not a
  limit. Never draw spec lines as control limits.
- A non-normal measure (counts near zero): chart the interval
  between events instead [judgment].
- Charts with no owner or no weekly look.

## Choosing

Fits: a measure with at least 20 points that matters and varies:
turnaround, rework rate, cost per piece, first-pass sign-off.
Does not fit: under 12 points (read the log by eye and use a
[stream map](lean-value-stream.md)), a one-off event (use a
[blameless review](service-management.md)), or a target with no
variance to manage. Near alternative: a rolling average with a
red/amber/green line. Why not: it lags, hides the noise level and
causes both over- and under-reaction. Near alternative: a threshold
alert ([watch rules](../../playbooks/watch-rules.md)). Why not: a
fixed alert fires on noise in a noisy measure and misses a slow
shift; use the chart to set the alert level.
