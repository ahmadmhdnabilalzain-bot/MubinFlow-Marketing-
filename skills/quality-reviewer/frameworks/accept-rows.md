# Accept rows

Read to judge a row, and to return a plan whose rows cannot be
checked. A `generation-plan` asset carries at least three `accept`
rows: the checks the reviewer will make. A row is a promise made
before money moves; your job at plan review is to make sure it can be
kept, and at attempt review to answer it.

## What makes a row checkable

A row is checkable when it has four things:

1. **A subject**: what is looked at (the pour, the badge, the first
   frame, the voice's price).
2. **A condition you can read as pass or fail**: "the cup holds the
   same print in the first, middle and last sample" not "looks right".
3. **An input that shows it**: picture, sampled frames, difference
   scores, timed transcript, measured level, viewer question, or a
   person (named by role).
4. **A threshold, where a number exists**: length within 5 per cent [judgment]
   of the slot; true peak under the limit; contrast of text at least
   4.5 to 1 [S1].

A row that lacks the input is returned: "no input shows this". A
row that lacks the condition is returned: "not pass or fail".

## The set of rows an asset needs

The least a plan holds, whatever the kind:

- **Brief fit**: the asset is what its `purpose` says (the shot or
  picture it serves), in the shape and length asked.
- **Subject truth**: where a real product, person, place or logo
  appears, it matches its reference.
- **Faults**: the faults the plan's `risks` name for this asset
  ([fault catalogue](fault-catalogue.md)) are absent.
- **Cultural fit**: dress, gesture and setting pass the UAE check
  where people or places appear.
- **No words**: no letters, numerals or marks that were not asked for.
- **Use**: the asset fits its place in the cut (clean space, length,
  first and last frame as the next shot needs them).

For film add: motion is natural (viewer `motion`), the product holds
in motion (viewer `product-true`), no jump at the join with the shot
before. For voice add: the transcript matches the script, the name
and price are said right, true peak under the limit, length within 5
per cent. For music: tempo and mood as the plan says, a clean start
and end, the licence recorded.

## Rows that mislead

- "High quality": not checkable. Ask what the five leaders' version
  has that this lacks, and write that.
- "Matches the style": ask for the series' earlier frame as the
  comparison, and write what is compared (light direction, grade).
- "No artefacts": too wide. Name the two or three artefacts the shot
  is likely to carry (hands, steam, reflections).
- A row that only the maker can check (the seed, the model's name).
- A row whose input the host cannot supply (the plan asks for lip
  sync with a frames viewer only): flag it, it will always hold.

## At attempt review

A row that has failed is fixed, refused, or changed first in writing
with the spec owner (by role); never "accept with a note". A note
does not make a failed row pass.

Answer every row with `pass`, `fail` or `held`, then the evidence in
one line with its timecode or sample. A row that passes with no
evidence did not pass. A row you cannot answer becomes `held` with
the missing input named. If a plan's row is wrong (it forbids
something the brief wants), do not skip it: refuse nothing for it and
return the plan row to the generation specialist, with the reason.

## Rows and the first-attempt share

A plan whose rows are vague pushes work into your judgment and makes
the share unreadable (two reviewers pass and refuse the same shot).
Returning bad rows before money moves is the cheapest quality action
you have.

## Worked mini-example

Row as written: "shows the technician convincingly". Returned: no
condition, no input. Rewritten by the maker: "technician's face is
visible and unblocked in frame at 00:01 (picture); uniform shows the
brand's colour and no drawn lettering (picture); hands hold the tool
with five fingers each (picture, count)". Each has an input and a
pass-or-fail condition; the plan can go on.

## A loudness row: windows first

A loudness number reaches you from a contract, a spec sheet or a
platform page. They can disagree. The method [judgment]:
1. Name each window with its source and date (the destination's
   dated page or delivery line; a page with no date is a lead, not a
   window).
2. Measure the file (integrated loudness and true peak, BS.1770 [S3]).
3. A file inside every window passes. A file outside one is
   re-mastered to the centre of the overlap of the windows: a small
   job; the agency works to avoid a re-master. Rounds follow the order:
   two for a website or a logo (4qr), one free change per social piece
   (4ry) ([owner terms](../owner-terms.md)).
4. A contract figure is the client's own target. Record it; never
   defend it as a platform rule.
5. Any exception is written with the spec owner, by role.
The broadcast figure is a broadcast practice, not a platform figure:
the dated page of the destination wins.

Worked (fictional film, invented figures): window A (a video
site's page, dated) is -16 to -14 LUFS; window B (a social page,
dated) is -15 to -13. The overlap is -15 to -14, centre -14.5. The
film measures -13.6: inside B, 0.4 above A's upper limit, so it fails
A. Offer a re-master 0.9 down to -14.5, inside both. The contract
says -23: recorded as the client's target, not defended as a rule,
and no re-master to -23 is offered for platforms that say otherwise.

## Thresholds read today (2026-12-14)

Numbers a row may carry, from the standards' own pages:

- Text contrast: at least 4.5 to 1; large-scale text at least 3 to 1;
  inactive components, pure decoration and logotypes have no
  requirement [S15610]. A row on a logo's own wordmark cannot cite it.
- Interface parts and meaningful graphics: at least 3 to 1 against
  neighbours [S15611]. A row that says "contrast 4.5" for an icon asks
  too much; one that says 3 for body text asks too little.
- Broadcast loudness: the European broadcasters' recommendation sets
  -23.0 LUFS, a tolerance of 1.0 LU where the target is not
  practical, 0.2 LU for QC meter error (R 128 of 2023, [S17110]; the
  0.5 LU of 2014 survives only in its revision log), true peak not
  above -1 dBTP, measured to BS.1770; the
  meter reads true peak within 0.3 dB [S15612]. This is a broadcast
  practice, not a platform figure, as the loudness section says.
- Position bias of a model judge is documented, along with length and
  self-preference bias [S39]; so a "looks better" row judged by one
  model in one order is not an input.

## Traps

- A row quoting a number with no source and date: return it.
- Averaging loudness over the clip when the row means integrated
  loudness: name the measure.
- "Contrast passes" read off a screenshot of a gradient: measure at
  the worst pixel pair the text sits on.
- A tolerance copied from the live rule onto a finished file.
- Passing a row on the maker's own measurement: re-measure.

## Choosing

- Brief fit and subject truth: always; why: they are the brief. Never
  traded for polish.
- Measured rows (loudness, contrast, length): choose where a number
  exists and a tool can read it; a viewer row is the near alternative
  when no tool is available, and then marked `held` on the number.
- Viewer rows (motion, product-true): choose for what a meter cannot
  see; do not use them for a figure.
- Panel row: choose for taste calls with no number, run blind (see
  [blind comparison](blind-comparison.md)); not for pass-or-fail facts.
