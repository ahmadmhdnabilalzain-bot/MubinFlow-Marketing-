# Playbook: beat the client and the rivals, piece by piece

## Trigger
Every piece we generate for a social package is rated, before it goes
to the client, beside the exact pieces it has to beat: the client's own
best existing pieces and the rivals' best, of the same content type.
The rule (`LEDGER.md` 4ez): what we make must be strictly better than
each of them on every content type and every dimension. Equal fails.
This is a comparison with known pieces, not a blind lineup; the blind
run ([blind comparison](run-a-blind-comparison.md)) is a separate
check and does not replace this one.

## Inputs
- Our generated piece, final file, and its plan and script.
- The beat list: for each content type, the strongest downloaded
  piece of the client and of each rival, with the study's per-piece
  report for each (content type, date, what it does, scores by
  dimension, measured file facts).
- The dimension list for the type (below), and the studied library
  ([reference sets](../frameworks/reference-sets.md)).

## The dimensions, by content type

- **Still post**: idea, composition, light, colour, product truth,
  words and Arabic, finish (edges, artefacts), cover at feed size.
- **Carousel**: cover, order of slides, hierarchy on each slide,
  payoff, last-slide action, consistency of the set.
- **Reel or film**: first two seconds, pace, cuts and transitions,
  motion, picture finish, voice, sound and effects, music, on-screen
  words, end.
- **Motion graphic or animation**: timing and easing, type in motion,
  shape consistency, loop or end, legibility, finish.
- **Voice**: naturalness, pace, tone fit, pronunciation, Arabic
  dialect, level and clarity.
- **Cover and hook**: what it promises, legibility at phone size, the
  one thing remembered.

Each dimension is rated 1 to 5 on the critique levels
([rubric](../frameworks/critique-rubric.md)), with half points
allowed, and each rating cites a mark.

## Steps
1. **Build the beat list.** For each content type in the package, take
   the client's best piece and each rival's best piece by the study's
   report, not by likes alone. Done when each type has up to six
   named pieces (client and the five rivals) with files.
2. **Put the pieces on one table**: same size, same background, same
   frame rate and level, ours and theirs, labelled by id. Measure the
   file facts of each (length, frame rate, resolution, loudness).
3. **Take stills at the same marks.** For a film or reel, frames at
   0 per cent, 10, 25, 50, 75 and 100 per cent of its length, plus the
   product moment and the first frame of each cut where the rating
   needs it. For a still, the whole picture and the feed-size crop.
   Ours and theirs at the same marks. Done when each pair has the
   same marks.
4. **Rate ours alone first**, then each rival alone, then ours beside
   each, with the order swapped on the second look. A model rating
   favours the first and its own kind of work [S10]; so the rating of
   each piece is written before the pair is seen, and a pair that
   flips on the swap is `held`.
5. **Compare per dimension**: ours strictly above theirs is a pass for
   that dimension; equal or below is a fail. A rating tied by the
   rater is not a pass: look at the marks again and, if no mark shows
   a difference in ours' favour, it is equal and it fails.
6. **Decide the piece**: `pass` only when every dimension of every
   pair passes. One equal fails the piece. Measured facts are not
   judged: a lower bitrate or a shorter hook is a figure.
7. **Write the return**: for each failed pair the dimension, the
   marks that show it, the piece it did not beat (by id, no brand
   named in a pushed file), the named move and the owner. Never
   re-prompt, regrade or trim ([independence](../frameworks/independence.md)).
8. **Count**: attempts used, and the share that passed at first
   attempt ([share](first-attempt-share.md)).

## Choosing

- **Side by side with the exact pieces to beat**: every social piece
  before it goes to the client; equal fails (4ez).
- **Blind run** ([run a blind comparison](run-a-blind-comparison.md)):
  a separate check for taste; does not replace this one.
- **Rule:** the same content type and the same dimension, piece by piece;
  a better average does not pass a worse dimension.
- **Trap:** comparing with a rival's average post, not its best.

## Decision points
- A dimension nobody on the beat list does well (no rival has a voice
  at all): ours is compared with the library's studied piece for that
  dimension; it still has to be above the best of the list.
- A rival piece beats ours on one dimension only: the piece is
  returned for that dimension, not for the whole.
- A rating the rater is not sure of (under about 0.6): `held for
  machine check`; it is not a pass.
- The piece beats the field on rating and fails a stop (words,
  anatomy, consent, a copied design): the stop wins.
- Never write that the piece is "better than" a rival in words that
  could go to the client as a claim; this is internal.

## Quality gate
Every dimension of every pair has two ratings with marks, a verdict
and, where it fails, an owner and a move.

## Output
A side-by-side review: the beat list, the marks table, the dimension
rows, the verdict. Worked:
[Nakhla Nursery, a reel against six](../examples/nakhla-reel-beats-field.md).

## Failure modes
- Beating "the average competitor".
- A tie scored as a win to save a remake.
- Stills at different marks, so a better frame beat a worse one.
- Rating the pair first, so the first piece sets the score.
- Passing on beauty while a measured fact (a quiet voice, a late
  hook) is below the piece it should beat.

## Effort
A reel against six: 45 minutes plus the viewer's and the tools' runs;
a still against six: 15 minutes.
