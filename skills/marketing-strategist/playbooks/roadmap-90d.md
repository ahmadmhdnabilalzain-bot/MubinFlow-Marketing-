# Playbook: the 90-day roadmap

Verified: 2026-12-14 (the 2020 Scrum Guide read that day [S19609] for the
cadence rules; the two-track method is the agency's own judgment).

Produces the `roadmap-90d` ([template](../templates/roadmap-90d.md)).

## Trigger

Strategy and budget are agreed in principle; before client kickoff.

## Inputs

Artifacts consumed: `marketing-strategy`, `measurement-plan`; read by the
Project Manager.

`marketing-strategy`, forecast, calendar for the quarter
([seasonality](../frameworks/seasonality-planning.md)), team capacity,
client approval times, access status.

## Steps

1. **List every task the strategy implies.** Include foundations
   (tracking, profiles, pages), assets, launches, tests, reporting, and
   client decisions. Done when each strategy action maps to at least one
   task.
2. **Group into three phases, on two tracks.** Foundations track, days
   1 to 30: tracking, access, baselines, quick fixes, first assets.
   Growth track, days 1 to 30: audience and content that need no access
   and no unproved claim (who the business is, how it works, what it
   knows, its people and its craft). Days 31 to 60 launch: campaigns
   and claim-bearing content go live, first tests. Days 61 to 90
   optimise: read results, cut, scale, plan the next quarter. Done when
   each phase has a goal stated as an outcome, not a task list, and a
   growth action starts in week one.
2b. **Calendar shift check.** The fasting month starts about eleven days
   earlier each year, so its days fall in different months. Compare
   days per month inside the window this year and last
   (`scripts/window-overlap.mjs`, four dates), then re-weight each
   month's phasing by the change instead of copying last year's
   shape; scale the other months so the year still sums to the
   budget. Done when a changed month shows before and after. Worked
   case: [Nujum Tutoring](../examples/calendar-shift-nujum-tutoring.md).
3. **Order by dependency.** Mark what blocks what (access before
   tracking; tracking before paid; approvals before creative). Find the
   critical path. Done when no task starts before its blocker.
4. **Build in approval time.** Add real lead times: regulator approval
   for health ads, client approval, legal on claims, translation and
   Arabic review. Done when each has days attached from the client's
   history. [judgment] Prepare each regulator or client approval request,
   with the claims register, for the client to lodge in the first week,
   in parallel with drafting; never wait until the work is finished to apply.
   Done when each approval has a submission date inside week 1.
5. **Set milestones with owners.** A milestone is an observable state
   ("conversion tracking verified on three events") with owner, date,
   dependency and test of done. Done when none is an activity.
6. **Set gates between phases.** Gates hold what needs proof: paid
   spend starts only if tracking is verified and the offer and landing
   page are live; scaling needs 30 or more conversions per channel. A
   gate never holds content that makes no claim needing proof. Done
   when each gate names what it holds and its pass condition.
7. **Place tests.** One to three tests per phase with hypothesis, metric,
   sample and stop date ([test and learn](../frameworks/test-and-learn.md)).
   Done when tests do not collide on the same audience.
8. **Add the review rhythm.** Weekly operating check (internal), the client
   report once per period (ads: monthly), day-45 and day-90 reviews with
   decision rules ([review and refresh](review-refresh.md)). Done when dates
   are set.
9. **Add buffers and the not-doing list.** Reserve 15% of capacity for
   rework; list what is deliberately deferred and why. [judgment] The
   not-doing list is required output: it sits under "Open items" of
   the roadmap, each line with the reason and the date it is reread.

## Two tracks

Caution is about claims, not about speed: a claim that needs proof
waits for its proof; content that makes no such claim does not wait.

- Growth work starting in week one: the business's story and people,
  how it works, what it knows (customers' questions, answered), its
  craft, and replies to comments only if the client said yes, within
  the details the client confirmed.
- Held, with the proof named: results, before-and-after, endorsements,
  regulated claims, paid reach, platform numbers.
- Decision rule: when every audience task sits after day 30, write the
  claim and the proof that holds each one; where there is none, move
  it into days 1 to 30.
- Ambition is stated: for each phase write what a strong month looks
  like in readable measures, as targets with their basis (the
  measurement plan's rows at 30, 60 and 90 days), never as a promise.

## Cadence rules from the Scrum Guide (read 2026-12-14)

The guide fixes a sprint at one month or less and requires inspection
and adaptation of progress toward the goal at least every calendar
month [S19609]. For a 90-day roadmap that gives:
- Cut work into fixed-length sprints of two or four weeks; never one
  open-ended phase. The guide warns that a long horizon lets the goal
  become invalid and risk grow; shorter sprints give more learning
  [S19609].
- Give each sprint one goal. During it, do not change what endangers
  the goal; clarify scope with the client as you learn [S19609].
- A sprint may be cancelled when its goal is obsolete, and only the
  product owner (here the client lead named in the brief) may cancel
  it [S19609].
- A burn-down or Gantt forecast does not replace what has actually
  happened; plan the next sprint from results, not from the chart
  [S19609].
Do not call the roadmap "agile" unless the team does these; the
guide asks for the whole framework as written [S19609].

## Choosing

- Strategy agreed, budget known: two tracks (fix and build) with weekly
  gates and a named owner per line.
- A roadmap with a peak inside it: front-load the fixes and freeze tests
  before the peak.
- Capacity-limited team: fewer lines; a roadmap with more lines than
  people is a wish list.
- Unknown baseline: weeks 1 to 4 are measurement.
- Two-week sprints: fit content and tests; four-week sprints fit a
  slow-approval client. Longer than a month breaks the guide's cap
  [S19609].

## More traps

- No owner or date on a line.
- Everything starting in week 1.

## Decision points

- Peak season inside the window: launch demand capture before the
  peak and put the reach work after; protect capacity.
- Approvals not yet in hand: schedule non-regulated work first; do not
  put a go-live date on anything awaiting approval.
- Client availability is thin: cut scope, not the foundations.

## Quality gate

Two tracks run from day one; each phase states a strong month as
targets with their basis; critical path visible; every milestone
testable; phase gates have
pass conditions; the plan fits the real team; nothing in phase 1 needs
a result from phase 2.

## Failure modes

- A task list with no outcomes. Detect: phases described by activity.
- Launch dates that ignore approvals. Detect: ad live date earlier than
  the approval lead time.
- All the new things in month 1. Fix: foundations first, but never
  foundations alone: growth work with no claim starts in week one.
- Audience work held to month three with no claim named. Detect: no
  content task before day 31.
- No decision rules: a review that cannot change course.

## Effort

Half a day to one day.
