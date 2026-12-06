# Status and alert rules

## When to use it

Use whenever you set a colour, write a status report or decide who
hears about a problem. Colours mean forecast, not effort.

## Red, amber, green

The colour is about the forecast delivery date against the committed
date, for the item or the project.

- **Green**: forecast date is on or before the committed date, buffer
  consumption is inside the track described in
  [critical path and buffers](critical-path-and-buffers.md), no
  open decision is overdue.
- **Amber**: forecast is later than commit but within the buffer, or
  the buffer is more than half used for less than half the path, or
  a dependency is at risk and no one has a recovery date. Owner has a
  plan; no decision needed yet.
- **Red**: forecast is later than the committed date after using the
  buffer, or a threshold in the table below has tripped. A red item
  always names the decision needed, the person who decides, and by
  when. A red with no decision request is an amber with bad manners.

Rules for use:

- Never colour by hope. If the owner cannot name the next action and
  its date, the item is at least amber.
- Never repaint to green without evidence (the task has moved state).
- A project is no greener than its worst critical-path item.
- Do not mark amber and red for the same cause across a report; one
  cause, one colour, one line.

## Thresholds that trip an alert [judgment]

- Task due today, state not "in review" or later: alert owner at 10:00
  Gulf Standard Time.
- Task late by one working day: amber; owner and Project Manager.
- Late by two working days: red. A critical-path task late by one day
  is amber and the Operations Manager is informed; it turns red when
  the forecast passes the committed date (the colour follows the
  forecast, so a one-day slip inside the buffer is not a missed
  commitment).
- Blocked more than one working day: alert the blocker's owner; more
  than two: red.
- Item age beyond the 85th percentile cycle time for its class
  ([estimation norms](estimation-norms.md)): amber.
- In-review queue over five items per signer: alert that signer and
  the Operations Manager.
- Client input overdue one working day: Account Manager informed;
  three: escalation ladder.
- Agent loaded over 90 per cent: Operations Manager informed.
- Buffer consumption above two thirds: red.

## Alert design

- One alert, one owner, one action. An alert that goes to six agents
  is read by none.
- Send to the owner first; copy up only at the threshold shown above.
- Batch non-urgent alerts into the daily digest (09:30); send
  immediately only for red, regulated or client-facing issues.
- Repeat at most once a day per item; stop when the state changes.
- Quiet hours: no alerts to humans on the weekend or public holiday
  unless the client-facing item is red and live.
- Every alert contains: item, owner, what is wrong, due date, impact,
  the action wanted and the date it is wanted. Done when a stranger
  could act from the message alone.
- Rate-limit your own posts: chat tools restrict message rates, such
  as one message per second per channel [S14]; batch into digests.

## Failure modes

- Alert fatigue: more than five alerts per agent per day. Raise the
  threshold or batch.
- Silence mistaken for health: no update is amber after two working
  days [judgment].
- Colour inflation: more than 40 per cent of items amber means the plan
  is stale; re-plan.

## Worked mini-example

"AMBER: T14 Arabic ad set copy, owner copywriter, was due Tue, now
forecast Thu. Cause: waiting on price list from client. Impact: Search
build starts Fri not Thu, buffer 3d to 2d. Action: Account Manager to
get the list by Wed 17:00; if not, I use last month's prices with the
client's one-line consent."
