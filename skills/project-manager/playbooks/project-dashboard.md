# Maintain the project dashboard

## Trigger

A plan is signed off (set up), a week closes (refresh), or the
Account Manager or Operations Manager asks "where are we?".

## Inputs

The tracker and its `task-log`, the signed `project-plan`, the latest
`status-report`, `client-brief` and `onboarding-pack` (client names,
contacts, agreed response times).

## What it shows

One page per client, readable in two minutes
([documentation standards](../frameworks/documentation-standards.md)):

1. Overall colour, forecast date against committed date, gap in days.
2. Buffer: size, used, percent consumed against percent of path done.
3. Critical path with each task's state and age.
4. Red and amber items with owner, cause and next action date.
5. Next three milestones and the open decisions with deciders.
6. Client inputs overdue, with days late.
7. Delivery measures: throughput, on-time rate with sample size,
   rework rate, oldest age
   ([delivery metrics](../frameworks/delivery-metrics.md)).
8. Load per agent for this week and next, with any above 90 per cent.

## Where the data comes from

- States, owners, dates, dependencies: the tracker, never typed by
  hand. If the tracker and the plan disagree, the tracker wins.
- Cycle time, age, rework: the `task-log`
  ([template](../templates/task-log.md)).
- Colour, buffer, forecast: computed by the rules in
  [status and alerts](../frameworks/status-and-alerts.md).
- Risks and changes: the risk register and change log.
- Holidays and leave: the shared calendar ([tools](../tools.md)).

## Steps

1. **Set up** at sign-off: create the page, connect each block to its
   source, and record which source feeds which block. Done when every
   block shows live data for the first week.
2. **Refresh** daily at 09:30 for items 1, 3 and 4 and weekly on
   Monday for the rest, after the weekly planning
   ([run the cadence](run-cadence.md)). Done when the stamp shows
   the date and time of the last refresh.
3. **Check** against the tracker: counts of tasks by state match.
   A mismatch above two tasks means the feed is broken; fix it before
   anyone reads the page.
4. **Share** the link with the Account Manager and Operations
   Manager; the Account Manager decides what the client sees. Done when
   both have opened it.
5. **Archive** at close: freeze a copy with the final report.

## Decision points

- A block that nobody reads for four weeks: remove it.
- Data older than one working day: show a stale marker, not the old
  colour.
- Client-visible version: the Account Manager signs it off and
  prepares it for release; it omits internal capacity and risk
  scores.
- Output format: this playbook's output is the dashboard page itself
  and its refresh stamp; it is not a catalogued artifact.

## Quality gate

Counts reconcile with the tracker; every red appears with a decision
request; no figure lacks its source; page readable in two minutes.

## Failure modes

- A hand-edited dashboard drifts from the tracker within a week.
- Vanity blocks (activity counts) crowd out forecast and decisions.
- Stale colours: green shown for a project nobody has updated.

## Effort

Set-up 1 hour; daily refresh is automatic; weekly check 10 minutes.

## Choosing

Verified: 2026-12-14. Buffer consumption is the health signal, not
task percentages [S15509]; a one-page, two-minute read is a house
rule [judgment].

- Fewer than 10 tasks: the status line and the next three milestones.
- A plan with a buffer: show consumed against path done.
- Client-facing view wanted: the Account Manager builds it from this;
  never share the internal page.
- Source disagrees with the tracker: the tracker wins; fix the source.
- A red item more than a week old: put it at the top, with its age.

## Traps

- Hand-typed numbers; they drift from the tracker in a week.
- A green overall colour with a red critical-path task.
- Averages for on-time rate with a sample of three; show the count.
- No stamp; nobody knows how old it is.
- Hiding load above 90% as "temporary".
