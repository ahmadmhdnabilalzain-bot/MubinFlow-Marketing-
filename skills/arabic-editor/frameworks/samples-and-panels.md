# Samples and panels: turning a partial check into a verdict

Verified: 2026-12-13

## When to use it

Use it when only part of the material was checked and someone wants a
verdict: some of the device and browser combinations, some of the
generated voice lines, a few colleagues' votes. It does not replace
the playbooks for [titles](../playbooks/review-titles-and-graphics.md),
[generated speech](../playbooks/review-generated-speech.md) or
[volume](../playbooks/review-at-volume.md); it sets what you may say
about the part you did not look at. The formulas for panels are in
the shared pack: [intervals](../../measurement/intervals.md).

## Map

- The rule, line 21; a partial matrix, 51; generated speech, 81;
  a small panel, 117; what to write, 148.

## The rule

A check of part of a set tells you what the part holds. It says
something about the rest only if every item had a chance to be drawn.
A hand-picked part (the easy ones, the ones you had to hand, the
risky ones) states nothing about the rest, however many it holds
[judgment]. So report in this order: what was checked, what was found,
what was not checked. A fault found is a finding at its level; no
fault found is "none found in the part checked", never "fine".

When the part was drawn at random, one number bounds the rest: the
largest count of faulty items that could still have left your sample
clean at least 5 times in 100. With N items, a sample of n and k
faulty items, the chance the sample is clean is C(N-k, n) / C(N, n);
read k from the table below [judgment: arithmetic, not a rule of the
platforms].

| N items | n checked, none faulty | Cannot be ruled out |
|---|---|---|
| 24 | 6 | up to 8 faulty (33%) |
| 24 | 12 | up to 3 faulty (12%) |
| 24 | 18 | up to 2 faulty (8%) |
| 100 | 20 | up to 12 faulty (12%) |
| 300 | 20 | up to 40 faulty (13%) |
| 300 | 50 | up to 15 faulty (5%) |

For a size not in the table, compute k from the formula, or take the
quick bound k = 3 x N / n, which sits at or above the exact figure
(7 clean of 28: 12, against an exact 8) [judgment: arithmetic].

## A partial render matrix

Case: a matrix of device, browser and font combinations; some were
looked at; the title shaped correctly in all of those.

1. List the whole matrix and mark each row checked or not. Done when
   the not-checked rows are named, not counted.
2. Faults cluster by cause (an engine, an OS version, a font), not at
   random, so a sample must hold each cause at least once: draw one
   row per engine, per OS family and per font, then the oldest and the
   smallest screens [judgment]. Done when every cause has a row.
3. If the rows are not a random draw, write that. The table above
   then does not apply; the checked rows speak for themselves only.
4. If they are, read the table: 6 clean rows out of 24 still allow up
   to 8 faulty ones. That cannot support "the title is fine".
5. When a look costs under a minute, check the rest: the full matrix
   is cheaper than the argument.
6. Say what the machine read-back can and cannot show: letters joined,
   marks placed and direction held on the rendered row. A look by the
   editor is still "automated check" ([titles](
   ../playbooks/review-titles-and-graphics.md)).

Worked case (Rimal, fictional): a matrix of 30 rows (10 phones, 3
browsers); 10 rows were chosen by the designer, all newer phones; all
10 clean. The draw was not random and held no 3-year-old phone, so
the report says "10 of 30 checked, no fault found, none old; 20 not
checked". Had the 10 been drawn at random, up to 6 faulty rows (20
per cent) could not be ruled out. The editor asks for the 20 or for
the oldest 5.

## Generated speech: what to return before anyone listens

When only some lines can be listened to, send the listeners a frame,
not a pile. Return these four, in order:

1. **A text check of every line.** Transcript against script,
   differences listed, numbers and names checked in text, a status
   per line (passed, fixed, returned, not reviewed). A line is
   never "passed" by the listening of another line.
2. **The frame:** every line with its stratum: price or number,
   name, legal or claim, long line (the longest tenth), and the rest;
   each voice and batch is its own stratum. Counts per stratum.
3. **The selection rule,** fixed before anyone listens: all lines in
   the risky strata first (price, name, legal), the longest lines
   next, then a random draw from the rest with its method written
   down (a seed or a list). Done when a second person could redraw
   the same lines.
4. **What the sample can say:** lines listened and passed; lines text
   checked only, "sound unconfirmed"; and for the random part, the
   table above. Twenty lines drawn at random from 300 and all clean
   still allow up to 40 faulty lines. A draw of 5 from 270 allows
   120 (44 per cent): it finds only a fault that touches many lines.

A fault in the random draw widens it: draw as many again, and ask the
generator for the cause (one voice, one batch, a name list) before
you listen to more. The agent never says a voice sounds right; the
result words are those of the [severity ranking](severity-ranking.md).

Worked case (Hamra Pay, fictional): 400 lines. Strata: 30 price or
number lines, 22 names, 14 legal, 334 other. Listening capacity 40: 40
of the 66 risky lines go first, chosen by price and legal before
names; the other 26 risky lines are text-checked, "sound
unconfirmed", and said to be unconfirmed in the report; no random
draw is possible. The report says so, and asks for the listener's
hours for the rest.

## A small panel: a signal, not a verdict

Case: some colleagues were asked whether a line sounds natural.

1. **Write the pass line before asking.** For a panel under 30, the
   pass line is on the lower end of the range, not the headline
   percentage: "the lower end of the 95 per cent range must be at
   least 60 per cent" [judgment].
2. **Count, then give the range.** Use the Wilson interval for a small
   panel ([intervals](../../measurement/intervals.md), "A proportion
   from a small panel"). For a panel of 10: 7 yes is 40 to 89 per
   cent; 8 yes, 49 to 94; 9 yes, 60 to 98; 10 yes, 72 to 100. For a
   panel of 12: 9 yes is 47 to 91; 10, 55 to 95; 11, 65 to 98.
3. **Say who they are.** Colleagues who volunteered are not a draw
   from the audience, so the interval is a floor on the doubt; a
   range of unknown width is the honest figure
   ([intervals](../../measurement/intervals.md), partial samples).
4. **Read the no answers:** each one with the reason and the
   reader's sureness. One clear reason ("that word is not Emirati") can
   outweigh nine yeses.
5. **Keep the limit:** a panel of colleagues does not settle dialect,
   register or religion; those stay "automated check" and go through
   the attested-usage check ([dialect by placement](
   gulf-dialect-by-placement.md)).

Worked case (Daleel Home Care, fictional): 8 of 10 colleagues call a
caption natural. 80 per cent, range 49 to 94. Against a pass line of
60 on the lower end, no pass. Report: "signal, not verdict: 8 of 10
(range 49 to 94 per cent); the 2 no answers say the verb is stiff;
dialect not settled".

## What to write in the report

- "Checked: n of N (which). Found: (findings with levels). Not
  checked: N - n (which). Draw: random | chosen."
- "Sound: unconfirmed for M lines" or "Panel: x of n (range a to b)".
- The result in the severity ranking's words, and the check that would
  settle the rest.

## Failure modes

- "All clean" for a part chosen by the author. Detect: no list of
  what was left out.
- A random draw too small to say anything. Detect: n under 10 and a
  claim about the rest.
- A percentage from a panel without its count. Detect: "75 per cent
  said yes" with no n.
