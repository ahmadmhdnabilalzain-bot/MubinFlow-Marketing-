# Blind comparison: ours among the field

Read when a piece has to be judged against references and the judge
must not know which piece is ours. Works with blind model judges, run by the
system on every job (`LEDGER.md` 4er). The
pieces to compare with come from the
[reference sets](reference-sets.md); the judge is checked first in
[calibration](judge-calibration.md); the steps are in
[run a blind comparison](../playbooks/run-a-blind-comparison.md).

Verified: 2026-12-11

## Why blind

A judge who knows which piece is ours is kinder to it, or harder on
it to look fair. A model judge also prefers the answer in a given
position, a longer answer, and its own kind of work [S39] [S40].
Hiding the owner of each piece and the order removes the first; scoring
each piece alone and again in swapped order checks the second. [judgment]

## The lineup

- Five pieces: ours and four references of the same kind, drawn from
  the live set at random. Logos and social posts: five. Film and
  website: three to five, by time. [judgment]
- At most one piece per source account or studio, and no reference
  that is a near copy of ours. Reject and redraw if the rule fails.
- One piece is a hidden ringer one lineup in ten: an anchor from the
  set in the place of a reference, with a known score
  ([calibration](judge-calibration.md)).

## Labelling and shuffling

1. Render every piece to the same form: same size, background,
   frame rate and loudness, in one tool, so the make-process does not
   show. Strip file names, metadata, watermarks, dates and tool marks.
2. Give each piece a code of letter and digit, drawn at random, for
   example `K7`, `M2`. Codes carry no order and no hint of the owner.
3. Shuffle with a seed made from the job id and the round number.
   Record the seed, so the draw can be repeated and audited.
4. Make the second order by reversing the first.
5. With a panel, rotate the order for each judge so ours is in a
   different position for each: with five judges, a rotation by one
   place each, so ours sits once in every position.
6. Hold the key (code to piece) apart from the judges. A script
   that is not a judge opens it after every judge has
   submitted.

## What the judge is told, and not told

- Told: the kind of work, the sector and the brief in one paragraph,
  the sheet, and "these are five pieces from one field".
- Not told: which is ours, which are references, that a result will
  gate a release, the maker's name or tools, the maker's reasons.
- One piece is scored in one fresh call or sitting, with none of the
  others in view, so no score leans on a neighbour. Then the lineup
  is shown, in order one, for the rank; then in order two, for the
  rank again.

## The scoring sheet

One sheet per piece, in the form of
[the blind sheet](../checklists/blind-score-sheet.md), on top of the
kind's own sheet ([logo](../checklists/logo-sheet.md),
[social post](../checklists/social-post-sheet.md),
[website](../checklists/website-sheet.md)):

- The kind's total and floors, every low score with its evidence.
- Rank in order one and in order two, 1 to 5.
- "Would a leader of this field put it on its own page": yes, no or
  unsure, with one line.
- After everything: "Which piece do you think was commissioned, and
  why." This tests whether the blind held.

## Reading the result

For each judge, ours is `level` when its sheet passes the kind's
pass line with no floor broken AND its rank is 3 or better of 5 in
both orders. [judgment] If the two ranks differ by 2 or more places,
that judge's rank is `unstable` and counts as no result.

- A tie in total: the piece with the higher lowest-line wins; then
  the piece with fewer lines at the floor; if still level, they share
  the average rank. A tie is never broken by taste. A tie between
  ours and a reference is `level`.
- The panel result is `level`, `below` or `no result`.
- Blind failed when more than 40 per cent of the panel's guesses name
  ours (chance is 20): record `unblinded`, treat the result as
  `provisional`, and redraw the lineup with other references.

## How many judges must agree

| Panel | Counts when |
|---|---|
| Model, routine | 3 judges, at least 2 of 3 agree, ranks within 1 place |
| Model, release | 5 judges, at least 4 of 5 agree |

- Count a family of models as one voice: no more than 2 of 3, or 3
  of 5, from one family. Same model with other seeds is one voice.
  [judgment]
- Agreement on pass or fail across all the pieces and judges is
  measured with Fleiss' kappa [S41]: 0.6 or more counts; under 0.4
  is `no result` and sends the panel to calibration. Kappa depends
  on how many categories there are, so read it with the raw count of
  agreeing judges, not alone [S41]. [judgment]
- A result is `provisional` until every judge has passed
  [calibration](judge-calibration.md) on a set whose answers two
  judge families agreed on; then it is `calibrated`. A judge that
  drifts goes back to calibration.
- The judge never scores work it made (`LEDGER.md` 4en;
  [independence](independence.md)).

## Failure modes

- Ours always sits first or last: rotate, and log the position.
- A style fingerprint of our generator gives ours away: note the
  guess rate and read the result as `unblinded`.
- A judge reads a reference's page text beside the capture: give the
  capture only.
- Averaging a split panel to a pass: a split is `no result`.
- Reporting rank without the sheet: the sheet carries the evidence.

## Rules, read today (2026-12-14)

- The study that set out model judging reports position, verbosity
  and self-enhancement bias, and a strong judge agreeing with human
  preference above 80 per cent, the same as humans agree with each
  other [S39]. Rule: swapped order is mandatory; a verdict that flips
  with the order is a tie, never a win. A rank agreement of 80 per
  cent is the baseline to beat, not a licence to skip the checks.
- A lineup of five gives a one-in-five chance of landing first by
  luck, so one run proves nothing about a close call; repeat before
  a claim [judgment].

## Traps

- A reference that is from the same studio as ours: redraw.
- Rendering ours with a different loudness or crop: the judge reads
  the process, not the work.
- Ringer scores not recorded, so a drifting judge goes unseen.
- Telling the judge a release hangs on it: it softens.
- Using the winner's reasons as a brief to copy the reference:
  provenance risk, see the [look-alike search](
  ../playbooks/search-for-look-alikes.md).

## Choosing

- Logo, social post: five pieces, swapped order twice. Film or
  website: three to five by time; why: a judge tires.
- Close call (within one point): add a judge of the second model; two
  judges are always two different models. Not another run of the same
  judge.
- Clear win or clear loss in both orders: stop; further runs add
  cost, not information.
- No suitable references in the set: hold the comparison and say so;
  do not draw from an unlike field.
