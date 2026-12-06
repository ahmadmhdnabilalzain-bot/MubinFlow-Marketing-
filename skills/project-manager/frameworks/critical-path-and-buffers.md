# Critical path and buffers

## When to use it

Use for any plan with more than one owner or any hard date. Skip the
full method for a single-owner task list; a due-date order is enough.

## Find the critical path

1. List tasks with durations in working days and predecessors. Use
   finish-to-start unless a real overlap exists.
2. Forward pass: earliest start = latest finish of predecessors;
   earliest finish = start + duration.
3. Backward pass from the deadline: latest finish, latest start.
4. Slack = latest start - earliest start. Zero slack tasks form the
   critical path. Done when the path from first task to deadline is
   named in the plan.
5. Mark near-critical tasks (slack of two days or less) too; they
   become critical after one slip.

## Types of link, and when each is wrong

- Finish-to-start: default; use for approvals and hand-offs.
- Start-to-start with lag: copy can start when the strategy outline is
  approved, not finished. Use only with a stated lag in days.
- Finish-to-finish: tracking tests end after the build ends.
- Soft links (preference, not need) are not dependencies. Drawing them
  as hard links hides real slack.

## Buffers

Owners hide safety in each task estimate; you take it out and pool it.

- Project buffer: at the end of the critical path. Size it at 25 to
  30 per cent of the path duration for first-time work with the
  client, 15 to 20 per cent for repeat work [judgment].
- Feeding buffers: where a non-critical chain joins the critical path.
  Size at 20 to 25 per cent of that chain [judgment].
- Calendar buffers: separate and never counted as slack. Put two
  working days before any fixed external date (event, Eid, a permit
  expiry).
- Buffer use: report consumption as a percentage. Consumption under
  one third of the buffer while one third of the path is done is
  green; more than two thirds of the buffer used while under two thirds
  of the path is done is red [judgment].

## Compressing a timeline

Compress only after stating what it costs.

1. Parallelise: tasks with no data dependency, such as copy and
   design from one approved brief, tracking build and creative
   production.
2. Start early with lag: begin production on the approved outline,
   accept rework risk (state it as a number of days of rework risk).
3. Remove an approval stage only if the Operations Manager agrees; it
   moves risk to the client.
4. Add capacity only where the task can be split without hand-off
   cost. Adding an agent to a late creative task usually adds a
   briefing cost, so it rarely recovers a short slip [judgment].

What cannot be compressed: regulator reviews, ad platform review
time, client approvals that the client has not agreed to speed up,
tracking tests that need data to accumulate, and anything on a
holiday.

## Worked mini-example

Chain: tracking spec (2d) -> build (3d) -> test (2d) -> client sign-off
(3d) -> spend starts. Path = 10 days. Project buffer at 25 per cent
rounds to 3 days, giving 13. Client wants spend on day 11. Say plainly:
11 days leaves 1 day of buffer; the most likely slip is the 3-day client
sign-off. Offer: spend on day 11 with the sign-off agreed in writing for
2 days, or day 13 with the full buffer.
