# Samples and panels: turning a partial check into a verdict

Verified: 2026-12-14

## When to use it

Use it when only part of the material was checked and someone wants a
verdict: some of the device and browser combinations, some of the
generated voice lines, a few colleagues' votes. It does not replace
the playbooks for [titles](../playbooks/review-titles-and-graphics.md),
[generated speech](../playbooks/review-generated-speech.md) or
[volume](../playbooks/review-at-volume.md); it sets what you may say
about the part you did not look at. The formulas for panels are in
the shared pack: [intervals](../../measurement/intervals.md).

Every reader here reads for a UAE line and a UAE reader. A request to
test a line for another country, or to blend a foreign arm into a UAE
read, is declined, never judged or averaged in
([scope](../../uae-market/scope.md)).

## Map

- The rule, line 26; a partial matrix, 56; generated speech, 86;
  a small panel, 123; two readers, 154; what to write, 212.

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

## Generated speech: what to return before the listening tool runs

When only some lines can go to the listening tool, send it a frame, not a
pile. Return these four, in order:

1. **A text check of every line.** Transcript against script,
   differences listed, numbers and names checked in text, a status
   per line (passed, fixed, returned, not reviewed). A line is
   never "passed" by the listening of another line.
2. **The frame:** every line with its stratum: price or number,
   name, legal or claim, long line (the longest tenth), and the rest;
   each voice and batch is its own stratum. Counts per stratum.
3. **The selection rule,** fixed before any line is heard: all lines in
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
generator for the cause (one voice, one batch, a name list) before more
lines go to the tool. The agent never says a voice sounds right; the
result words are those of the [severity ranking](severity-ranking.md).

Worked case (Hamra Pay, fictional): 400 lines. Strata: 30 price or
number lines, 22 names, 14 legal, 334 other. The tool's run takes 40: 40
of the 66 risky lines go first, chosen by price and legal before
names; the other 26 risky lines are text-checked, "sound
unconfirmed", and said to be unconfirmed in the report; no random
draw is possible. The report says so and lists the rest as
text-checked, sound unconfirmed. No agency step waits for a person to
listen; the client may check names by ear if it wants to.

## A small panel: a signal, not a verdict

Case: the client asked its own people whether a line sounds natural. We
run no panel of people (4er).

1. **Write the pass line before asking.** For a panel under 30, the
   pass line is on the lower end of the range, not the headline
   percentage: "the lower end of the 95 per cent range must be at
   least 60 per cent" [judgment].
2. **Count, then give the range.** Use the Wilson interval for a small
   panel ([intervals](../../measurement/intervals.md), "A proportion
   from a small panel"). For a panel of 10: 7 yes is 40 to 89 per
   cent; 8 yes, 49 to 94; 9 yes, 60 to 98; 10 yes, 72 to 100. For a
   panel of 12: 9 yes is 47 to 91; 10, 55 to 95; 11, 65 to 98.
3. **Say who they are.** Volunteers from the client are not a draw
   from the audience, so the interval is a floor on the doubt; a
   range of unknown width is the honest figure
   ([intervals](../../measurement/intervals.md), partial samples).
4. **Read the no answers:** each one with the reason and the
   reader's sureness. One clear reason ("that word is not Emirati") can
   outweigh nine yeses.
5. **Keep the limit:** such a panel does not settle dialect,
   register or religion; those stay "automated check" and go through
   the Arabic gate (4me) ([dialect by placement](
   gulf-dialect-by-placement.md)).

Worked case (Daleel Home Care, fictional): 8 of 10 client staff call a
caption natural. 80 per cent, range 49 to 94. Against a pass line of
60 on the lower end, no pass. Report: "signal, not verdict: 8 of 10
(range 49 to 94 per cent); the 2 no answers say the verb is stiff;
dialect not settled".

## Two readers, one set: how many errors are left

Case: two readers read the same set and marked errors; the second
pass found few new ones, or the two found different mistakes. The
question is how many errors the set still holds.

1. **Count.** n1 = errors reader 1 found, n2 = errors reader 2 found,
   m = errors both found (match by place and kind, not by words). The
   union found is n1 + n2 - m.
2. **Estimate.** Report the small-sample form first (Chapman [S42]):
   N = (n1 + 1)(n2 + 1) / (m + 1) - 1. Show the plain form beside it,
   N = n1 x n2 / m, and say how far apart they are. Left = N minus the
   union found.
3. **Stop rule.** If m is under about 5, the estimate is unstable:
   give no point figure, write "unstable", and report only what was
   found. [judgment]
4. **Test the two assumptions** before trusting the figure: the readers
   worked independently, and every error was equally easy to find.
   Here both often fail: errors differ in difficulty (a dropped hamza
   is easy, a shifted meaning is hard); two model readers share a
   model family; the second reader saw the first's marks. Shared
   misses make m too big and N too small, so when an assumption
   fails the estimate is a floor: write "at least".
5. **Stratify.** Split by kind of error (spelling and agreement; marks
   and direction; meaning and register), estimate each stratum, sum
   the stable ones, say "at least". A stratum with m under 5 is
   "cannot be estimated", not zero.
6. Both readers read for the UAE reader; a reader for another country
   is not added to raise m or fill a gap ([scope](
   ../../uae-market/scope.md)).

Worked case (Sidra Stationery, fictional): 40 caption lines. Reader 1
marked 12 errors, reader 2 marked 10, 6 in common. Union found: 16.
Small-sample: 13 x 11 / 7 - 1 = 19.4. Plain: 12 x 10 / 6 = 20. They
differ by 0.6, so the figure is steady. Left: 19.4 - 16, about 3.
Report: "at least 3 errors left (about 19 in all; 16 found); not
cleared", because errors differ in difficulty.

Stratified case (same shop, a second set). Spelling and agreement:
n1 9, n2 8, m 6: 10 x 9 / 7 - 1 = 11.9; found 11; left about 1.
Marks and direction: n1 7, n2 6, m 5: 8 x 7 / 6 - 1 = 8.3; found 8;
left about 0.3. Meaning and register: n1 4, n2 2, m 1: unstable.
Pooled, 21 x 17 / 13 - 1 = 26.5 would say 2.5 left in 24 found; it
hides the weak stratum. Report: "at least 1 left in the two stable
strata; meaning and register cannot be estimated (m 1), and the 5 found
there are all that is known; not cleared".

Failing case. Reader 2 saw reader 1's marks, and both are one model:
n1 10, n2 10, m 9. Small-sample: 11 x 11 / 10 - 1 = 11.1; plain 11.1;
found 11; left about 0. The figure is a floor under "nothing left",
because m is swollen. Report: "at least 0 left by this method; not
cleared". Read again with checks that do not share the blind spots:
a script for code points, the Arabic gate (4me) for dialect
words, then a reader that is given no marks.

Arabic goes through the Arabic gate (4me): both readers are runs of
it, set apart, and the second check is Claude Opus (4mn).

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
- The plain product form with no test of the assumptions. Detect: one
  figure, no "at least", m not stated.

## A sampling frame from the quality trade (read 2026-12-14)

Acceptance sampling takes a sample of size n from a lot and accepts the
lot if the number of defects is at or under an acceptance number c;
inspecting every item does not guarantee conformity and costs time.
Its plans carry a stated risk, the acceptable quality limit, and a
known operating characteristic. Standards for attribute plans exist
(ISO 2859-1 and ANSI/ASQ Z1.4). [S13703] The pack borrows the idea, not
a certificate: no table from either standard is quoted, since neither
was read in full here. [unverified: the tables]

How to use the idea [judgment]:
1. Define the lot (one campaign's lines, one site's pages).
2. Fix n and c before reading, and write them in the report.
3. Draw the sample at random from each stratum, not from the top.
4. If defects exceed c, return the whole lot, not only the sample.
5. If defects are at or under c, release with the risk named: a clean
   sample lowers the chance of faults left, it does not remove it.

## Choosing: sample, panel or read all

- Under about 40 lines or any level 1 or 3 risk: read all. Why not a
  sample: one wrong figure matters more than the saving.
- Large lot, same cause across it (a template): stratified sample by
  engine, font, locale; one finding per cause. Why not a random draw
  only: faults cluster by cause.
- Taste or voice question: a small panel as a signal. Why not a
  verdict: the panel is not a draw.
- Two readers on one set, estimating faults left: the capture-recapture
  method in this file, with the stop rule.
Fits: volume reviews. Does not fit: deciding an offence.
