# Fault causes: from what went wrong to the layer that caused it

Dated 2026-12-11. Built from the 144 public samples in
`docs/benchmarks/higgsfield/` (83 film, 61 picture, each with a fault line
from the shot-by-shot viewing) and the pack's [fault catalogue](
fault-catalogue.md). Nothing was generated to test a cause (`LEDGER.md`
4cy), so every cause below is a reading, marked "stated" or "inferred".

## Why trace a fault to a layer

The catalogue says what goes wrong and how to prevent it. This file says
where in our own process the fault was made. A fault has one earliest
layer where a change removes it. Fix it there. Rewording the prompt cannot
mend a fault made in the beats or the spec, and a new beat list cannot mend
a model's habit. Tracing is how the method (`LEDGER.md` 4dk) works for a
kind of piece no sample shows: the layers are the same for any media.

## The five layers

Each layer answers one question about the piece. Ask them in this order.

1. **Intent.** What is the piece for, and is what was asked possible in
   this medium? Faults: words asked of a picture or film model, three edits
   asked in one pass, a method given where a piece was needed. Lives in:
   the client brief and the asset plan.
2. **Beats.** What changes over time, and does the time allow it? Faults:
   a second move dropped, an entrance or exit never written, a change of
   state with no duration, too many scenes for the seconds, the end of a
   contact left open. Lives in: the shot list, seconds, ending and the
   plan for cuts (`FilmSpec` in `prompt-types.ts`).
3. **Spec.** What is inside one shot? Faults: what the shot puts in frame
   is beyond the model: hands, two bodies in contact, liquid, crowds, thin
   repeated lines, two media in one picture, no scale cue, no lock. Lives
   in: the `Shot` fields, refs and locks. A perfect prompt of the same spec
   would still show the fault.
4. **Grammar.** Is the spec written well, in the one shared form? Faults:
   a negative that creates what it forbids, a device named as a subject, a
   noun the model misreads, words and references that disagree, a plural
   with no variety, a cause written with no effect, two styles of equal
   weight. Lives in: the shared prompt builders and linter.
5. **Dialect.** Does this model family do the thing as written? Faults:
   a move the family does not make, a cadence it will not hold, a default
   rendering (smoothing, blur) it returns whatever the wording. Lives in:
   the thin layer per family, and the choice of model and tier.

## The trace in five questions

Answer in order; the first yes is the layer. Write it in the fault's accept
row (see [accept rows](accept-rows.md)).

1. Was the thing asked of this kind of model possible at all? If not,
   intent.
2. Does the fault sit on a change in time (a cut, an entrance, a second
   move, a transformation, the end of contact)? If a clearer beat list
   would remove it, beats.
3. Does the fault sit inside one shot's content? Redo the shot with less in
   frame, same wording. If it goes, spec.
4. Reword the same spec in plain, positive, one-axis clauses. If it goes,
   grammar.
5. Send the same spec and grammar to another family. If it goes there,
   dialect.

If it survives all five it is a model limit: the answer is a different
shot, a composite or finishing, never more words. A model limit is still
assigned to a layer here, the one whose choice put the hard thing in frame
(nearly always spec), so the repair is a change to that choice.

## What the samples show

Primary layer per sample (a sample with two faults takes the stronger).

| Layer | Film (81) | Pictures (61) | All (142) |
|---|---|---|---|
| Spec | 55 | 27 | 82 |
| Beats | 16 | 1 | 17 |
| Grammar | 5 | 17 | 22 |
| Dialect | 4 | 14 | 18 |
| Intent | 1 | 2 | 3 |

Two samples (CI01, CI17) had no fault noted. Reading the table:

- **Film faults are mostly made in the shot.** Contact (31 mentions),
  morphing (28), jitter and repeats (13), cuts and pop-ins (13) and liquids
  (12) are what the shot put in frame or what changed with no beat. The
  fix is a smaller, simpler shot before it is a better sentence.
- **Beats carry the long clips.** The 16 beats cases are clips with a cut,
  a change of state or an entrance. The longest (CI19 at 29 s, HA01 at 44 s)
  fail at the joins, not inside shots.
- **Picture faults split between grammar and the family.** Seams (20),
  smoothing (19), contact and shadow (14) and soft detail (13) lead. The
  "stated" cases (9 of the 15 in all) are mostly negatives ignored and
  details misread: wording faults a plain positive sentence can remove.
- **Dialect is real but small.** Stop-motion cadence (OT06, OT10), skin
  smoothing against a grain request (P12) and tier blur are where a
  family's default beats the prompt. The remedy is the choice of model.
- **Intent faults are few and cannot be mended downstream.** Words asked
  of a picture (P16), a three-change edit (P44) and a method-for-any-
  image prompt (SE09): no later layer repairs them.

Fifteen cases are "stated": the sample's own notes name the gap between
ask and result (CI07, CI23, CI24, OT06, OT10, VI10, P12, P22, P32, P38,
P40, P42, P54, P60, P07). The rest are our reading.

## The repair order

1. Remove the thing asked if the medium cannot do it (intent).
2. Rewrite the beats: one move per shot, an entrance and an exit, an end
   state for each contact, a cut where a change of state occurs.
3. Make the shot smaller: out of frame, at rest, one object, a profile, a
   back, slower, further.
4. Rewrite the prompt: positive, one clause per axis, the lock line.
5. Change the family or tier, for a final only.
6. Composite or finish what no model gives: type, exact colour, logos.

Costs rise down the list when a clip is already made; they fall when the
trace is done before the first call, which is the point of this file.

## Files

- [Film faults](fault-causes-film.md): each film fault code, its cause
  chain, test, repair and accept row.
- [Picture faults](fault-causes-pictures.md): the same for stills and edits.
- [Film cases](fault-causes-cases-film.md) and
  [picture cases](fault-causes-cases-pictures.md): one row per sample.

## What would turn a reading into a proof

Run when generation is allowed, each as one change against a kept control:

1. CI23: the same prompt with only the rise move, then only the push.
2. P32 and P40: the same picture with the forbidden word removed and the
   wanted state written positively.
3. OT10: stepped-motion wording against a held-frame wording, same model.
4. VI14: the same bite with the end of contact written.
5. HA01: the same story as three clips of 15 s with a prop list each.
6. CI24: the move written without the word "drone".
7. P12: grain named on one area against a general grain request.
8. SE09: the same still with one named camera move.

Until then the layer tags are a working model, not a measurement.

## Limits of this study

- Fault lines come from a model's viewing of each sample at medium
  resolution, strict and clustered. They are not a human review.
- Prompts were shown in part (the feed truncates long ones); some causes
  rest on the shot breakdown alone.
- Other families and tools without samples (Seedance Flash and Draft,
  Wan 2.7, Gemini Omni, Intone, Marketing Studio) have no fault lines here.

## Choosing

Pick where to start the trace by what the fault looks like:

- A fault in the piece's purpose (words in a picture, three edits in
  one pass): layer 1, intent. Reword nothing; change the ask.
- A fault in what changes between frames (a gesture that never lands,
  a cut that jumps): layer 2, beats.
- A wrong object, count, colour or place: layer 3, the spec.
- Right content, wrong reading by the model (a style ignored, text
  garbled): grammar and dialect, the later layers.
- One fault in one sample: do not change the method. Two or more of
  the same kind in a run: change the layer.
- Near alternative: re-run with a new seed. Right when the fault
  moves between attempts (a seed fault); wrong when it stays.

## Traps

- Rewording a prompt to mend a fault made in the beats.
- Reading one sample as proof; the file marks causes "stated" or
  "inferred" for this reason.
- Fixing the earliest layer and the latest at once, so no one knows
  which worked.

## Decision rule

Run the five questions in order and stop at the first "yes". Change
only that layer, run once, and log whether the fault went. If it did
not, the cause was a later layer; move one down.
