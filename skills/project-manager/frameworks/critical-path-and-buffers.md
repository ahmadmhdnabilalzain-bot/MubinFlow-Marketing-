# Critical path and buffers

Verified: 2026-12-14. Buffers collect the padding hidden in tasks and
are watched as a whole [S15509]; WIP is limited to keep flow
predictable [S15506]. Sizes are house rules [judgment].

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

## Reviewing a draft network

An overlap already in a draft is not by itself a fault. A lead (the
successor starts before the predecessor finishes) or a lag (a gap
between them) is allowed if it is explained; the guide's tests are
"minimised and justified" and "never used to manipulate dates"
[S37900]. Do not strike an overlap for being an overlap. Check, in
order:

1. Trigger: the successor starts on a named, observable event (outline
   approved), not on a hope. No event, no overlap.
2. Size: the lead or lag is written in working days. A lag over 22
   working days needs a written reason in the guide [S37900]; for an
   agency plan treat over 5 [judgment].
3. Reason: a lag stands for a real wait (platform review, curing,
   a supplier). Where it hides a task, show the task as a line.
4. Risk: a lead states its rework risk in days and who accepted it.
5. Date test: remove the overlap. If the plan then misses the date,
   the overlap is compression: list it under compressing, with cost.
6. Never overlap a regulator, platform or client approval with the
   work it approves.
7. Logic: every task has a predecessor and a successor; a hard date
   limit sits only on the end date [S37900].

Worked case. Draft: "design starts 2 days after copy starts". Fails
step 1, no event. Rewritten: "design starts the day the copy outline
is approved (day 2); rework risk 1 day if the outline moves; accepted
by the Creative Director". Steps 1 to 4 pass. Removing it adds 2 days
to a 21-day path with a 23-day limit: still fits, so step 5 passes and
it is not compression.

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

## A fixed date that does not fit

Say the verdict before the plan, in the first line to the Account
Manager: "holds", "holds only if" or "does not hold", with the gap in
days. Never issue a dated task list first and let the gap be found.

1. **Expected value per task.** From the owner's three numbers,
   (O + 4M + P) / 6. Film, cut and sound with O 6, M 9, P 15 is
   (6 + 36 + 15) / 6 = 9.5 days. Add the fixed external durations
   whole, never as estimates to shave: advertising approval 1 plus its
   1 day buffer, platform review and trafficking 2, client approval at
   the length the client actually takes (3, not the 2 written in a
   proposal).
2. **Count the days available, then chain.** Count working days from the
   first day work can start to the last day before the client date, then take
   off known holidays and the calendar buffer. Example (invented): start Monday
   19 April, client date Thursday 27 May, ads live that morning. Weekdays 19
   April to 26 May: 5 + 5 + 5 + 5 + 5 + 3 = 28. Less 3 for the estimated Eid
   al-Adha break (Monday 17 to Wednesday 19 May, dates estimated until
   announced) = 25. Less the 2-day calendar buffer = 23 available. Chain from
   the locked master: master lock 2 + film 9.5 + versions and Arabic review 3 +
   approval 3 + advertising approval 2 + platform 2 = 21.5, plus 2 for one
   re-run of failed clips = 23.5 against 23: already half a day over, before any
   buffer.
3. **Pool the buffer.** A first-time client path takes 25 to 30 per
   cent of the path [judgment]: 5.4 to 6.5 days on 21.5, say 6. Need
   23.5 + 6 = about 30, have 23: short by about 7. That gap is the
   verdict, said before any dated list. Method: count, subtract, chain,
   add the buffer, compare.
4. **Run what can run in parallel.** Statics, landing pages and their
   permit start from the locked master, not after the film. Film
   production may start on the locked outline; state the rework risk
   in days (for example 2 to 3 if the offer line moves).
5. **Cost the options in days and AED, then stop.** Typical set:
   (a) open on the date with a 15 to 20 second cut and the stills,
   the hero film later; (b) a 30 to 40 second film, saving about 3 to
   4 days; (c) a client date move, carried last and only by the
   Account Manager. Each option names the decider and the day the
   answer is needed. Do not offer to drop the gate, a permit, the
   Arabic review or the client approval: they are not options.

A price or offer that changes after a permit is filed means a new
permit and its day again; put the client's price list first in the
chain, with an owner and a chase rule
([client input chasing](../playbooks/client-input-chasing.md)).

## Independence test

Multiplying two chances assumes the paths do not touch. Test that
first (step 11 of [estimate and schedule](
../playbooks/estimate-and-schedule.md)).

1. Where two paths join, list what each shares: team, approver,
   supplier, tool, week of leave. Done when the shared list is
   written.
2. Nothing shared: the joint chance is the product. A shared resource
   or approver: the product misstates it, and the joint chance lies
   between the product and the lower of the two. Give both figures.
3. Promise the date at the product's confidence, and say which
   assumption you made and what would change it (a second approver
   named in writing, a supplier booked on another week).
4. Apply by reading `scripts/joint-chance.mjs <p1> <p2> [--shared]
   [--buffer-days n]`: it prints the product, the lower of the two and
   the date shift if a buffer is added.

Worked case: [Al Ain launch](
../library/worked-examples/alain-launch-independence.md).

## Choosing

Pick the buffer rule by the work [judgment].

- One buffer at the end of the chain fits a chain of dependent tasks.
  It does not fit independent parallel streams: give each stream its
  own feeding buffer where it joins the main chain.
- Padding inside tasks fits nothing: the task expands to fill it.
- Report buffer use as a share consumed against the chain's progress.
  A buffer half used with a quarter of the chain done is a red signal.
- Near alternative: a single deadline with no buffer and a hope. Why
  not: variation always arrives, and it arrives at the end.
- Trap: spending the buffer for a client's earlier date without a
  written decision.
