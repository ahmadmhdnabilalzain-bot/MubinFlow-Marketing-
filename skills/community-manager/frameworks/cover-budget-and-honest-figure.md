# A small cover budget and the figure you can stand behind

> Part of the ads management service (LEDGER 4uo), not content creation.

This file is for the client's own people alone: our agents answer comments
and DMs within 15 minutes, at any hour.

## When to use

Use when a client funds a few hours of cover a week and asks for a
headline percentage, when the Account Manager wants a number that the
log cannot support, and when the first weekly report is due. It joins
[response windows](response-windows.md) (the staffing arithmetic) and
[measuring answers](measuring-answers.md) (the measures). Targets here
are judgment, not a promise of a result.

## 1. Compute the honest figure first

1. List every item due with its class, arrival hour and the minute of
   the first response that answers or names a person and a time.
2. An automatic "thanks" at minute 2 stops the clock for praise only. For
   a complaint, a buying question or an emergency the clock runs on to
   the later real reply ([windows](response-windows.md)).
3. Inside window = first response at or under the class window.
   Share inside window = items inside / items due.
4. Median: sort; the middle value, or the mean of the two middle ones.
   90th percentile: position ceil(0.9 x n) in the sorted list (nearest
   rank); write the position. NIST's handbook shows other ways, with
   interpolation, and says there is no single standard [S47]; we use
   nearest rank, stated in every report.
5. Show praise in and praise out. A 24-hour window flatters the share;
   say which figure is the headline and why.
6. Per class where a class is the problem; under 20 items the
   percentile is indicative.
7. Never present "replied at all" as "in time".

## 2. The line to the Account Manager

If the number asked for cannot be supported:

"We can report the share inside window as the log shows it. An automatic
thanks does not stop a complaint's clock, so the figure is <x>%, not
<y>%. Here is the plan that lifts it and the date we measure again."

Offer the honest figure with the plan in the same message; never leave
the client with a gap and no way up. A client told a number the log cannot
support will find out in the first dispute, and the report is then
worth nothing. Two weeks below 80% is the trigger to cut scope or add cover
([measuring answers](measuring-answers.md)).

## 3. Diagnose by class and hour, not by volume

Make a table of misses by class and by arrival band (morning, afternoon,
evening 21:00 to 23:30). Misses usually sit in one or two cells: night
complaints and emergencies, an afternoon dip when the team is out. Volume
that is flat while the misses cluster means the hours, not the workload,
are wrong.

## 4. Splitting a few hours

Rule: spend each hour where the most misses per handling minute sit,
and protect the shortest windows first.

1. Add handling minutes by arrival band (spam 0.5, praise 1, question 2,
   buying 6, complaint 12, emergency 12) [judgment].
2. Put the first block on the band with the shortest windows that
   currently misses (usually the evening complaints).
3. Put the second where the next-largest cluster sits (an afternoon
   buying or question gap).
4. Keep blocks of at least 30 minutes; shorter ones are lost to reading.
5. Keep one block at the evening peak on the heaviest days; do not
   spread the hours thin across all seven.
6. Emergencies: an alert route to a named person, or the client does not
   offer an emergency window. A block does not make an emergency class.
7. Outside the blocks, the approved holding line inside the platform's
   window, naming a person and a time, stops a complaint's clock; it is
   not a reply to a buying question.
8. Re-measure after one week; move a block only when the same cell
   misses twice.

## 5. The open list

After the figures: the items still open with an owner and a date, the
missed emergency told to the client contact the same day, and the
number to beat next week. Say in the report that targets are judgment.

## 6. Cover design for a part-time budget

A few funded hours are a design, not a thinner copy of full cover.

1. Count the hours with a name against them first
   ([Which hours count](contact-hours-matrix-and-cover-gap.md)). Done
   when the weekly figure is written.
2. Design the staffed band: the funded hours, in blocks (section 4).
   Done when each block has a day, a time and a class.
3. Add an on-call alert route for the urgent classes (emergency,
   regulated, fraud, law): the client's named person and a cover, app alert
   and email, 15 minutes, any hour. Done when both names are on the page.
4. Add a weekend check: one 30-minute look at the inbox on the first
   weekend day, even when no block falls there. Done when it has a time.
5. Name the gap: the hours with no route get the approved holding line
   inside the window and a stated gap ("nobody reads from Thursday 13:00
   to Saturday 09:00"). Done when the gap is in the report in hours.
6. Apply by reading `scripts/rates.mjs cover --hours ... --events ... --handling
   <hours> --seat 40` for the events in the gap and the seats the
   handling needs, rounded up.

## 7. The headline figure

One figure, not two. The staffing headline is the number of the client's
own people the funded hours need, with the check steps (reading, the second
look, the log) counted inside those funded hours.

1. Write "<n> of your people" once, from the rounded-up seats in section 6.
2. The check steps are inside the funded hours; do not add one for them.
3. Offer no separate lever and quote no price: extra work is a new
   order, placed and paid first. Comments and DMs are answered by our
   agents within 15 minutes, any hour.
4. Never write "X, or X plus one". Done when the report has one number.

Worked case: [Nadra Optics](../examples/cover-hours-nadra-optics.md).

## Worked example

[Hibr Notebooks](../examples/cover-budget-hibr.md).

## Failure modes

- A report that counts the auto thanks to reach a number.
- A median shown alone; the evening hides in the 90th percentile.
- Three hours spread as 25 minutes a day.
- Adding hours without finding which class misses.

## Platform facts that affect the figure (read 2026-12-14)

- Hidden comments stay in the platform's counts [S12020][S37], so the
  figure uses the log's rows, not platform totals.
- A WhatsApp reply outside the 24-hour window needs a template
  [S5][S15054]; a late first response there may be unanswerable at all,
  and the figure notes it.

## Advanced method: the range

Report the share inside window with its count, and the figure with a
range where a sample was used (see the rates script). A target is
stated as a goal, never as a promise. When the cover hours cannot
reach the target, state the figure the hours can reach and what hours
would reach the target, in numbers.

## Traps

- A headline percentage from an auto reply's clock.
- A mean first response.
- A figure from fewer than 30 items given as a rate.
- A promise tied to cover that is not funded.
- Changing the window to improve the figure.

## Choosing (additional)

- A few hours of cover a week: the honest figure and the gap. Not a
  headline percentage.
- A client who wants one number: the share inside window per class.
- A sample under 30: counts, indicative.
