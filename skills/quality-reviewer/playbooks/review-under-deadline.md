# Playbook: review in order of risk under a deadline

## Trigger
A lot is large, the hours are few and the media behind it is booked:
a ranged plan of hundreds of stills and clips, first bookings on a
fixed day. Someone asks for "a sample of 20 and a pass".

## Inputs
The signed plan, the asset list by group, the money and first
booking date, the first-attempt share so far, the hours you have,
and the viewer's and machine checks available to run.

## Steps
1. **Answer the sample request with arithmetic**, in the review's
   first lines ([power](../frameworks/sampling-power.md)): what 20
   would miss, what the chosen draw would miss. Done when the
   figures are written and the draw is named.
2. **Rank the groups by cost of a miss.** Score each group on three
   things: a fault that cannot be cured by an edit (words, anatomy,
   a product shown wrong); how many markets it reaches; how close
   its faults are to the law (claims, people, Arabic). Highest first.
   Typical order: drawn words on packs; Arabic cards; hero assets;
   clips (motion faults are costly to find late); lifestyle; flat
   lay [judgment]. Done when each group has a rank and a reason.
3. **Set the stop line.** Take the hours, keep 15 minutes to write,
   and give each group minutes in rank order from the rate of your
   tools (a read by the machine checks is seconds a still; a whole
   row read by you is minutes). Write the clock time at which review
   stops whatever is left. Done when the minutes sum to the hours.
4. **Run the critical list on every asset in the top groups**, then
   the rows on a stratified draw. A group whose critical list finds
   two faults of one code is read whole, and so is every asset made
   from the same reference ([bulk](sample-in-bulk.md)).
5. **Check for drift on the way**: the latest made against the
   first made for colour, face and light. List the run from where it
   begins and refuse the latest ([share](first-attempt-share.md)).
6. **At the stop line, sort the lot into three**: cleared (critical
   list and rows done), refused (with code and cause), not reviewed.
   Not reviewed is never released: it waits, and the date it can be
   read is written.
7. **After any re-render or re-export, re-measure** integrated
   loudness, true peak and length on the whole file, then read the
   changed range, head and tail. The check list is rerun, not
   patched. Reason: encoders and limiters change level across the
   whole file, so "the loudness is untouched" is never written
   without a new measure.
8. **Write what ships on the booking day**: only cleared assets, by
   id, and the plan for the rest, owned by the operations manager.
   Done when the review says which groups can run without the rest.
9. **Report the share**: redo share against 10 to 20 per cent and
   the first-attempt share against 0.9, with the interval. A share
   far under target is sent to the operations manager the same hour.

## Timeline example: a late change
A card changes with 10 minutes left. The plan carries, in order: the
re-render lands (0); re-measure the whole file (3 minutes); read the
changed card, head and tail (3); rerun the check list on the new
file (2); write (2). The re-measure is a time cost the plan must
carry; if it does not fit, the file does not ship.

## Decision points
- Time cuts the row sample. It never cuts the critical list, the
  hero assets, or a stop (words, anatomy, product, a person without
  consent, a cultural slip, Arabic that fails the machine check).
- A booking date is the operations manager's to move; you give the
  cost of waiting and of running the unreviewed
  ([independence](../frameworks/independence.md)).
- If the tools cannot run at the rate you planned, cut the plan from
  the bottom of the rank, not the top.

## Quality gate
Every group has a rank, minutes and a stop line; the sum of minutes
equals the hours; every released asset passed the critical list.

## Output
A batch review (the attempt template, a line per group and a line
per refused asset), a schedule in clock times, and the list of what
may ship on the booking day.

## Failure modes
- Starting at the first folder and running out of time on the group
  that mattered.
- A stop line with no time on it.
- Releasing an asset "probably fine" because the hour ran out.
- Reporting the sample's share as the lot's.

## Effort
Plan: 15 minutes. Then the hours you were given, in rank order.
Worked: [Zahra Linens, 480 stills](../examples/zahra-batch-under-deadline.md).

## Choosing

- Tools run at seconds a still: critical list on every asset, rows on
  a stratified draw of the top groups.
- Tools slower than planned: cut from the bottom of the rank (flat
  lay), never from drawn words, Arabic or hero assets.
- A group shows two faults of one code in the first draw: read it
  whole; why: the cause is shared and a sample will keep finding it.
- Booking date movable at small cost: tell the operations manager the
  cost of waiting; a date that cannot move means only cleared assets
  ship.
- Late change with minutes left: ship only if the whole-file
  re-measure fits; otherwise the earlier cleared file stays.

## Traps

- Giving every group equal minutes: the rank exists to unequal them.
- Treating "not reviewed" as "no fault found".
