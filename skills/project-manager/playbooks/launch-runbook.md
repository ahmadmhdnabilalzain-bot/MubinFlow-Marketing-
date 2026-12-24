# Coordinate a launch

Verified: 2026-12-14. Updates are prepared and timed before the event
[S15510]; the review after it is blameless, with tracked actions
[S15511]. Dates and limits are house rules [judgment].

## Trigger

A campaign, site, page, channel or automated flow is within ten
working days of going live, or the Account Manager sets a go-live date.

## Inputs

The `project-plan`, the `task-log` and `content-calendar` (publish
dates).

Tracks the status of (does not read): `campaign-build`,
`measurement-plan`, `budget-allocation`, `landing-page-build`,
`qa-report` and the approved creative.

## Steps

1. **T-10 working days: open the runbook.** Create the launch tasks
   with named owners: build complete, QA, tracking test, assets
   signed, budgets set, permits, client go. Done when each has a date.
2. **T-5: freeze.** No new scope; changes go through
   [change control](change-control.md). Done when the freeze is posted
   to all owners.
3. **T-3: dry run.** Test the full path: ad click to landing page to
   form or call to the client's inbox or dispatcher; confirm the
   lead reaches the person who answers it. Done when a test lead
   arrives with correct source data.
4. **T-2: tracking and permits verified.** Tags, conversion events,
   call tracking and UTM parameters pass; permit or licence numbers
   present where required ([UAE](../uae.md)). Done when the
   marketing analyst signs the test and the Account Manager confirms
   permits.
5. **T-1: sign-offs, budget and calendar.** Assets signed by their
   signers; budgets and caps set to the signed-off plan; the launch
   day is not a public holiday, the client's closed day or a day of
   known platform maintenance. Done when the go-live checklist shows no
   open item ([go-live checklist](../checklists/go-live.md)).
6. **Launch day: go or no-go call** at an agreed hour, short and
   written: one line per item, go only if no red. The Account Manager
   informs the client.
   **Choose the hour, not only the day.** Two checks before the hour
   is fixed: (a) when the audience is awake and reachable in this
   period (Ramadan: evening and late-night peaks; summer; school
   days); (b) when the client's own people who answer enquiries are
   working, with their reduced Ramadan hours (agents run at any hour).
   The go-live hour must satisfy both, or the plan shows the gap and who
   at the client answers which hours. Reason: a launch at the wrong hour
   spends the first measured hours on an audience that is not there and
   leaves no one watching. Read [working
   week](../../uae-market/working-week.md) and [UAE,
   Ramadan](../uae.md#ramadan). Worked case, outside Ramadan: a
   school-term campaign for parents set live at 06:00 because the
   client's desk starts at 07:00 reaches parents before the school run,
   but the desk is not in; the client moves it or staffs the hour, and judge the
   first count against the hours that were live [judgment]. **Time from
   own data.** Set each channel's time by these steps (worked case:
   [Dubai grocery push](
   ../library/worked-examples/dubai-grocery-push-hour.md)):
   1. Pull four weeks of the client's own sends, orders or sessions
      by hour; in Ramadan use the Ramadan weeks only.
   2. For every channel (push, paid start, public opening) pick two possible
      windows and the client tests them on its own list or history before its
      full send. Done when a test is planned with its read time.
   3. Write the chosen time as an assumption until the test is read.
   4. A vendor's "best time" figure is a starting hypothesis only: it
      can pick a window to test, and is never promised.
   5. No channel starts in the audience's quietest hours. The
      agency's working window for messages is a limit, not a target.
7. **Launch hour: production check on the live address.** For a website
   these are the client's own checks, listed in the guide (we host
   nothing); for ads the Marketing Analyst checks. Staging
   passing is not the live site passing. The web developer's `qa-report`
   and `landing-page-build` are staging evidence; they are not this
   check. On the live URL, in this order: the page loads in every
   chosen language on a phone; a real form submission lands in the inbox of
   the person who answers, with its source; the tags fire once; no
   "keep out of search" setting or staging address survives; redirects,
   consent banner and thank-you page work. Done when the client (website)
   or the Marketing Analyst (ads) records each result with the time.
8. **T+0 to T+3: watch.** Check the first hours for delivery, spend
   pacing and lead routing; second check at 24 hours; third at 72
   hours. Done when the PPC Specialist and Marketing Analyst confirm
   no anomaly.
9. **T+5: hand over to run-state**: close the launch tasks, move work
   to the normal cadence and note lessons for the retrospective.

## Early counts are small

A launch day brings 4 enquiries against 15 forecast: read it, do not
react to it. Under about 30 events, a count moves a long way by chance,
and a window that is half elapsed should be held to half the forecast.
Check the pipe first (test submission, tags, inbox), because a broken
form shows zero or a sharp drop, and decide on the figure with
the method in [small-sample decisions](
../../measurement/small-sample-decisions.md) and [intervals](
../../measurement/intervals.md). Say the count, the
window and what it can and cannot tell. Next check at 72 hours and at
30 events, owner Marketing Analyst.

## Hand-in check

- Is each channel's time from the client's own hours, two windows
  tested, written as an assumption until read?
- Is no start inside the audience's quietest hours?
- Is no vendor figure promised to the client?
- Does the client's own team, never the agency, answer replies to
  the push and the ads?

## Decision points

- Tracking fails: delay paid spend, not organic; or launch with a
  recorded data gap if the client insists and the Account Manager
  accepts it in writing.
- Lead routing untested: no-go; a lead that nobody answers wastes the
  budget the plan was written to protect.
- Date before a long weekend: launch earlier in the week so that
  problems are fixable while the client's staff are present ([UAE](../uae.md)).
- Client requests a launch on the eve of Eid or a closed day: show the
  response-time cost; propose the next working day.
- Capacity-limited business (Daleel in summer): set budget caps to the
  dispatcher's capacity, not the target alone.

## Quality gate

Go-live checklist complete; go or no-go recorded with the decider.

## Output

Launch tasks closed in the tracker; entry in the `status-report`.
Worked case in [Sahaab permit chain](../examples/sahaab-permit-chain.md).

## Failure modes

- Launching on a Friday afternoon with nobody at the client to act.
- Testing in a staging environment but not the live tags.
- Budget set to the full monthly figure on day one with no pacing.
- Nobody owns the 24-hour check.

## Effort

About 8 to 10 hours spread over the ten working days for a campaign
launch; a site launch roughly doubles that.

## Choosing

Pick the runbook form by the launch [judgment].

- A timed run-sheet (minute by minute, owner per line) fits a launch
  with a fixed hour, such as an event or a coordinated drop.
- A checklist with gates fits a campaign switched on over a day. It
  does not fit a live event: a list gives no order in time.
- A staged launch (organic first, paid after) fits a campaign whose
  tracking or claim approval may slip. It does not fit a single-day
  offer.
- Near alternative: launch on the day and fix after. Why not: platform
  review, tracking tests and approvals cannot be shortened on the day.
- Trap: no rollback line. Write who pauses what, and how, before the
  switch.
